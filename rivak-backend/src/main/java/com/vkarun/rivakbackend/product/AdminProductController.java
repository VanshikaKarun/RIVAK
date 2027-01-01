package com.vkarun.rivakbackend.product;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.vkarun.rivakbackend.common.ApiException;
import com.vkarun.rivakbackend.product.ProductDtos.BulkAction;
import com.vkarun.rivakbackend.product.ProductDtos.BulkRequest;
import com.vkarun.rivakbackend.product.ProductDtos.BulkResult;
import com.vkarun.rivakbackend.product.ProductDtos.DashboardView;
import com.vkarun.rivakbackend.product.ProductDtos.ImportRequest;
import com.vkarun.rivakbackend.product.ProductDtos.ImportResult;
import com.vkarun.rivakbackend.product.ProductDtos.PageView;
import com.vkarun.rivakbackend.product.ProductDtos.ProductInput;
import com.vkarun.rivakbackend.product.ProductDtos.ProductView;

import jakarta.validation.Valid;

/** Catalog management for logged-in staff. Deleting is limited to ADMIN (see SecurityConfig and bulk below). */
@RestController
@RequestMapping("/api/admin")
public class AdminProductController {

    private static final Logger log = LoggerFactory.getLogger(AdminProductController.class);

    private final ProductService products;

    public AdminProductController(ProductService products) {
        this.products = products;
    }

    @GetMapping("/products")
    PageView<ProductView> list(@RequestParam(required = false) String q,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        var result = products.listAdmin(q, category, status, page, size);
        return new PageView<>(result.getContent(), result.getTotalElements(), result.getNumber(), result.getSize());
    }

    @GetMapping("/products/{code}")
    ProductView get(@PathVariable String code) {
        return products.getAdmin(code);
    }

    @PostMapping("/products")
    @ResponseStatus(HttpStatus.CREATED)
    ProductView create(Authentication auth, @Valid @RequestBody ProductInput in) {
        var made = products.create(in, auth.getName());
        log.info("Product created: {} ({} photos)", made.code(), made.images().size());
        return made;
    }

    @PutMapping("/products/{code}")
    ProductView update(@PathVariable String code, Authentication auth, @Valid @RequestBody ProductInput in) {
        var saved = products.update(code, in, auth.getName());
        log.info("Product updated: {}", saved.code());
        return saved;
    }

    @DeleteMapping("/products/{code}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable String code) {
        products.delete(code);
        log.info("Product deleted: {}", code);
    }

    @PostMapping("/products/bulk")
    BulkResult bulk(Authentication auth, @Valid @RequestBody BulkRequest req) {
        if (req.action() == BulkAction.DELETE && auth.getAuthorities().stream().noneMatch(a -> a.getAuthority().equals("ROLE_ADMIN"))) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Only an Admin can delete products. You can hide them instead.");
        }
        int changed = products.bulk(req.codes(), req.action(), auth.getName());
        log.info("Bulk {} on {} products: {}", req.action(), changed, req.codes());
        return new BulkResult(changed);
    }

    @PostMapping("/products/import")
    @ResponseStatus(HttpStatus.CREATED)
    ImportResult importProducts(Authentication auth, @Valid @RequestBody ImportRequest req) {
        var codes = products.importAll(req.products(), auth.getName());
        log.info("Imported {} products: {}", codes.size(), codes);
        return new ImportResult(codes.size(), codes);
    }

    @GetMapping("/dashboard")
    DashboardView dashboard() {
        return products.dashboard();
    }
}
