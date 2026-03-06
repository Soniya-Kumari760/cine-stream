import { useState, useEffect, useCallback } from "react";
import SearchBar from "../components/SearchBar";

export default function Home() {
  const API_KEY = import.meta.env.VITE_TMDB_KEY;

  const [movies, setMovies] = useState([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  // debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
      setMovies([]);
    }, 500);

    return () => clearTimeout(timer);
  }, [search]);

  const fetchMovies = useCallback(async () => {
    if (loading) return;

    setLoading(true);

    const url = debouncedSearch
      ? `https://api.themoviedb.org/3/search/movie?api_key=${API_KEY}&query=${debouncedSearch}&page=${page}`
      : `https://api.themoviedb.org/3/movie/popular?api_key=${API_KEY}&page=${page}`;

    try {
      const res = await fetch(url);
      const data = await res.json();

      setMovies((prev) =>
        page === 1 ? data.results : [...prev, ...data.results]
      );
    } catch (error) {
      console.error("Error fetching movies:", error);
    }

    setLoading(false);
  }, [page, debouncedSearch]);

  useEffect(() => {
    fetchMovies();
  }, [fetchMovies]);

  return (
    <div className="container">
      <h1>Movie Explorer</h1>

      <SearchBar search={search} setSearch={setSearch} />

      <div className="movie-grid">
        {movies.map((movie) => (
          <div key={movie.id} className="movie-card">
            <img
              src={
                movie.poster_path
                  ? `https://image.tmdb.org/t/p/w300${movie.poster_path}`
                  : "https://via.placeholder.com/300x450"
              }
              alt={movie.title}
            />

            <h3>{movie.title}</h3>
            <p>⭐ {movie.vote_average}</p>
          </div>
        ))}
      </div>

      {loading && <p>Loading...</p>}

      <button
        className="load-more"
        onClick={() => setPage((prev) => prev + 1)}
      >
        Load More
      </button>
    </div>
  );
}