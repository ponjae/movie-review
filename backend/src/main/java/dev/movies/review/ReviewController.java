package dev.movies.review;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/reviews")
public class ReviewController {
  private final ReviewService reviewService;

  public ReviewController(ReviewService reviewService) {
    this.reviewService = reviewService;
  }

  @PostMapping
  public ResponseEntity<ReviewDtos.ReviewResponse> createReview(
      @Valid @RequestBody ReviewDtos.CreateReviewRequest payload) {
    Review review = reviewService.createReview(payload.reviewBody(), payload.imdbId());
    String id = review.getId() == null ? null : review.getId().toHexString();
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(new ReviewDtos.ReviewResponse(id, review.getBody()));
  }
}
