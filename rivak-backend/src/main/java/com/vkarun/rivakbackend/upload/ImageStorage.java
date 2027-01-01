package com.vkarun.rivakbackend.upload;

/** Where uploaded product photos live. Swap the implementation (e.g. Cloudinary) without touching callers. */
public interface ImageStorage {

    /** Saves the image and returns the public URL to store on the product. */
    String store(byte[] content, String extension);
}
