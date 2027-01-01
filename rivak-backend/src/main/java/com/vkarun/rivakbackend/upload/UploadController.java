package com.vkarun.rivakbackend.upload;

import java.io.IOException;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.vkarun.rivakbackend.common.ApiException;

/** Photo upload for product pages. Photos are stored exactly as sent (no editing), after checking they really are images. */
@RestController
@RequestMapping("/api/admin/uploads")
public class UploadController {

    static final long MAX_BYTES = 5L * 1024 * 1024;

    private final ImageStorage storage;

    public UploadController(ImageStorage storage) {
        this.storage = storage;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    Map<String, String> upload(@RequestParam("file") MultipartFile file) throws IOException {
        if (file.isEmpty()) {
            throw bad("Choose an image to upload.");
        }
        if (file.getSize() > MAX_BYTES) {
            throw bad("That image is larger than 5 MB.");
        }
        byte[] bytes = file.getBytes();
        String ext = detectExtension(bytes);
        if (ext == null) {
            throw bad("Please upload a JPG, PNG or WebP image.");
        }
        return Map.of("url", storage.store(bytes, ext));
    }

    /** Decides the type from the file's first bytes, ignoring the client's file name and content type. */
    static String detectExtension(byte[] b) {
        if (b.length >= 3 && (b[0] & 0xFF) == 0xFF && (b[1] & 0xFF) == 0xD8 && (b[2] & 0xFF) == 0xFF) {
            return "jpg";
        }
        if (b.length >= 8 && (b[0] & 0xFF) == 0x89 && b[1] == 'P' && b[2] == 'N' && b[3] == 'G'
                && b[4] == 0x0D && b[5] == 0x0A && b[6] == 0x1A && b[7] == 0x0A) {
            return "png";
        }
        if (b.length >= 12 && b[0] == 'R' && b[1] == 'I' && b[2] == 'F' && b[3] == 'F'
                && b[8] == 'W' && b[9] == 'E' && b[10] == 'B' && b[11] == 'P') {
            return "webp";
        }
        return null;
    }

    private static ApiException bad(String message) {
        return new ApiException(HttpStatus.BAD_REQUEST, message);
    }
}
