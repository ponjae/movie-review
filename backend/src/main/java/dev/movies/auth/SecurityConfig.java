package dev.movies.auth;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.csrf.XorCsrfTokenRequestAttributeHandler;

import jakarta.servlet.http.HttpServletResponse;

@Configuration
@EnableWebSecurity
public class SecurityConfig {
  @Bean
  SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
    XorCsrfTokenRequestAttributeHandler csrfRequestHandler = new XorCsrfTokenRequestAttributeHandler();

    http
        .csrf(csrf -> csrf.csrfTokenRequestHandler(csrfRequestHandler))
        .authorizeHttpRequests(auth -> auth
            .requestMatchers("/api/auth/csrf", "/api/auth/register", "/api/auth/login").permitAll()
            .requestMatchers(HttpMethod.GET, "/api/movies", "/api/movies/**").permitAll()
            .requestMatchers("/api/auth/me", "/api/auth/logout", "/api/reviews").authenticated()
            .anyRequest().authenticated())
        .formLogin(form -> form
            .loginProcessingUrl("/api/auth/login")
            .usernameParameter("email")
            .successHandler((request, response, authentication) -> writeStatus(response, 204, null))
            .failureHandler((request, response, exception) ->
                writeStatus(response, 401, "Invalid email or password")))
        .logout(logout -> logout
            .logoutUrl("/api/auth/logout")
            .deleteCookies("JSESSIONID")
            .logoutSuccessHandler((request, response, authentication) -> writeStatus(response, 204, null)))
        .exceptionHandling(exceptions -> exceptions
            .authenticationEntryPoint((request, response, exception) ->
                writeStatus(response, 401, "Authentication required"))
            .accessDeniedHandler((request, response, exception) ->
                writeStatus(response, 403, "CSRF token invalid or missing")))
        .requestCache(cache -> cache.disable())
        .headers(headers -> headers.cacheControl(cache -> {}));

    return http.build();
  }

  @Bean
  PasswordEncoder passwordEncoder() {
    return new BCryptPasswordEncoder();
  }

  static void writeStatus(HttpServletResponse response, int status, String message) throws IOException {
    response.setStatus(status);
    response.setHeader("Cache-Control", "no-store");
    if (message != null) {
      response.setContentType(MediaType.APPLICATION_JSON_VALUE);
      response.setCharacterEncoding(StandardCharsets.UTF_8.name());
      response.getWriter().write("{\"message\":\"" + message + "\"}");
    } else {
      response.setContentLength(0);
    }
  }
}
