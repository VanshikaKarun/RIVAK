package com.vkarun.rivakbackend.upload;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/**
 * Stores photos on the server's disk. Fine for local development. On hosts with a temporary disk
 * (e.g. Render's free plan) files vanish on redeploy, so use a cloud image store before going live.
 */
@Component
public class LocalImageStorage implements ImageStorage {

    private final Path dir;
    private final String publicBaseUrl;

    public LocalImageStorage(@Value("${rivak.storage.dir:./uploads}") String dir,
            @Value("${rivak.storage.public-base-url:}") String publicBaseUrl) {
        this.dir = Path.of(dir).toAbsolutePath().normalize();
        this.publicBaseUrl = publicBaseUrl.replaceAll("/+$", "");
        try {
            Files.createDirectories(this.dir);
        } catch (IOException e) {
            throw new UncheckedIOException("Cannot create upload folder " + this.dir, e);
        }
    }

    public Path directory() {
        return dir;
    }

    @Override
    public String store(byte[] content, String extension) {
        String name = UUID.randomUUID() + "." + extension; // never use the client's file name
        try {
            Files.write(dir.resolve(name), content, StandardOpenOption.CREATE_NEW);
        } catch (IOException e) {
            throw new UncheckedIOException("Could not save image", e);
        }
        return publicBaseUrl + "/uploads/" + name;
    }
}
