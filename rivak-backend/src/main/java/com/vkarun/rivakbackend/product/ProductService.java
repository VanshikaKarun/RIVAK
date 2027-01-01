package com.vkarun.rivakbackend.product;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Pattern;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.vkarun.rivakbackend.common.ApiException;
import com.vkarun.rivakbackend.product.ProductDtos.BulkAction;
import com.vkarun.rivakbackend.product.ProductDtos.CategoryCount;
import com.vkarun.rivakbackend.product.ProductDtos.DashboardView;
import com.vkarun.rivakbackend.product.ProductDtos.ProductInput;
import com.vkarun.rivakbackend.product.ProductDtos.ProductView;

import jakarta.persistence.criteria.Predicate;

@Service
@Transactional
public class ProductService {

    /** Image links must be absolute http(s) URLs or site-relative paths, never other schemes. */
    private static final Pattern IMAGE_URL = Pattern.compile("^(https?://[^\\s]+|/(?!/)[^\\s]*)$");
    private static final Pattern CODE_NUMBER = Pattern.compile("(\\d+)$");

    private final ProductRepository repo;

    public ProductService(ProductRepository repo) {
        this.repo = repo;
    }

    // ---------------------------------------------------------------- public catalog

    public record PublicQuery(String category, String q, String sort, String size, String price, boolean inStockOnly) {
    }

    @Transactional(readOnly = true)
    public List<ProductView> listPublic(PublicQuery in) {
        List<String> leaves = null;
        if (in.category() != null && !in.category().isBlank()) {
            leaves = Categories.leaves(in.category());
            if (leaves.isEmpty()) {
                return List.of();
            }
        }
        final List<String> leafFilter = leaves;
        Specification<Product> spec = (root, query, cb) -> {
            List<Predicate> ps = new ArrayList<>();
            ps.add(cb.isTrue(root.get("active")));
            if (leafFilter != null) {
                ps.add(root.get("category").in(leafFilter));
            }
            if (in.inStockOnly()) {
                ps.add(cb.isTrue(root.get("inStock")));
            }
            ps.addAll(searchPredicates(root, cb, in.q()));
            return cb.and(ps.toArray(Predicate[]::new));
        };
        List<Product> items = new ArrayList<>(repo.findAll(spec));

        if (in.size() != null && !in.size().isBlank()) {
            items.removeIf(p -> !p.getSizes().contains(in.size()));
        }
        if (in.price() != null && !in.price().isBlank()) {
            String[] range = in.price().split("-", -1);
            int min = parseIntOr(range[0], 0);
            int max = range.length > 1 ? parseIntOr(range[1], Integer.MAX_VALUE) : Integer.MAX_VALUE;
            items.removeIf(p -> salePrice(p) < min || salePrice(p) >= max);
        }

        Comparator<Product> order = switch (in.sort() == null ? "new" : in.sort()) {
            case "price-asc" -> Comparator.comparingInt(ProductService::salePrice);
            case "price-desc" -> Comparator.comparingInt(ProductService::salePrice).reversed();
            case "discount" -> Comparator.comparingInt((Product p) -> p.getDiscountPercent() == null ? 0 : p.getDiscountPercent()).reversed();
            default -> Comparator.comparing(Product::getCreatedAt).reversed();
        };
        items.sort(order);
        return items.stream().map(ProductView::of).toList();
    }

    @Transactional(readOnly = true)
    public ProductView getPublic(String code) {
        return repo.findByCode(code).filter(Product::isActive).map(ProductView::of)
                .orElseThrow(() -> notFound());
    }

    @Transactional(readOnly = true)
    public List<ProductView> featured() {
        return repo.findAll((root, q, cb) -> cb.and(cb.isTrue(root.get("active")), cb.isTrue(root.get("featured"))),
                Sort.by(Sort.Direction.DESC, "createdAt")).stream().limit(12).map(ProductView::of).toList();
    }

