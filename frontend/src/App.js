import { useCallback, useEffect, useRef, useState } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import Header from "./components/header";
import Layout from "./components/Layout";
import Home from "./pages/home";
import AuthPage from "./pages/auth";
import Trailer from "./pages/trailer";
import Reviews from "./pages/reviews";
import NotFound from "./pages/notFound";
import {
  getCurrentUser,
  login as loginUser,
  logout as logoutUser,
  register as registerUser,
} from "./api/auth";
import { getMovies } from "./api/client";

const App = () => {
  const location = useLocation();
  const [movies, setMovies] = useState([]);
  const [movieStatus, setMovieStatus] = useState("loading");
  const [user, setUser] = useState(null);
  const movieRequest = useRef(0);
  const sessionRequest = useRef(0);

  const loadMovies = useCallback(async (signal) => {
    const requestId = ++movieRequest.current;
    setMovieStatus("loading");

    try {
      const nextMovies = await getMovies(signal);
      if (requestId === movieRequest.current) {
        setMovies(nextMovies);
        setMovieStatus("ready");
      }
    } catch (error) {
      if (error?.code !== "ERR_CANCELED" && requestId === movieRequest.current) {
        setMovies([]);
        setMovieStatus("error");
      }
    }
  }, []);

  useEffect(() => {
    if (location.pathname !== "/") {
      return undefined;
    }

    const controller = new AbortController();
    loadMovies(controller.signal);
    return () => controller.abort();
  }, [loadMovies, location.pathname]);

  useEffect(() => {
    const requestId = ++sessionRequest.current;

    getCurrentUser()
      .then((currentUser) => {
        if (requestId === sessionRequest.current) {
          setUser(currentUser);
        }
      })
      .catch(() => {
        // Session restoration is optional; public pages remain available.
      });

    return () => {
      sessionRequest.current += 1;
    };
  }, []);

  const handleLogin = useCallback(async (credentials) => {
    const requestId = ++sessionRequest.current;
    const currentUser = await loginUser(credentials);
    if (requestId === sessionRequest.current) {
      setUser(currentUser);
    }
    return currentUser;
  }, []);

  const handleRegister = useCallback((credentials) => {
    return registerUser(credentials);
  }, []);

  const handleAuthenticationRequired = useCallback((requestUser) => {
    setUser((currentUser) =>
      currentUser === requestUser ? null : currentUser,
    );
  }, []);

  const handleLogout = useCallback(async () => {
    const requestId = ++sessionRequest.current;
    await logoutUser();
    if (requestId === sessionRequest.current) {
      setUser(null);
    }
  }, []);

  const retryMovies = useCallback(() => loadMovies(), [loadMovies]);

  return (
    <>
      <Header user={user} onLogout={handleLogout} />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route
            index
            element={
              <Home
                movies={movies}
                status={movieStatus}
                onRetry={retryMovies}
              />
            }
          />
          <Route path="trailer/:ytTrailerId" element={<Trailer />} />
          <Route
            path="reviews/:movieId"
            element={
              <Reviews
                user={user}
                onAuthenticationRequired={handleAuthenticationRequired}
              />
            }
          />
          <Route
            path="login"
            element={
              <AuthPage
                key="login"
                mode="login"
                user={user}
                onLogin={handleLogin}
                onRegister={handleRegister}
              />
            }
          />
          <Route
            path="register"
            element={
              <AuthPage
                key="register"
                mode="register"
                user={user}
                onLogin={handleLogin}
                onRegister={handleRegister}
              />
            }
          />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
};

export default App;
