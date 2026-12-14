import api from "./axiosConfig";

export const getSafeApiErrorMessage = (error, fallback = "Something went wrong.") => {
  const data = error?.response?.data;
  const message = [data?.detail, data?.message].find(
    (value) => typeof value === "string" && value.trim(),
  );

  return message ? message.trim().slice(0, 500) : fallback;
};

export const postWithCsrf = async (url, data, config = {}) => {
  const csrfResponse = await api.get("/auth/csrf");
  const token = csrfResponse?.data?.token;
  const headerName = csrfResponse?.data?.headerName;

  if (typeof token !== "string" || typeof headerName !== "string") {
    throw new Error("The server did not provide a valid security token.");
  }

  return api.post(url, data, {
    ...config,
    headers: {
      ...(config.headers || {}),
      [headerName]: token,
    },
  });
};

export const getMovies = async (signal) => {
  const response = await api.get("/movies", { signal });
  return Array.isArray(response.data) ? response.data : [];
};

export const getMovie = async (imdbId, signal) => {
  const response = await api.get(`/movies/${encodeURIComponent(imdbId)}`, {
    signal,
  });
  return response.data ?? null;
};

export const createReview = async ({ imdbId, reviewBody }) => {
  const response = await postWithCsrf("/reviews", { imdbId, reviewBody });
  return response.data;
};
