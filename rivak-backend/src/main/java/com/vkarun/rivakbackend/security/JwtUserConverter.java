package com.vkarun.rivakbackend.security;

import java.util.List;

import org.slf4j.MDC;
import org.springframework.core.convert.converter.Converter;
import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.InvalidBearerTokenException;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Component;

import com.vkarun.rivakbackend.common.RequestLogFilter;
import com.vkarun.rivakbackend.user.AppUser;
import com.vkarun.rivakbackend.user.AppUserRepository;

/**
 * Turns a verified token into the user's current permissions, read from the database.
 * So disabling a user, changing a role or forcing a password change takes effect on the next request,
 * not when the token expires.
 */
@Component
public class JwtUserConverter implements Converter<Jwt, AbstractAuthenticationToken> {

    /** Held by users who must change their password first; grants no admin access. */
    public static final String PASSWORD_CHANGE_REQUIRED = "PASSWORD_CHANGE_REQUIRED";

    private final AppUserRepository users;

    public JwtUserConverter(AppUserRepository users) {
        this.users = users;
    }

    @Override
    public AbstractAuthenticationToken convert(Jwt jwt) {
        AppUser user = users.findByUsername(jwt.getSubject())
                .filter(AppUser::isActive)
                .orElseThrow(() -> new InvalidBearerTokenException("User no longer exists or is disabled."));
        MDC.put(RequestLogFilter.USER, user.getUsername()); // names the person on this request's log lines
        List<GrantedAuthority> authorities = user.isMustChangePassword()
                ? List.of(new SimpleGrantedAuthority(PASSWORD_CHANGE_REQUIRED))
                : List.of(new SimpleGrantedAuthority("ROLE_" + user.getRole().name()));
        return new JwtAuthenticationToken(jwt, authorities, user.getUsername());
    }
}
