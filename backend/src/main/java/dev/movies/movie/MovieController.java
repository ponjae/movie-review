package dev.movies.movie;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/movies")
public class MovieController {
  private final MovieService movieService;

  public MovieController(MovieService movieService) {
    this.movieService = movieService;
  }

  @GetMapping
  public List<Movie> allMovies() {
    return movieService.allMovies();
  }

  @GetMapping("/{imdbId}")
  public ResponseEntity<Movie> getMovie(@PathVariable String imdbId) {
    return movieService.getMovie(imdbId)
        .map(ResponseEntity::ok)
        .orElseThrow(MovieNotFoundException::new);
  }
}
