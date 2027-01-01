package com.vkarun.rivakbackend.product;

import java.util.List;

/** The fixed category tree: Ladies, and Kids with Girls and Boys. Leaf slugs are what products carry. */
public final class Categories {

    public record Category(String slug, String name, String parent, String blurb, String image) {
    }

    public static final List<Category> ALL = List.of(
            new Category("ladies", "Ladies", null, "Night suits, kurta sets and everyday comfort for her.", "/products/p31.jpg"),
            new Category("kids", "Kids", null, "Festive and everyday outfits for girls and boys.", "/products/p02.jpg"),
            new Category("girls", "Girls", "kids", "Sharara sets, lehengas, frocks and co-ords for little princesses.", "/products/p04.jpg"),
            new Category("boys", "Boys", "kids", "Jacket sets, tees, cargos and festive wear for young gentlemen.", "/products/p16.jpg"));

    private Categories() {
    }

    public static boolean isLeaf(String slug) {
        return ALL.stream().anyMatch(c -> c.slug().equals(slug))
                && ALL.stream().noneMatch(c -> slug.equals(c.parent()));
    }

    /** Leaf slugs covered by a slug: a parent covers its children, a leaf covers itself. Empty if unknown. */
    public static List<String> leaves(String slug) {
        if (ALL.stream().noneMatch(c -> c.slug().equals(slug))) {
            return List.of();
        }
        List<String> children = ALL.stream().filter(c -> slug.equals(c.parent())).map(Category::slug).toList();
        return children.isEmpty() ? List.of(slug) : children;
    }

    public static List<Category> leafCategories() {
        return ALL.stream().filter(c -> isLeaf(c.slug())).toList();
    }

    /** Letter used in product codes: RVK-L-0001, RVK-G-0001, RVK-B-0001. */
    public static String codePrefix(String leafSlug) {
        return "RVK-" + Character.toUpperCase(leafSlug.charAt(0)) + "-";
    }
}
