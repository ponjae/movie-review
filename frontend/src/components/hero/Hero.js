import Carousel from "react-bootstrap/Carousel";
import { Paper } from "@mui/material";
import "./Hero.css";

const Hero = ({ movies }) => {
  return (
    <Carousel className="hero-carousel">
      {movies &&
        movies.map(({ id, poster, title }) => (
          <Carousel.Item key={id}>
            <Paper className="hero-slide" square elevation={0}>
              <div className="movie-card-container">
                <div className="movie-card">
                  <div className="movie-details">
                    <div className="movie-poster">
                      <img src={poster} alt={title} />
                    </div>
                    <div className="movie-title">
                      <h4>{title}</h4>
                    </div>
                  </div>
                </div>
              </div>
            </Paper>
          </Carousel.Item>
        ))}
    </Carousel>
  );
};

export default Hero;
