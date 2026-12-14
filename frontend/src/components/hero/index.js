import { useMemo, useState } from "react";
import Carousel from "react-bootstrap/Carousel";
import { Paper } from "@mui/material";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCirclePlay,
  faComments,
  faPause,
  faPlay,
} from "@fortawesome/free-solid-svg-icons";
import Poster from "./Poster";
import usePrefersReducedMotion from "./usePrefersReducedMotion";
import { reviewsPath, toMovieView, trailerPath } from "./movieUtils";
import "./index.css";

const SLIDE_INTERVAL = 7000;

const Hero = ({ movies, limit = 6 }) => {
  const reducedMotion = usePrefersReducedMotion();
  const [userPaused, setUserPaused] = useState(false);
  const [focusPaused, setFocusPaused] = useState(false);

  const features = useMemo(() => {
    const list = Array.isArray(movies) ? movies.map(toMovieView) : [];
    // Prefer movies that look good up front (backdrop + poster).
    const rich = list.filter((m) => m.backdrop && m.poster);
    const rest = list.filter((m) => !(m.backdrop && m.poster));
    return [...rich, ...rest].slice(0, limit);
  }, [movies, limit]);

  if (features.length === 0) return null;

  const multiple = features.length > 1;
  const autoPlay = multiple && !reducedMotion && !userPaused && !focusPaused;

  return (
    <section
      className="hero"
      aria-roledescription="carousel"
      aria-label="Featured movies"
      onFocus={() => setFocusPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocusPaused(false);
      }}
    >
      <Carousel
        className="hero-carousel"
        interval={autoPlay ? SLIDE_INTERVAL : null}
        slide={!reducedMotion}
        controls={multiple}
        indicators={multiple}
        indicatorLabels={features.map((m) => `Show ${m.title}`)}
        touch
      >
        {features.map((movie, index) => {
          const { key, title, poster, backdrop, trailerId, imdbId, year, genres } =
            movie;
          const cardStyle = backdrop
            ? { "--img": `url("${backdrop.replace(/["\\\n]/g, "")}")` }
            : undefined;
          const meta = [year, ...genres.slice(0, 2)].filter(Boolean);
          const titleId = `hero-title-${index}`;

          return (
            <Carousel.Item
              key={key}
              role="group"
              aria-roledescription="slide"
              aria-labelledby={titleId}
            >
              <Paper className="hero-slide" square elevation={0}>
                <div className="movie-card-container" style={cardStyle}>
                  <div className="movie-card">
                    <div className="movie-details">
                      <Poster
                        src={poster}
                        title={title}
                        className="movie-poster"
                        loading={index === 0 ? "eager" : "lazy"}
                      />
                      <div className="movie-title">
                        <p className="hero-kicker">
                          Featured {multiple && `· ${index + 1} of ${features.length}`}
                        </p>
                        <h2 id={titleId}>{title}</h2>
                        {meta.length > 0 && (
                          <ul className="hero-meta" aria-label="Year and genres">
                            {meta.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        )}
                        <div className="movie-buttons">
                          {trailerId ? (
                            <Link
                              to={trailerPath(trailerId)}
                              state={{ title }}
                              className="hero-btn hero-btn-primary"
                              aria-label={`Watch trailer for ${title}`}
                            >
                              <FontAwesomeIcon icon={faCirclePlay} aria-hidden="true" />
                              <span>Watch trailer</span>
                            </Link>
                          ) : (
                            <span className="hero-note">Trailer not available</span>
                          )}
                          {imdbId && (
                            <Link
                              to={reviewsPath(imdbId)}
                              className="hero-btn hero-btn-ghost"
                              aria-label={`Read and write reviews for ${title}`}
                            >
                              <FontAwesomeIcon icon={faComments} aria-hidden="true" />
                              <span>Reviews</span>
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </Paper>
            </Carousel.Item>
          );
        })}
      </Carousel>

      {multiple && !reducedMotion && (
        <button
          type="button"
          className="hero-pause"
          onClick={() => setUserPaused((p) => !p)}
          aria-label={userPaused ? "Resume slideshow" : "Pause slideshow"}
        >
          <FontAwesomeIcon icon={userPaused ? faPlay : faPause} aria-hidden="true" />
        </button>
      )}
    </section>
  );
};

export default Hero;