    @Transactional(readOnly = true)
    public List<ProductView> newArrivals() {
        return repo.findAll((root, q, cb) -> cb.and(cb.isTrue(root.get("active")), cb.isTrue(root.get("newArrival"))),
                Sort.by(Sort.Direction.DESC, "createdAt")).stream().limit(12).map(ProductView::of).toList();
    }

    // ---------------------------------------------------------------- admin

    @Transactional(readOnly = true)
    public Page<ProductView> listAdmin(String q, String category, String status, int page, int size) {
        Specification<Product> spec = (root, query, cb) -> {
            List<Predicate> ps = new ArrayList<>();
            if (category != null && !category.isBlank()) {
                List<String> leaves = Categories.leaves(category);
                ps.add(leaves.isEmpty() ? cb.disjunction() : root.get("category").in(leaves));
            }
            if ("active".equals(status)) {
                ps.add(cb.isTrue(root.get("active")));
            } else if ("hidden".equals(status)) {
                ps.add(cb.isFalse(root.get("active")));
            } else if ("sold-out".equals(status)) {
                ps.add(cb.isFalse(root.get("inStock")));
            }
            ps.addAll(searchPredicates(root, cb, q));
            return cb.and(ps.toArray(Predicate[]::new));
        };
        int safeSize = Math.min(Math.max(size, 1), 200);
        return repo.findAll(spec, PageRequest.of(Math.max(page, 0), safeSize, Sort.by(Sort.Direction.DESC, "updatedAt")))
                .map(ProductView::of);
    }

    @Transactional(readOnly = true)
    public ProductView getAdmin(String code) {
        return ProductView.of(find(code));
    }

    public ProductView create(ProductInput in, String by) {
        return ProductView.of(repo.save(build(in, nextCode(in.category(), new HashMap<>()), by)));
    }

    public ProductView update(String code, ProductInput in, String by) {
        Product p = find(code);
        apply(p, in);
        p.touch(by);
        return ProductView.of(p);
    }

    public void delete(String code) {
        repo.delete(find(code));
    }

    public int bulk(List<String> codes, BulkAction action, String by) {
        List<Product> found = repo.findByCodeIn(new LinkedHashSet<>(codes));
        if (action == BulkAction.DELETE) {
            repo.deleteAll(found);
            return found.size();
        }
        for (Product p : found) {
            switch (action) {
                case SHOW -> p.setActive(true);
                case HIDE -> p.setActive(false);
                case IN_STOCK -> p.setInStock(true);
                case OUT_OF_STOCK -> p.setInStock(false);
                case FEATURE -> p.setFeatured(true);
                case UNFEATURE -> p.setFeatured(false);
                default -> { }
            }
            p.touch(by);
        }
        return found.size();
    }

    /** All-or-nothing: if any row is invalid nothing is saved. */
    public List<String> importAll(List<ProductInput> rows, String by) {
        Map<String, Integer> counters = new HashMap<>();
        List<Product> made = new ArrayList<>();
        for (ProductInput in : rows) {
            made.add(build(in, nextCode(in.category(), counters), by));
        }
        repo.saveAll(made);
        return made.stream().map(Product::getCode).toList();
    }

    @Transactional(readOnly = true)
    public DashboardView dashboard() {
        long total = repo.count();
        List<CategoryCount> byCat = Categories.leafCategories().stream()
                .map(c -> new CategoryCount(c.slug(), c.name(), c.parent(), repo.countByCategory(c.slug()))).toList();
        return new DashboardView(total, repo.countByActiveFalse(), repo.countByInStockTrue(), repo.countByInStockFalse(),
                repo.countByDiscountPercentGreaterThan(0), byCat,
                repo.findTop6ByOrderByUpdatedAtDesc().stream().map(ProductView::of).toList(),
                repo.findTop5ByInStockFalseOrderByUpdatedAtDesc().stream().map(ProductView::of).toList());
    }

