import { Link } from "react-router";

export default function ProjectCard({ project }) {
  return (
    <article className="kaart">
      <h2>{project.titel}</h2>
      <p>{project.beschrijving}</p>
      <p>Tags: {project.tags}</p>
      <p>Datum: {project.datum}</p>

      <Link to={`/projects/${project.id}`}>
        Bekijk project
      </Link>
    </article>
  );
}