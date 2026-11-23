import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { getBlogpost } from "../api/blogposts.js";

export default function BlogpostPage() {
  const { blogpostId } = useParams();
  const [blogpost, setBlogpost] = useState(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const controller = new AbortController();

    async function loadBlogpost() {
      setStatus("loading");

      try {
        const data = await getBlogpost(
          blogpostId,
          controller.signal
        );

        if (controller.signal.aborted) return;

        setBlogpost(data);
        setStatus("success");
      } catch (error) {
        if (controller.signal.aborted) return;

        setStatus(error.status === 404 ? "notfound" : "error");
      }
    }

    loadBlogpost();

    return () => controller.abort();
  }, [blogpostId]);

  if (status === "loading") {
    return <p role="status">Blogpost laden…</p>;
  }

  if (status === "error") {
    return <p role="alert">Blogpost ophalen mislukt.</p>;
  }

  if (status === "notfound") {
    return <p>Blogpost niet gevonden.</p>;
  }

  return (
    <article>
      <h2>
        {new Date(blogpost.publicatiedatum).toLocaleDateString()}
      </h2>

      <p>{blogpost.inhoud}</p>

      <Link to="/blogposts">Terug naar blogposts</Link>
    </article>
  );
}