package dev.movies.review;

import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;

import java.util.Map;

@RestController 
@RequestMapping("/api/reviews")
public class ReviewController {
  @Autowired 
  private ReviewService reviewService;

  @PostMapping 
  public ResponseEntity<Review> createReview(@RequestBody Map<String, String> payload) {
    
    Review review = reviewService.createReview(payload.get("reviewBody"), payload.get("imdbId"));
    return new ResponseEntity<Review>(review, HttpStatus.CREATED);
  }
}
