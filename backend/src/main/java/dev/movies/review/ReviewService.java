package dev.movies.review;

import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.stereotype.Service;

import com.mongodb.client.result.UpdateResult;

import dev.movies.movie.Movie;
import dev.movies.movie.MovieNotFoundException;
import dev.movies.movie.MovieRepository;

@Service
public class ReviewService {
  private final ReviewRepository reviewRepository;
  private final MovieRepository movieRepository;
  private final MongoTemplate mongoTemplate;

  public ReviewService(ReviewRepository reviewRepository, MovieRepository movieRepository,
      MongoTemplate mongoTemplate) {
    this.reviewRepository = reviewRepository;
    this.movieRepository = movieRepository;
    this.mongoTemplate = mongoTemplate;
  }

  public Review createReview(String reviewBody, String imdbId) {
    if (!movieRepository.existsByImdbId(imdbId)) {
      throw new MovieNotFoundException();
    }

    Review review = reviewRepository.insert(new Review(reviewBody));
    UpdateResult result = mongoTemplate.update(Movie.class)
        .matching(Criteria.where("imdbId").is(imdbId))
        .apply(new Update().push("reviewIds").value(review))
        .first();
    // Only delete on a confirmed no-match, not when a failed acknowledgment
    // leaves it unclear whether the movie update committed.
    if (result.getMatchedCount() == 0) {
      reviewRepository.delete(review);
      throw new MovieNotFoundException();
    }
    return review;
  }
}
