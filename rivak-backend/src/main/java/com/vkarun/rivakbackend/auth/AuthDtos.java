package com.vkarun.rivakbackend.auth;

import java.time.Instant;

import com.vkarun.rivakbackend.user.AppUser;
import com.vkarun.rivakbackend.user.Role;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Request and response shapes for login and user management. */
public final class AuthDtos {

    private AuthDtos() {
    }

    public record LoginRequest(
            @NotBlank(message = "Enter your username.") String username,
            @NotBlank(message = "Enter your password.") String password) {
    }

    public record ChangePasswordRequest(
            @NotBlank(message = "Enter your current password.") String currentPassword,
            @NotBlank(message = "Enter a new password.") String newPassword) {
    }

    public record AuthResponse(String token, UserView user) {
    }

    public record CreateUserRequest(
            @NotBlank(message = "Enter a username.") String username,
            @NotBlank(message = "Enter the staff member's name.") @Size(max = 100, message = "Name is too long.") String name,
            @NotNull(message = "Choose a role.") Role role,
            @NotBlank(message = "Enter a temporary password.") String password) {
    }

    /** Any field left null is unchanged. */
    public record UpdateUserRequest(@Size(max = 100, message = "Name is too long.") String name, Role role, Boolean active) {
    }

    public record ResetPasswordRequest(@NotBlank(message = "Enter a temporary password.") String password) {
    }

    /** What the frontend sees of a user. Never includes the password hash. */
    public record UserView(Long id, String username, String name, Role role, boolean mustChange, boolean active,
            Instant createdAt, Instant lastLogin) {

        public static UserView of(AppUser u) {
            return new UserView(u.getId(), u.getUsername(), u.getName(), u.getRole(), u.isMustChangePassword(),
                    u.isActive(), u.getCreatedAt(), u.getLastLogin());
        }
    }
}
