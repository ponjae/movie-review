package dev.movies.auth;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
  private final AuthService authService;

  public AuthController(AuthService authService) {
    this.authService = authService;
  }

  @GetMapping("/csrf")
  public ResponseEntity<Map<String, String>> csrf(HttpServletRequest request) {
    CsrfToken token = (CsrfToken) request.getAttribute("_csrf");
    if (token == null) {
      token = (CsrfToken) request.getAttribute(CsrfToken.class.getName());
    }
    if (token == null) {
      throw new IllegalStateException("CSRF protection is not configured");
    }
    token.getToken();
    return ResponseEntity.ok()
        .cacheControl(CacheControl.noStore())
        .body(Map.of("token", token.getToken(), "headerName", token.getHeaderName()));
  }

  @PostMapping("/register")
  public ResponseEntity<AuthDtos.UserResponse> register(@Valid @RequestBody AuthDtos.RegisterRequest request) {
    AppUser user = authService.register(request.email(), request.password());
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(new AuthDtos.UserResponse(user.getEmail()));
  }

  @GetMapping("/me")
  public AuthDtos.UserResponse me(Authentication authentication) {
    return new AuthDtos.UserResponse(authentication.getName());
  }
}
