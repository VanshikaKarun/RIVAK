package com.vkarun.rivakbackend.auth;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.vkarun.rivakbackend.auth.AuthDtos.AuthResponse;
import com.vkarun.rivakbackend.auth.AuthDtos.ChangePasswordRequest;
import com.vkarun.rivakbackend.auth.AuthDtos.LoginRequest;
import com.vkarun.rivakbackend.auth.AuthDtos.UserView;
import com.vkarun.rivakbackend.security.JwtService;
import com.vkarun.rivakbackend.user.AppUser;
import com.vkarun.rivakbackend.user.UserService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private static final Logger log = LoggerFactory.getLogger(AuthController.class);

    private final UserService users;
    private final JwtService jwt;

    public AuthController(UserService users, JwtService jwt) {
        this.users = users;
        this.jwt = jwt;
    }

    @PostMapping("/login")
    AuthResponse login(@Valid @RequestBody LoginRequest req) {
        AppUser user = users.authenticate(req.username(), req.password());
        log.info("Login: {}", user.getUsername());
        return response(user);
    }

    @GetMapping("/me")
    UserView me(Authentication auth) {
        return UserView.of(users.get(auth.getName()));
    }

    /** Also the only call a user flagged "must change password" may make besides /me. */
    @PostMapping("/change-password")
    AuthResponse changePassword(Authentication auth, @Valid @RequestBody ChangePasswordRequest req) {
        AppUser user = users.changePassword(auth.getName(), req.currentPassword(), req.newPassword());
        log.info("Password changed: {}", user.getUsername());
        return response(user);
    }

    private AuthResponse response(AppUser user) {
        return new AuthResponse(jwt.issue(user), UserView.of(user));
    }
}
