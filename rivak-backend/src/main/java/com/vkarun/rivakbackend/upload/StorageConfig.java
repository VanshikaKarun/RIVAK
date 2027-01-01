package com.vkarun.rivakbackend.upload;

import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;

/** Picks where new uploads go: Cloudinary when it is configured, otherwise the local disk. */
@Configuration
public class StorageConfig {

    @Bean
    @Primary
    ImageStorage imageStorage(@Value("${rivak.storage.cloudinary-url:}") String url, LocalImageStorage local) {
        boolean cloud = !url.isBlank();
        LoggerFactory.getLogger(StorageConfig.class).info("Photo uploads go to {}", cloud ? "Cloudinary" : "the local disk");
        return cloud ? new CloudinaryImageStorage(url) : local;
    }
}
