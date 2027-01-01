package com.vkarun.rivakbackend.product;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.vkarun.rivakbackend.product.Categories.Category;
import com.vkarun.rivakbackend.product.ProductDtos.ProductView;
import com.vkarun.rivakbackend.product.ProductService.PublicQuery;

/** Read-only catalog for the shop site. No login. Hidden products never appear here. */
@RestController
@RequestMapping("/api")
public class PublicController {

    private final ProductService products;

    public PublicController(ProductService products) {
        this.products = products;
    }

    @GetMapping("/categories")
    List<Category> categories() {
        return Categories.ALL;
    }

    @GetMapping("/products")
    List<ProductView> list(@RequestParam(required = false) String category,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String sort,
            @RequestParam(required = false) String size,
            @RequestParam(required = false) String price,
            @RequestParam(defaultValue = "false") boolean inStockOnly) {
        return products.listPublic(new PublicQuery(category, q, sort, size, price, inStockOnly));
    }

    @GetMapping("/products/featured")
    List<ProductView> featured() {
        return products.featured();
    }

    @GetMapping("/products/new")
    List<ProductView> newArrivals() {
        return products.newArrivals();
    }

    @GetMapping("/products/{code}")
    ProductView get(@PathVariable String code) {
        return products.getPublic(code);
    }
}
