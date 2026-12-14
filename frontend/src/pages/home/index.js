import { useId, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCirclePlay,
  faComments,
  faFilm,
  faMagnifyingGlass,
  faRotateRight,
  faTriangleExclamation,
} from "@fortawesome/free-solid-svg-icons";
import Hero from "../../components/hero";
import Poster from "../../components/hero/Poster";
import {
  reviewsPath,
  toMovieView,
  trailerPath,
} from "../../components/hero/movieUtils";
import "./index.css";

const SKELETON_CARDS = 10;

const SORTS = {
  featured: { label: "Featured", compare: null },
  title: {
    label: "Title (A–Z)",
    compare: (a, b) => a.title.localeCompare(b.title),
  },
  newest: {
    label: "Newest first",
    compare: (a, b) => (b.year ?? "0").localeCompare(a.year ?? "0"),
  },
};

/* ---------------------------------------------------------------- states */

const LoadingState = () => (
  <div className="home-loading" aria-busy="true">
    <p className="visually-hidden" role="status">
      Loading movies…
    </p>
    <div className="skeleton-hero" aria-hidden="true">
      <div className="skeleton skeleton-poster" />
      <div className="skeleton-lines">
        <div className="skeleton skeleton-line short" />
        <div className="skeleton skeleton-line title" />
        <div className="skeleton skeleton-line" />
        <div className="skeleton-actions">
          <div className="skeleton skeleton-pill" />
          <div className="skeleton skeleton-pill" />
        </div>
      </div>
    </div>
    <div className="catalog-shell" aria-hidden="true">
      <div className="skeleton skeleton-line heading" />
      <ul className="catalog-grid">
        {Array.from({ length: SKELETON_CARDS }, (_, i) => (
          <li key={i} className="movie-tile is-skeleton">
            <div className="skeleton skeleton-tile-poster" />
            <div className="movie-tile-body">
              <div className="skeleton skeleton-line" />
              <div className="skeleton skeleton-line short" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  </div>
);

const StatePanel = ({ icon, title, children, action, tone = "neutral", role }) => (
  <div className={`state-panel state-panel-${tone}`} role={role}>
    <span className="state-panel-icon" aria-hidden="true">
      <FontAwesomeIcon icon={icon} />
    </span>
    <h2 className="state-panel-title">{title}</h2>
    {children && <p className="state-panel-text">{children}</p>}
    {action}
  </div>
);

/* --------------------------------------------------------------- catalog */

const MovieTile = ({ movie }) => {
  const { title, poster, year, genres, trailerId, imdbId } = movie;
  const meta = [year, genres.slice(0, 2).join(", ")].filter(Boolean).join(" · ");

  return (
    <li className="movie-tile">
      <article aria-label={title}>
        <Poster src={poster} title={title} className="movie-tile-poster" decorative />
        <div className="movie-tile-body">
          <h3 className="movie-tile-title">{title}</h3>
          {meta && <p className="movie-tile-meta">{meta}</p>}
          <div className="movie-tile-actions">
            {trailerId ? (
              <Link
                to={trailerPath(trailerId)}
                state={{ title }}
                className="tile-action tile-action-primary"
                aria-label={`Watch trailer for ${title}`}
              >
                <FontAwesomeIcon icon={faCirclePlay} aria-hidden="true" />
                Trailer
              </Link>
            ) : (
              <span className="tile-action tile-action-muted">No trailer</span>
            )}
            {imdbId && (
              <Link
                to={reviewsPath(imdbId)}
                className="tile-action"
                aria-label={`Reviews for ${title}`}
              >
                <FontAwesomeIcon icon={faComments} aria-hidden="true" />
                Reviews
              </Link>
            )}
          </div>
        </div>
      </article>
    </li>
  );
};

const Catalog = ({ movies }) => {
  const [query, setQuery] = useState("");
  const [genre, setGenre] = useState("");
  const [sort, setSort] = useState("featured");
  const searchId = useId();
  const genreId = useId();
  const sortId = useId();
  const headingId = useId();

  const genres = useMemo(() => {
    const all = new Set();
    movies.forEach((m) => m.genres.forEach((g) => all.add(g)));
    return [...all].sort((a, b) => a.localeCompare(b));
  }, [movies]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = movies.filter(
      (m) =>
        (!q || m.title.toLowerCase().includes(q)) &&
        (!genre || m.genres.includes(genre)),
    );
    const { compare } = SORTS[sort];
    return compare ? [...filtered].sort(compare) : filtered;
  }, [movies, query, genre, sort]);

  const filtering = query.trim() !== "" || genre !== "";
  const clearFilters = () => {
    setQuery("");
    setGenre("");
  };

  return (
    <section className="catalog" aria-labelledby={headingId}>
      <div className="catalog-head">
        <div>
          <p className="catalog-eyebrow">The collection</p>
          <h2 id={headingId} className="catalog-title">
            Browse all movies
          </h2>
        </div>

        <form
          className="catalog-controls"
          role="search"
          aria-label="Filter movies"
          onSubmit={(e) => e.preventDefault()}
        >
          <div className="catalog-field catalog-field-search">
            <label htmlFor={searchId}>Search by title</label>
            <div className="catalog-search">
              <FontAwesomeIcon icon={faMagnifyingGlass} aria-hidden="true" />
              <input
                id={searchId}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g. Black Panther"
                autoComplete="off"
                spellCheck="false"
              />
            </div>
          </div>
          {genres.length > 0 && (
            <div className="catalog-field">
              <label htmlFor={genreId}>Genre</label>
              <select
                id={genreId}
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
              >
                <option value="">All genres</option>
                {genres.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="catalog-field">
            <label htmlFor={sortId}>Sort</label>
            <select id={sortId} value={sort} onChange={(e) => setSort(e.target.value)}>
              {Object.entries(SORTS).map(([value, { label }]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </form>
      </div>

      <p className="catalog-count" role="status" aria-live="polite">
        {filtering
          ? `${results.length} of ${movies.length} movies`
          : `${movies.length} ${movies.length === 1 ? "movie" : "movies"}`}
      </p>

      {results.length > 0 ? (
        <ul className="catalog-grid">
          {results.map((movie) => (
            <MovieTile key={movie.key} movie={movie} />
          ))}
        </ul>
      ) : (
        <StatePanel
          icon={faMagnifyingGlass}
          title="No matches"
          action={
            <button type="button" className="gold-btn gold-btn-ghost" onClick={clearFilters}>
              Clear filters
            </button>
          }
        >
          {query.trim()
            ? `Nothing matches “${query.trim()}”${genre ? ` in ${genre}` : ""}. Try another title or genre.`
            : `There are no ${genre} movies yet. Try another genre.`}
        </StatePanel>
      )}
    </section>
  );
};

/* ------------------------------------------------------------------ page */

const Home = ({ movies, status = "loading", onRetry }) => {
  const views = useMemo(
    () => (Array.isArray(movies) ? movies.map(toMovieView) : []),
    [movies],
  );

  let content;
  if (status === "error") {
    content = (
      <div className="home-container">
        <StatePanel
          icon={faTriangleExclamation}
          title="We couldn't load the movies"
          tone="error"
          role="alert"
          action={
            typeof onRetry === "function" && (
              <button type="button" className="gold-btn" onClick={onRetry}>
                <FontAwesomeIcon icon={faRotateRight} aria-hidden="true" />
                Try again
              </button>
            )
          }
        >
          Check your connection, then try again. If the problem continues the
          server may be down for a moment.
        </StatePanel>
      </div>
    );
  } else if (status === "loading") {
    content = <LoadingState />;
  } else if (views.length === 0) {
    content = (
      <div className="home-container">
        <StatePanel icon={faFilm} title="No movies yet">
          The collection is empty right now. Check back soon for new trailers
          and reviews.
        </StatePanel>
      </div>
    );
  } else {
    content = (
      <>
        <Hero movies={movies} />
        <div className="home-container">
          <Catalog movies={views} />
        </div>
      </>
    );
  }

  return (
    <div className="home-page">
      <h1 className="visually-hidden">Gold — movie trailers and reviews</h1>
      {content}
    </div>
  );
};

export default Home;
