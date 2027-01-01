package com.vkarun.rivakbackend.upload;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.concurrent.atomic.AtomicReference;

import org.junit.jupiter.api.Test;

import com.sun.net.httpserver.HttpServer;
import com.vkarun.rivakbackend.common.ApiException;

class CloudinaryImageStorageTest {

    @Test
    void signsLikeTheExampleInCloudinarysDocs() {
        assertEquals("a21ad0f63beb4de2e5575204b79ab90bffb02c10",
                CloudinaryImageStorage.signature(Map.of("timestamp", "1315060510"), "abcd"));
    }

    @Test
    void sendsASignedUploadAndReturnsTheHttpsLink() throws IOException {
        var path = new AtomicReference<String>();
        var body = new AtomicReference<String>();
        var server = server(200, "{\"secure_url\":\"https://res.cloudinary.com/my_cloud/x.jpg\"}", path, body);
        try {
            var storage = new CloudinaryImageStorage("cloudinary://key123:s3cret@my_cloud", base(server));
            assertEquals("https://res.cloudinary.com/my_cloud/x.jpg", storage.store("IMG".getBytes(), "jpg"));
            assertEquals("/v1_1/my_cloud/image/upload", path.get());
            for (String field : new String[] {"api_key", "signature", "timestamp", "folder", "file"}) {
                assertTrue(body.get().contains("name=\"" + field + "\""), field);
            }
            assertFalse(body.get().contains("s3cret"));
        } finally {
            server.stop(0);
        }
    }

    @Test
    void aRefusedUploadBecomesAReadableError() throws IOException {
        var server = server(401, "{\"error\":{\"message\":\"Invalid Signature\"}}", new AtomicReference<>(), new AtomicReference<>());
        try {
            var storage = new CloudinaryImageStorage("cloudinary://k:s@c", base(server));
            assertThrows(ApiException.class, () -> storage.store("IMG".getBytes(), "jpg"));
        } finally {
            server.stop(0);
        }
    }

    @Test
    void aMalformedSettingStopsStartupWithoutPrintingIt() {
        for (String url : new String[] {"nonsense", "https://k:s3cret@c", "cloudinary://c", "cloudinary://k:s3 cret@c"}) {
            var e = assertThrows(IllegalStateException.class, () -> new CloudinaryImageStorage(url));
            assertFalse(e.getMessage().contains("s3cret"));
        }
    }

    private static HttpServer server(int status, String reply, AtomicReference<String> path, AtomicReference<String> body)
            throws IOException {
        var server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/", exchange -> {
            path.set(exchange.getRequestURI().getPath());
            body.set(new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.ISO_8859_1));
            byte[] out = reply.getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().add("Content-Type", "application/json");
            exchange.sendResponseHeaders(status, out.length);
            exchange.getResponseBody().write(out);
            exchange.close();
        });
        server.start();
        return server;
    }

    private static String base(HttpServer server) {
        return "http://127.0.0.1:" + server.getAddress().getPort();
    }
}
