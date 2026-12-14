package dev.movies;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import dev.movies.auth.AuthService.DuplicateEmailException;
import dev.movies.movie.MovieNotFoundException;

@RestControllerAdvice
public class ApiExceptionHandler {
  @ExceptionHandler(MethodArgumentNotValidException.class)
  ResponseEntity<Map<String, String>> invalid(MethodArgumentNotValidException exception) {
    String message = exception.getBindingResult().getFieldErrors().stream()
        .findFirst()
        .map(error -> error.getDefaultMessage())
        .orElse("Invalid request");
    return error(HttpStatus.BAD_REQUEST, message);
  }

  @ExceptionHandler({HttpMessageNotReadableException.class, IllegalArgumentException.class})
  ResponseEntity<Map<String, String>> badRequest(Exception exception) {
    String message = exception instanceof IllegalArgumentException
        ? exception.getMessage() : "Invalid JSON request";
    return error(HttpStatus.BAD_REQUEST, message == null ? "Invalid request" : message);
  }

  @ExceptionHandler(DuplicateEmailException.class)
  ResponseEntity<Map<String, String>> duplicate(DuplicateEmailException exception) {
    return error(HttpStatus.CONFLICT, exception.getMessage());
  }

  @ExceptionHandler(MovieNotFoundException.class)
  ResponseEntity<Map<String, String>> movieNotFound(MovieNotFoundException exception) {
    return error(HttpStatus.NOT_FOUND, exception.getMessage());
  }

  private ResponseEntity<Map<String, String>> error(HttpStatus status, String message) {
    return ResponseEntity.status(status).header("Cache-Control", "no-store")
        .body(Map.of("message", message));
  }
}
