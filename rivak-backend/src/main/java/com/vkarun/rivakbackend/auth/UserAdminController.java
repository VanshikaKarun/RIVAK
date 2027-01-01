package com.vkarun.rivakbackend.auth;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.vkarun.rivakbackend.auth.AuthDtos.CreateUserRequest;
import com.vkarun.rivakbackend.auth.AuthDtos.ResetPasswordRequest;
import com.vkarun.rivakbackend.auth.AuthDtos.UpdateUserRequest;
import com.vkarun.rivakbackend.auth.AuthDtos.UserView;
import com.vkarun.rivakbackend.user.UserService;

import jakarta.validation.Valid;

/** Staff management. Restricted to ADMIN in SecurityConfig. */
@RestController
@RequestMapping("/api/admin/users")
public class UserAdminController {

    private static final Logger log = LoggerFactory.getLogger(UserAdminController.class);

    private final UserService users;

    public UserAdminController(UserService users) {
        this.users = users;
    }

    @GetMapping
    List<UserView> list() {
        return users.list().stream().map(UserView::of).toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    UserView create(@Valid @RequestBody CreateUserRequest req) {
        var made = users.create(req.username(), req.name(), req.role(), req.password());
        log.info("User created: {} ({})", made.getUsername(), made.getRole());
        return UserView.of(made);
    }

    @PatchMapping("/{id}")
    UserView update(@PathVariable Long id, Authentication auth, @Valid @RequestBody UpdateUserRequest req) {
        var saved = users.update(id, auth.getName(), req.name(), req.role(), req.active());
        log.info("User updated: {} role={} active={}", saved.getUsername(), saved.getRole(), saved.isActive());
        return UserView.of(saved);
    }

    @PostMapping("/{id}/reset-password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void resetPassword(@PathVariable Long id, @Valid @RequestBody ResetPasswordRequest req) {
        users.resetPassword(id, req.password());
        log.info("Password reset for user id {}", id);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable Long id, Authentication auth) {
        users.delete(id, auth.getName());
        log.info("User deleted: id {}", id);
    }
}
