import { useEffect, useState } from "react";
import MovieCard from "../components/MovieCard.jsx";

export default function MoviesPage() {
  const [movies, setMovies] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch("/movies.json", {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Ophalen mislukt");
        }

        const data = await response.json();

        if (controller.signal.aborted) return;

        setMovies(data);
        setStatus(data.length ? "success" : "empty");
      } catch {
        if (!controller.signal.aborted) {
          setStatus("error");
        }
      }
    }

    load();

    return () => controller.abort();
  }, []);

  if (status === "loading") {
    return <p role="status">Films laden…</p>;
  }

  if (status === "error") {
    return <p role="alert">Ophalen mislukt.</p>;
  }

  if (status === "empty") {
    return <p>Er zijn nog geen films.</p>;
  }

  return (
    <section className="movies" aria-label="Films">
      <h2>Films</h2>

      {movies.map((movie) => (
        <MovieCard key={movie.id} movie={movie} />
      ))}
    </section>
  );
}