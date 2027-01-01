package com.vkarun.rivakbackend.product;

import java.time.Instant;
import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Request and response shapes for the product API. They mirror the frontend's Product type. */
public final class ProductDtos {

    private ProductDtos() {
    }

    /** What the frontend receives. {@code id} is the product code, which is how the site addresses products. */
    public record ProductView(String id, String code, String name, String description, String category, int price,
            Integer discountPercent, List<String> sizes, String colour, String fabric, String fit, List<String> images,
            boolean inStock, boolean featured, boolean isNew, boolean active, Instant createdAt, Instant updatedAt,
            String updatedBy) {

        public static ProductView of(Product p) {
            return new ProductView(p.getCode(), p.getCode(), p.getName(), p.getDescription(), p.getCategory(),
                    p.getPrice(), p.getDiscountPercent(), List.copyOf(p.getSizes()), p.getColour(), p.getFabric(),
                    p.getFit(), List.copyOf(p.getImages()), p.isInStock(), p.isFeatured(), p.isNewArrival(),
                    p.isActive(), p.getCreatedAt(), p.getUpdatedAt(), p.getUpdatedBy());
        }
    }

    /**
     * Create / full-replace payload. The code is never accepted from the client: it is generated on create
     * and fixed afterwards. Omitted booleans fall back to: inStock true, featured false, isNew true, active true.
     */
    public record ProductInput(
            @NotBlank(message = "Enter a product name (at least 3 characters).")
            @Size(min = 3, max = 150, message = "Enter a product name (3-150 characters).") String name,
            @NotBlank(message = "Add a short description (at least 10 characters).")
            @Size(min = 10, max = 5000, message = "Description must be 10-5000 characters.") String description,
            @NotBlank(message = "Choose a category.") String category,
            @NotNull(message = "Enter a price greater than 0.")
            @Min(value = 1, message = "Enter a price greater than 0.")
            @Max(value = 10_000_000, message = "Price is too large.") Integer price,
            @Min(value = 0, message = "Discount must be a whole number from 0 to 90.")
            @Max(value = 90, message = "Discount must be a whole number from 0 to 90.") Integer discountPercent,
            @NotEmpty(message = "Select at least one size.")
            @Size(max = 30, message = "Too many sizes.") List<@NotBlank(message = "Sizes can't be empty.")
                    @Size(max = 20, message = "A size is too long.") String> sizes,
            @NotBlank(message = "Enter the colour.") @Size(max = 50, message = "Colour is too long.") String colour,
            @Size(max = 80, message = "Fabric is too long.") String fabric,
            @Size(max = 80, message = "Fit / age range is too long.") String fit,
            @NotEmpty(message = "Add at least one photo.")
            @Size(max = 8, message = "Only 8 photos per product.") List<@NotBlank(message = "Image link can't be empty.")
                    @Size(max = 500, message = "An image link is too long.") String> images,
            Boolean inStock, Boolean featured, Boolean isNew, Boolean active) {
    }

    public enum BulkAction {
        SHOW, HIDE, IN_STOCK, OUT_OF_STOCK, FEATURE, UNFEATURE, DELETE
    }

    public record BulkRequest(
            @NotEmpty(message = "Select at least one product.") @Size(max = 500, message = "Too many products at once.") List<String> codes,
            @NotNull(message = "Choose an action.") BulkAction action) {
    }

    public record BulkResult(int affected) {
    }

    public record ImportRequest(
            @NotEmpty(message = "No products to import.") @Size(max = 1000, message = "Please import at most 1,000 products at a time.")
            List<@Valid ProductInput> products) {
    }

    public record ImportResult(int created, List<String> codes) {
    }

    public record PageView<T>(List<T> items, long total, int page, int size) {
    }

    public record CategoryCount(String slug, String name, String parent, long count) {
    }

    public record DashboardView(long total, long hidden, long inStock, long soldOut, long onOffer,
            List<CategoryCount> byCategory, List<ProductView> recent, List<ProductView> soldOutItems) {
    }
}
