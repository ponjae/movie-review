import Carousel from "react-bootstrap/Carousel";
import Button from "react-bootstrap/Button";
import { Paper } from "@mui/material";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCirclePlay } from "@fortawesome/free-solid-svg-icons";
import "./index.css";

const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;

// Pull the video ID out of the common YouTube URL shapes:
// youtube.com/watch?v=ID, youtu.be/ID, youtube.com/embed|shorts|live/ID
const getYouTubeId = (link) => {
  if (!link) return null;

  let url;
  try {
    url = new URL(link);
  } catch {
    return null;
  }

  const host = url.hostname.replace(/^(www\.|m\.)/, "");
  const segments = url.pathname.split("/").filter(Boolean);
  let candidate = null;

  if (host === "youtu.be") {
    candidate = segments[0];
  } else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    candidate = ["embed", "shorts", "live", "v"].includes(segments[0])
      ? segments[1]
      : url.searchParams.get("v");
  }

  return candidate && YOUTUBE_ID.test(candidate) ? candidate : null;
};

const Hero = ({ movies }) => {
  return (
    <Carousel className="hero-carousel">
      {movies &&
        movies.map(({ id, poster, title, backdrops, trailerLink, imdbId }) => {
          const backdrop = backdrops?.[0];
          const cardStyle = backdrop
            ? { "--img": `url("${backdrop.replace(/"/g, '\\"')}")` }
            : undefined;
          const trailerId = getYouTubeId(trailerLink);

          return (
            <Carousel.Item key={id}>
              <Paper className="hero-slide" square elevation={0}>
                <div className="movie-card-container" style={cardStyle}>
                  <div className="movie-card">
                    <div className="movie-details">
                      <div className="movie-poster">
                        <img src={poster} alt={title} />
                      </div>
                      <div className="movie-title">
                        <h4>{title}</h4>
                        {(trailerId || imdbId) && (
                          <div className="movie-buttons">
                            {trailerId && (
                              <Link
                                to={`/Trailer/${trailerId}`}
                                className="play-button-icon-container"
                                aria-label={`Play trailer for ${title}`}
                              >
                                <FontAwesomeIcon
                                  className="play-button-icon"
                                  icon={faCirclePlay}
                                />
                              </Link>
                            )}
                            {imdbId && (
                              <Button
                                as={Link}
                                to={`/Reviews/${encodeURIComponent(imdbId)}`}
                                variant="info"
                                className="movie-review-button"
                                aria-label={`Reviews for ${title}`}
                              >
                                Reviews
                              </Button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </Paper>
            </Carousel.Item>
          );
        })}
    </Carousel>
  );
};

export default Hero;
