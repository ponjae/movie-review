package dev.movies.auth;

import java.nio.charset.StandardCharsets;

import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService implements UserDetailsService {
  static final int MIN_PASSWORD_BYTES = 8;
  static final int MAX_PASSWORD_BYTES = 72;

  private final AppUserRepository users;
  private final PasswordEncoder passwordEncoder;

  public AuthService(AppUserRepository users, PasswordEncoder passwordEncoder) {
    this.users = users;
    this.passwordEncoder = passwordEncoder;
  }

  public static String normalizeEmail(String email) {
    return email == null ? null : email.trim().toLowerCase(java.util.Locale.ROOT);
  }

  public AppUser register(String rawEmail, String password) {
    String email = normalizeEmail(rawEmail);
    validatePassword(password);
    if (users.existsByEmail(email)) {
      throw new DuplicateEmailException();
    }
    try {
      return users.save(new AppUser(email, passwordEncoder.encode(password)));
    } catch (org.springframework.dao.DuplicateKeyException exception) {
      throw new DuplicateEmailException();
    }
  }

  public AppUser findByEmail(String rawEmail) {
    String email = normalizeEmail(rawEmail);
    return users.findByEmail(email)
        .orElseThrow(() -> new UsernameNotFoundException("Invalid email or password"));
  }

  @Override
  public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
    AppUser user = findByEmail(username);
    return User.withUsername(user.getEmail())
        .password(user.getPasswordHash())
        .roles("USER")
        .build();
  }

  private static void validatePassword(String password) {
    int bytes = password == null ? 0 : password.getBytes(StandardCharsets.UTF_8).length;
    if (bytes < MIN_PASSWORD_BYTES || bytes > MAX_PASSWORD_BYTES) {
      throw new IllegalArgumentException("Password must be between 8 and 72 UTF-8 bytes");
    }
  }

  public static class DuplicateEmailException extends RuntimeException {
    public DuplicateEmailException() {
      super("Email is already registered");
    }
  }
}
