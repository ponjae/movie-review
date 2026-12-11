import { useEffect, useState } from "react";
import api from "./api/axiosConfig";
import Layout from "./components/Layout";
import { Routes, Route } from "react-router-dom";
import Home from "./components/home/Home";
import Header from "./components/header/Header";

const App = () => {
  const [movies, setMovies] = useState(null);

  const getMovies = async () => {
    const response = await api.get("/movies");
    setMovies(response.data);
  };

  useEffect(() => {
    getMovies();
  }, []);

  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home movies={movies} />} />
        </Route>
      </Routes>
    </>
  );
};

export default App;
