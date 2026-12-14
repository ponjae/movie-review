import Hero from "../../components/hero";

const Home = ({ movies }) => {
  return (
    <div>
      <Hero movies={movies} />
    </div>
  );
};

export default Home;
