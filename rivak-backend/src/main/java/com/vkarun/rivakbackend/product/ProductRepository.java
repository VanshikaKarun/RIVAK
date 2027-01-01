package com.vkarun.rivakbackend.product;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface ProductRepository extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {

    Optional<Product> findByCode(String code);

    List<Product> findByCodeIn(Collection<String> codes);

    /** Highest existing code for a prefix such as "RVK-G-" (codes are zero-padded, so text order = numeric order). */
    Optional<Product> findTopByCodeStartingWithOrderByCodeDesc(String prefix);

    long countByActiveFalse();

    long countByInStockTrue();

    long countByInStockFalse();

    long countByDiscountPercentGreaterThan(int percent);

    long countByCategory(String category);

    List<Product> findTop6ByOrderByUpdatedAtDesc();

    List<Product> findTop5ByInStockFalseOrderByUpdatedAtDesc();
}
