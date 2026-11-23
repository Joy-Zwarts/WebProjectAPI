import { Link } from "react-router";

export default function BlogpostCard({ blogpost }) {
  return (
    <article className="kaart">
      <h2>{blogpost.inhoud}</h2>
      <p>
        Gepubliceerd op:{" "}
        {new Date(blogpost.publicatiedatum).toLocaleDateString()}
      </p>

      <Link to={`/blogposts/${blogpost.id}`}>
        Bekijk blogpost
      </Link>
    </article>
  );
}