import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { getProject } from "../api/projects.js";

export default function ProjectPage() {
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const controller = new AbortController();

    async function loadProject() {
      setStatus("loading");

      try {
        const data = await getProject(projectId, controller.signal);

        if (controller.signal.aborted) return;

        setProject(data);
        setStatus("success");
      } catch (error) {
        if (controller.signal.aborted) return;
        setStatus(error.status === 404 ? "notfound" : "error");
      }
    }

    loadProject();

    return () => controller.abort();
  }, [projectId]);

  if (status === "loading") {
    return <p role="status">Project laden…</p>;
  }

  if (status === "error") {
    return <p role="alert">Project ophalen mislukt.</p>;
  }

  if (status === "notfound") {
    return <p>Project niet gevonden.</p>;
  }

  return (
    <article>
      <h2>{project.titel}</h2>
      <p>{project.beschrijving}</p>
      <p>Tags: {project.tags}</p>
      <p>Datum: {project.datum}</p>
      <Link to="/projects">Terug naar projecten</Link>
    </article>
  );
}
