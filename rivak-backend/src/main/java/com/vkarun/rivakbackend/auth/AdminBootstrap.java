package com.vkarun.rivakbackend.auth;

import java.security.SecureRandom;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

import com.vkarun.rivakbackend.user.PasswordPolicy;
import com.vkarun.rivakbackend.user.UserService;

/**
 * On first start (no users yet) creates the owner account "admin" with a temporary password
 * that must be changed at first login. The password comes from RIVAK_ADMIN_PASSWORD if set,
 * otherwise a random one is generated and printed once in the log.
 */
@Component
public class AdminBootstrap implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminBootstrap.class);
    private static final String ALPHABET = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789";

    private final UserService users;
    private final String configured;

    public AdminBootstrap(UserService users, @Value("${rivak.bootstrap.admin-password:}") String configured) {
        this.users = users;
        this.configured = configured;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (!users.isEmpty()) {
            return;
        }
        boolean generated = configured == null || configured.isBlank();
        String password = generated ? randomPassword() : configured;
        String problem = PasswordPolicy.check(password);
        if (problem != null) {
            throw new IllegalStateException("RIVAK_ADMIN_PASSWORD is not acceptable: " + problem);
        }
        users.createFirstAdmin("admin", password);
        if (generated) {
            log.warn("Created first admin account. Username: admin  Temporary password: {}  (change it at first login; shown only once)", password);
        } else {
            log.info("Created first admin account 'admin' using RIVAK_ADMIN_PASSWORD (must be changed at first login).");
        }
    }

    private static String randomPassword() {
        SecureRandom rnd = new SecureRandom();
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < 12; i++) {
            sb.append(ALPHABET.charAt(rnd.nextInt(ALPHABET.length())));
        }
        return sb.append("7a").toString(); // guarantees a digit and a letter
    }
}
