package dev.movies.movie;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Optional;


@RestController
@RequestMapping("/api/movies")
public class MovieController {
  @Autowired 
  private  MovieService movieService;

  @GetMapping
  public ResponseEntity<List<Movie>> allMovies() {
    List<Movie> movies = movieService.allMovies();
    return new ResponseEntity<List<Movie>>(movies, HttpStatus.OK);
  }

  @GetMapping("/{id}")
  public ResponseEntity<Optional<Movie>> getMovie(@PathVariable String id) {
    Optional<Movie> movie = movieService.getMovie(id);
    return new ResponseEntity<Optional<Movie>>(movie, HttpStatus.OK);
  }
}