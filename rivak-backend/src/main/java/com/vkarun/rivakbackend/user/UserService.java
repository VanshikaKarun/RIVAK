package com.vkarun.rivakbackend.user;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.vkarun.rivakbackend.common.ApiException;

@Service
@Transactional
public class UserService {

    private static final Logger log = LoggerFactory.getLogger(UserService.class);

    private static final Pattern USERNAME = Pattern.compile("^[a-z0-9._-]{3,20}$");

    private final AppUserRepository users;
    private final PasswordEncoder encoder;
    private final LoginAttemptLimiter limiter;
    /** Compared against when the username does not exist, so timing does not reveal valid usernames. */
    private final String dummyHash;

    public UserService(AppUserRepository users, PasswordEncoder encoder, LoginAttemptLimiter limiter) {
        this.users = users;
        this.encoder = encoder;
        this.limiter = limiter;
        this.dummyHash = encoder.encode("not-a-real-password-1");
    }

    private static String normalise(String username) {
        return username == null ? "" : username.trim().toLowerCase(Locale.ROOT);
    }

    /** Checks the credentials. One message for unknown user, wrong password or disabled account. */
    public AppUser authenticate(String username, String password) {
        String name = normalise(username);
        limiter.check(name);
        AppUser user = users.findByUsername(name).orElse(null);
        boolean passwordOk = encoder.matches(password == null ? "" : password,
                user != null ? user.getPasswordHash() : dummyHash);
        if (user == null || !passwordOk || !user.isActive()) {
            limiter.failure(name);
            // only well-formed names are logged: people sometimes type a password into this box
            log.warn("Failed login for {}: {}", USERNAME.matcher(name).matches() ? name : "(not a valid username)",
                    user == null ? "no such user" : !passwordOk ? "wrong password" : "account disabled");
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Incorrect username or password.");
        }
        limiter.success(name);
        user.setLastLogin(Instant.now());
        return user;
    }

    @Transactional(readOnly = true)
    public AppUser get(String username) {
        return users.findByUsername(normalise(username))
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found."));
    }

    @Transactional(readOnly = true)
    public List<AppUser> list() {
        return users.findAll().stream().sorted((a, b) -> a.getCreatedAt().compareTo(b.getCreatedAt())).toList();
    }

    public AppUser create(String username, String name, Role role, String password) {
        String u = normalise(username);
        if (!USERNAME.matcher(u).matches()) {
            throw bad("Username: 3-20 letters, numbers, dots, dashes or underscores.");
        }
        if (name == null || name.isBlank()) {
            throw bad("Please enter the staff member's name.");
        }
        failIfWeak(password);
        if (users.existsByUsername(u)) {
            throw new ApiException(HttpStatus.CONFLICT, "That username is already taken.");
        }
        AppUser user = new AppUser(u, name.trim(), encoder.encode(password), role);
        user.setMustChangePassword(true);
        return users.save(user);
    }

    /** Edits name, role or active flag. {@code actor} is the logged-in admin making the change. */
    public AppUser update(Long id, String actor, String name, Role role, Boolean active) {
        AppUser user = find(id);
        Role newRole = role != null ? role : user.getRole();
        boolean newActive = active != null ? active : user.isActive();

        boolean self = user.getUsername().equals(actor);
        if (self && (newRole != user.getRole() || !newActive)) {
            throw bad("You can't change your own role or disable your own account.");
        }
        guardLastAdmin(user, newRole == Role.ADMIN && newActive);

        if (name != null) {
            if (name.isBlank()) {
                throw bad("Name can't be empty.");
            }
            user.setName(name.trim());
        }
        user.setRole(newRole);
        user.setActive(newActive);
        return user;
    }

    /** An admin sets a temporary password; the person must choose their own at next login. */
    public void resetPassword(Long id, String tempPassword) {
        failIfWeak(tempPassword);
        AppUser user = find(id);
        user.setPasswordHash(encoder.encode(tempPassword));
        user.setMustChangePassword(true);
    }

    public void delete(Long id, String actor) {
        AppUser user = find(id);
        if (user.getUsername().equals(actor)) {
            throw bad("You can't delete your own account.");
        }
        guardLastAdmin(user, false);
        users.delete(user);
    }

    public AppUser changePassword(String username, String current, String next) {
        AppUser user = get(username);
        if (current == null || !encoder.matches(current, user.getPasswordHash())) {
            throw bad("Current password is incorrect.");
        }
        failIfWeak(next);
        if (next.equals(current)) {
            throw bad("Choose a password different from the current one.");
        }
        user.setPasswordHash(encoder.encode(next));
        user.setMustChangePassword(false);
        return user;
    }

    /** Creates the first admin when the table is empty. */
    public AppUser createFirstAdmin(String username, String password) {
        AppUser user = new AppUser(username, "Shop Owner", encoder.encode(password), Role.ADMIN);
        user.setMustChangePassword(true);
        return users.save(user);
    }

    public boolean isEmpty() {
        return users.count() == 0;
    }

    private void guardLastAdmin(AppUser user, boolean staysActiveAdmin) {
        boolean wasActiveAdmin = user.getRole() == Role.ADMIN && user.isActive();
        if (wasActiveAdmin && !staysActiveAdmin && users.countByRoleAndActiveTrue(Role.ADMIN) <= 1) {
            throw bad("There must be at least one active Admin.");
        }
    }

    private AppUser find(Long id) {
        return users.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found."));
    }

    private static void failIfWeak(String password) {
        String problem = PasswordPolicy.check(password);
        if (problem != null) {
            throw bad(problem);
        }
    }

    private static ApiException bad(String message) {
        return new ApiException(HttpStatus.BAD_REQUEST, message);
    }
}
