package com.vkarun.rivakbackend.product;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;

class SalePriceTest {

    @Test
    void noDiscountKeepsMrp() {
        assertEquals(1099, ProductService.salePrice(new Product("RVK-L-0001", "x", "ladies", 1099)));
    }

    @Test
    void discountIsRoundedToWholeRupees() {
        Product p = new Product("RVK-G-0001", "x", "girls", 2499);
        p.setDiscountPercent(20); // 1999.2
        assertEquals(1999, ProductService.salePrice(p));
        p.setDiscountPercent(25); // 1874.25
        assertEquals(1874, ProductService.salePrice(p));
    }
}
