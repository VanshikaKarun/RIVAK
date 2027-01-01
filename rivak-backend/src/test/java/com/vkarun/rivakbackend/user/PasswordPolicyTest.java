package com.vkarun.rivakbackend.user;

import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;

import org.junit.jupiter.api.Test;

class PasswordPolicyTest {

    @Test
    void acceptsLettersAndDigitsOfEnoughLength() {
        assertNull(PasswordPolicy.check("Rivak2024"));
    }

    @Test
    void rejectsShortNullOrSingleKindPasswords() {
        assertNotNull(PasswordPolicy.check(null));
        assertNotNull(PasswordPolicy.check("Ab1"));
        assertNotNull(PasswordPolicy.check("lettersonly"));
        assertNotNull(PasswordPolicy.check("1234567890"));
    }
}
