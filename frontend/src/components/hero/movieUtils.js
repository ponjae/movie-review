// Shared helpers for presenting movie data (hero, catalog, trailer page).

export const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;

export const isYouTubeId = (value) =>
  typeof value === "string" && YOUTUBE_ID.test(value);

// Pull the video ID out of the common YouTube URL shapes:
// youtube.com/watch?v=ID, youtu.be/ID, youtube.com/embed|shorts|live|v/ID,
// plus youtube-nocookie.com and m./music. subdomains. A bare 11-char ID is
// accepted as well.
export const getYouTubeId = (link) => {
  if (typeof link !== "string") return null;
  const value = link.trim();
  if (!value) return null;
  if (isYouTubeId(value)) return value;

  let url;
  try {
    url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
  } catch {
    return null;
  }

  const host = url.hostname.toLowerCase().replace(/^(www\.|m\.|music\.)/, "");
  const segments = url.pathname.split("/").filter(Boolean);
  let candidate = null;

  if (host === "youtu.be") {
    candidate = segments[0];
  } else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    candidate = ["embed", "shorts", "live", "v"].includes(segments[0])
      ? segments[1]
      : url.searchParams.get("v");
  }

  return isYouTubeId(candidate) ? candidate : null;
};

export const youTubeWatchUrl = (id) =>
  `https://www.youtube.com/watch?v=${encodeURIComponent(id)}`;

export const trailerPath = (id) => `/trailer/${encodeURIComponent(id)}`;
export const reviewsPath = (imdbId) => `/reviews/${encodeURIComponent(imdbId)}`;

// Mongo ObjectId can arrive as a string, {$oid}, or {timestamp, date}.
const normalizeObjectId = (id) => {
  if (id == null) return null;
  if (typeof id === "string" || typeof id === "number") return String(id);
  if (typeof id === "object") {
    if (typeof id.$oid === "string") return id.$oid;
    if (typeof id.timestamp !== "undefined") {
      return `${id.timestamp}-${id.date ?? ""}-${id.counter ?? ""}`;
    }
    try {
      return JSON.stringify(id);
    } catch {
      return null;
    }
  }
  return null;
};

// IMDB ID is the stable key; fall back to the Mongo id, then the index.
export const getMovieKey = (movie, index) =>
  (typeof movie?.imdbId === "string" && movie.imdbId) ||
  normalizeObjectId(movie?.id) ||
  `movie-${index}`;

export const getReleaseYear = (releaseDate) => {
  if (typeof releaseDate !== "string") return null;
  const match = releaseDate.match(/\b(\d{4})\b/);
  return match ? match[1] : null;
};

export const getGenres = (genres) =>
  Array.isArray(genres)
    ? genres.filter((g) => typeof g === "string" && g.trim()).map((g) => g.trim())
    : [];

export const getBackdrop = (backdrops) =>
  Array.isArray(backdrops)
    ? backdrops.find((b) => typeof b === "string" && b.trim()) ?? null
    : null;

// Prepare raw API movies once for every view.
export const toMovieView = (movie, index) => {
  const title =
    typeof movie?.title === "string" && movie.title.trim()
      ? movie.title.trim()
      : "Untitled";
  return {
    key: getMovieKey(movie, index),
    title,
    imdbId: typeof movie?.imdbId === "string" && movie.imdbId ? movie.imdbId : null,
    poster: typeof movie?.poster === "string" && movie.poster ? movie.poster : null,
    backdrop: getBackdrop(movie?.backdrops),
    trailerId: getYouTubeId(movie?.trailerLink),
    year: getReleaseYear(movie?.releaseDate),
    genres: getGenres(movie?.genres),
  };
};
