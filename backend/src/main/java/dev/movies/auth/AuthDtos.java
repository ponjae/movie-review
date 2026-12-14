package dev.movies.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public final class AuthDtos {
  private AuthDtos() {
  }

  public record RegisterRequest(
      @NotBlank @Email String email,
      @NotBlank String password) {
  }

  public record UserResponse(String email) {
  }
}
