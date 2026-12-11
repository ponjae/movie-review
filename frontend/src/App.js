import { useEffect, useState } from "react";
import api from "./api/axiosConfig";
import "./App.css";

function App() {
  const [movies, setMovies] = useState(null);

  const getMovies = async () => {
    const response = await api.get("/movies");
    setMovies(response.data);
  };

  useEffect(() => {
    getMovies();
  }, []);

  return (
    <div className="App">
      {movies && <pre>{JSON.stringify(movies, null, 2)}</pre>}
    </div>
  );
}

export default App;
