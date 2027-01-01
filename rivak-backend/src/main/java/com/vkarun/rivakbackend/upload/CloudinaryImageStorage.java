package com.vkarun.rivakbackend.upload;

import java.net.http.HttpClient;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Duration;
import java.time.Instant;
import java.util.HexFormat;
import java.util.Map;
import java.util.TreeMap;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import com.vkarun.rivakbackend.common.ApiException;

/** Stores photos on Cloudinary with a signed upload; the API secret never leaves the server. */
public class CloudinaryImageStorage implements ImageStorage {

    private static final Logger log = LoggerFactory.getLogger(CloudinaryImageStorage.class);
    private static final String FOLDER = "rivak/products";
    private static final Pattern SETTING = Pattern.compile("cloudinary://([^:@/\\s]+):([^@/\\s]+)@([A-Za-z0-9_-]+)");

    private final RestClient client;
    private final String cloudName;
    private final String apiKey;
    private final String apiSecret;

    /** @param url the "API environment variable" from the Cloudinary console: cloudinary://key:secret@cloud */
    public CloudinaryImageStorage(String url) {
        this(url, "https://api.cloudinary.com");
    }

    CloudinaryImageStorage(String url, String apiBase) {
        // not java.net.URI: it drops the key and secret when the cloud name contains "_"
        var match = SETTING.matcher(url.trim());
        if (!match.matches()) {
            throw new IllegalStateException("CLOUDINARY_URL must look like cloudinary://API_KEY:API_SECRET@CLOUD_NAME");
        }
        this.apiKey = match.group(1);
        this.apiSecret = match.group(2);
        this.cloudName = match.group(3);

        var factory = new JdkClientHttpRequestFactory(HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build());
        factory.setReadTimeout(Duration.ofSeconds(12)); // under the website's 15 s request limit
        this.client = RestClient.builder().requestFactory(factory).baseUrl(apiBase).build();
    }

    @Override
    public String store(byte[] content, String extension) {
        Map<String, String> signed = new TreeMap<>();
        signed.put("folder", FOLDER);
        signed.put("timestamp", Long.toString(Instant.now().getEpochSecond()));

        MultiValueMap<String, Object> form = new LinkedMultiValueMap<>();
        signed.forEach(form::add);
        form.add("api_key", apiKey);
        form.add("signature", signature(signed, apiSecret));
        form.add("file", new ByteArrayResource(content) {
            @Override
            public String getFilename() {
                return "photo." + extension;
            }
        });

        try {
            Map<?, ?> reply = client.post().uri("/v1_1/{cloud}/image/upload", cloudName)
                    .contentType(MediaType.MULTIPART_FORM_DATA).body(form).retrieve().body(Map.class);
            if (reply != null && reply.get("secure_url") instanceof String link) {
                return link;
            }
            log.error("Cloudinary reply had no secure_url");
        } catch (RestClientException e) {
            log.error("Cloudinary upload failed", e);
        }
        // not 502/503: the website would take those to mean this server is down
        throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "The photo could not be uploaded. Please try again.");
    }

    /** SHA-1 of the parameters sorted by name ("a=1&b=2") followed directly by the API secret. */
    static String signature(Map<String, String> params, String secret) {
        String text = new TreeMap<>(params).entrySet().stream()
                .map(e -> e.getKey() + "=" + e.getValue())
                .collect(Collectors.joining("&"));
        try {
            byte[] hash = MessageDigest.getInstance("SHA-1").digest((text + secret).getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