    // ---------------------------------------------------------------- helpers

    private Product find(String code) {
        return repo.findByCode(code).orElseThrow(ProductService::notFound);
    }

    private static ApiException notFound() {
        return new ApiException(HttpStatus.NOT_FOUND, "Product not found.");
    }

    private Product build(ProductInput in, String code, String by) {
        Product p = new Product(code, "", in.category(), in.price());
        apply(p, in);
        p.touch(by);
        return p;
    }

    /** Validates the cross-field rules and copies the editable fields. */
    private void apply(Product p, ProductInput in) {
        if (!Categories.isLeaf(in.category())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Category must be ladies, girls or boys.");
        }
        for (String url : in.images()) {
            if (!IMAGE_URL.matcher(url.trim()).matches()) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Image links must start with http://, https:// or /.");
            }
        }
        p.setName(in.name().trim());
        p.setDescription(in.description().trim());
        p.setCategory(in.category());
        p.setPrice(in.price());
        p.setDiscountPercent(in.discountPercent() == null || in.discountPercent() == 0 ? null : in.discountPercent());
        p.setSizes(new ArrayList<>(new LinkedHashSet<>(in.sizes().stream().map(String::trim).toList())));
        p.setColour(in.colour().trim());
        p.setFabric(blankToDash(in.fabric()));
        p.setFit(blankToDash(in.fit()));
        p.setImages(new ArrayList<>(in.images().stream().map(String::trim).toList()));
        p.setInStock(in.inStock() == null || in.inStock());
        p.setFeatured(in.featured() != null && in.featured());
        p.setNewArrival(in.isNew() == null || in.isNew());
        p.setActive(in.active() == null || in.active());
    }

    private static String blankToDash(String s) {
        return s == null || s.isBlank() ? "—" : s.trim();
    }

    /** Next free code for the category, e.g. RVK-G-0007. {@code counters} lets a batch hand out consecutive numbers. */
    private String nextCode(String category, Map<String, Integer> counters) {
        if (!Categories.isLeaf(category)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Category must be ladies, girls or boys.");
        }
        String prefix = Categories.codePrefix(category);
        int last = counters.computeIfAbsent(prefix, k -> repo.findTopByCodeStartingWithOrderByCodeDesc(k)
                .map(p -> {
                    var m = CODE_NUMBER.matcher(p.getCode());
                    return m.find() ? Integer.parseInt(m.group(1)) : 0;
                }).orElse(0));
        int next = last + 1;
        counters.put(prefix, next);
        return prefix + String.format("%04d", next);
    }

    private static List<Predicate> searchPredicates(jakarta.persistence.criteria.Root<Product> root,
            jakarta.persistence.criteria.CriteriaBuilder cb, String q) {
        List<Predicate> ps = new ArrayList<>();
        if (q == null || q.isBlank()) {
            return ps;
        }
        for (String term : q.toLowerCase(Locale.ROOT).trim().split("\\s+")) {
            String like = "%" + term.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_") + "%";
            ps.add(cb.or(
                    cb.like(cb.lower(root.get("name")), like, '\\'),
                    cb.like(cb.lower(root.get("code")), like, '\\'),
                    cb.like(cb.lower(root.get("colour")), like, '\\'),
                    cb.like(cb.lower(root.get("fabric")), like, '\\'),
                    cb.like(cb.lower(root.get("description")), like, '\\')));
        }
        return ps;
    }

    /** Price the customer pays: MRP minus discount, rounded to whole rupees. */
    static int salePrice(Product p) {
        return p.getDiscountPercent() == null ? p.getPrice()
                : (int) Math.round(p.getPrice() * (100 - p.getDiscountPercent()) / 100.0);
    }

    private static int parseIntOr(String s, int fallback) {
        try {
            return s == null || s.isBlank() ? fallback : Integer.parseInt(s.trim());
        } catch (NumberFormatException e) {
            return fallback;
        }
    }
}
