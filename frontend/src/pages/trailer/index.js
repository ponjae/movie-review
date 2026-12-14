import { useCallback, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import ReactPlayer from "react-player";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft,
  faArrowUpRightFromSquare,
  faCirclePlay,
  faFilm,
  faTriangleExclamation,
} from "@fortawesome/free-solid-svg-icons";
import { isYouTubeId, youTubeWatchUrl } from "../../components/hero/movieUtils";
import "./index.css";

/*
 * Playback uses the installed react-player v3 (YouTube via its web-component
 * player) rather than a raw iframe, because it surfaces YouTube player errors
 * (e.g. embedding disabled by the owner) through onError, so we can switch to
 * a clear "Watch on YouTube" fallback. It does not autoplay: browsers block
 * audible autoplay, so people start it with the normal controls.
 */

const WatchOnYouTube = ({ id, variant = "ghost" }) => (
  <a
    href={youTubeWatchUrl(id)}
    target="_blank"
    rel="noopener noreferrer"
    className={`trailer-btn trailer-btn-${variant}`}
  >
    <FontAwesomeIcon icon={faCirclePlay} aria-hidden="true" />
    Watch on YouTube
    <FontAwesomeIcon icon={faArrowUpRightFromSquare} className="trailer-btn-ext" aria-hidden="true" />
    <span className="visually-hidden">(opens in a new tab)</span>
  </a>
);

// Keyed by video ID so ready/failed state resets when switching trailers.
const TrailerPlayer = ({ id, title }) => {
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);

  // React's synthetic onError doesn't reach the player's custom element, so
  // listen for the native "error" event (YouTube errors 2/5/100/101/150).
  const playerRef = useCallback((node) => {
    if (!node) return undefined;
    const onError = () => setFailed(true);
    node.addEventListener("error", onError);
    return () => node.removeEventListener("error", onError);
  }, []);

  return (
    <>
      <div
        className={`trailer-frame${ready ? " is-ready" : ""}`}
        role="region"
        aria-label={title ? `Trailer player for ${title}` : "Trailer player"}
      >
        {failed ? (
          <div className="trailer-state trailer-state-overlay" role="alert">
            <span className="trailer-state-icon is-error" aria-hidden="true">
              <FontAwesomeIcon icon={faTriangleExclamation} />
            </span>
            <h2>This trailer can't play here</h2>
            <p>
              The video may not allow playback on other sites, or it may have
              been removed. You can still try it on YouTube.
            </p>
            <WatchOnYouTube id={id} variant="gold" />
          </div>
        ) : (
          // No `playing` / `autoPlay`: the player starts paused and people use
          // the normal YouTube controls. (Passing playing={false} would force
          // a pause on every render.)
          <ReactPlayer
            ref={playerRef}
            src={youTubeWatchUrl(id)}
            controls
            width="100%"
            height="100%"
            onReady={() => setReady(true)}
            fallback={<div className="trailer-loading">Loading player…</div>}
          />
        )}
      </div>

      {!failed && (
        <p className="trailer-help">
          Press play to start. Trouble playing? <WatchOnYouTube id={id} />
        </p>
      )}
    </>
  );
};

const Trailer = () => {
  const { ytTrailerId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const id = typeof ytTrailerId === "string" ? ytTrailerId.trim() : "";
  const valid = isYouTubeId(id);
  const title =
    typeof location.state?.title === "string" && location.state.title.trim()
      ? location.state.title.trim()
      : null;

  // Go back if we arrived from inside the app, otherwise go home.
  const canGoBack = location.key !== "default";
  const goBack = () => (canGoBack ? navigate(-1) : navigate("/"));

  return (
    <div className="trailer-page">
      <div className="trailer-inner">
        <div className="trailer-topbar">
          <button type="button" className="trailer-back" onClick={goBack}>
            <FontAwesomeIcon icon={faArrowLeft} aria-hidden="true" />
            {canGoBack ? "Back" : "All movies"}
          </button>
        </div>

        <header className="trailer-head">
          <p className="trailer-eyebrow">Trailer</p>
          <h1 className="trailer-title">{title ?? "Now playing"}</h1>
        </header>

        {!valid ? (
          <div className="trailer-state" role="alert">
            <span className="trailer-state-icon" aria-hidden="true">
              <FontAwesomeIcon icon={faFilm} />
            </span>
            <h2>We can't find this trailer</h2>
            <p>
              The link looks incomplete or broken. Pick a movie from the
              collection to watch its trailer.
            </p>
            <Link to="/" className="trailer-btn trailer-btn-gold">
              Browse movies
            </Link>
          </div>
        ) : (
          <TrailerPlayer key={id} id={id} title={title} />
        )}
      </div>
    </div>
  );
};

export default Trailer;
