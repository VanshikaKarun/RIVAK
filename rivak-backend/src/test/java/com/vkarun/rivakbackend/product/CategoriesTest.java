package com.vkarun.rivakbackend.product;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;

import org.junit.jupiter.api.Test;

class CategoriesTest {

    @Test
    void onlyLeafCategoriesAreAssignable() {
        assertTrue(Categories.isLeaf("ladies"));
        assertTrue(Categories.isLeaf("girls"));
        assertTrue(Categories.isLeaf("boys"));
        assertFalse(Categories.isLeaf("kids"));
        assertFalse(Categories.isLeaf("men"));
    }

    @Test
    void parentCoversItsChildren() {
        assertEquals(List.of("girls", "boys"), Categories.leaves("kids"));
        assertEquals(List.of("ladies"), Categories.leaves("ladies"));
        assertTrue(Categories.leaves("zzz").isEmpty());
    }

    @Test
    void codePrefixUsesFirstLetter() {
        assertEquals("RVK-G-", Categories.codePrefix("girls"));
        assertEquals("RVK-L-", Categories.codePrefix("ladies"));
    }
}
