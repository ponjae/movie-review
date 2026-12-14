package dev.movies.review;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public final class ReviewDtos {
  private ReviewDtos() {
  }

  public record CreateReviewRequest(
      @NotBlank String imdbId,
      @NotBlank @Size(max = 10000) String reviewBody) {
  }

  public record ReviewResponse(String id, String body) {
  }
}
