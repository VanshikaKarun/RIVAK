package com.vkarun.rivakbackend.user;

/** Same rule as the admin screens: at least 8 characters, with letters and numbers. */
public final class PasswordPolicy {

    public static final int MIN_LENGTH = 8;

    private PasswordPolicy() {
    }

    /** Returns a message describing the problem, or null if the password is acceptable. */
    public static String check(String password) {
        if (password == null || password.length() < MIN_LENGTH) {
            return "Password must be at least " + MIN_LENGTH + " characters.";
        }
        boolean letter = password.chars().anyMatch(Character::isLetter);
        boolean digit = password.chars().anyMatch(Character::isDigit);
        if (!letter || !digit) {
            return "Use a mix of letters and numbers.";
        }
        return null;
    }
}
