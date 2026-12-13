import { useEffect, useState } from "react";
import ProjectCard from "../components/ProjectCard.jsx";
import { useAuth } from "../auth/AuthContext.jsx";
import ProjectForm from "../components/ProjectForm.jsx";
import {
  createProject,
  deleteProject,
  getProjects,
  updateProject,
} from "../api/projects.js";

export default function ProjectsPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [editing, setEditing] = useState(undefined);
  const [busy, setBusy] = useState(false);

  async function loadProjects(signal) {
    const data = await getProjects(signal);
    if (signal?.aborted) return;

    setProjects(data);
    setStatus(data.length ? "success" : "empty");
  }

  useEffect(() => {
  const controller = new AbortController();
  let cancelled = false;

  async function load() {
    try {
      const data = await getProjects(controller.signal);

      if (cancelled || controller.signal.aborted) {
        return;
      }

      setProjects(data);
      setStatus(data.length ? "success" : "empty");
    } catch (loadError) {
      if (
        !cancelled &&
        !controller.signal.aborted &&
        loadError.name !== "AbortError"
      ) {
        setError(loadError.message);
        setStatus("error");
      }
    }
  }

  load();

  return () => {
    cancelled = true;
    controller.abort();
  };
}, []);

  async function saveProject(project) {
    setBusy(true);
    setError("");
    setMessage("");

    try {
      if (editing) {
        await updateProject(editing.id, project);
      } else {
        await createProject(project);
      }

      setEditing(undefined);
      await loadProjects();
      setMessage("Project opgeslagen.");
    } catch (saveError) {
      setError(saveError.message);
      throw saveError;
    } finally {
      setBusy(false);
    }
  }

  async function removeProject(project) {
    if (!window.confirm(`Project '${project.titel}' verwijderen?`)) {
      return;
    }

    setBusy(true);
    setError("");
    setMessage("");

    try {
      await deleteProject(project.id);
      await loadProjects();
      setMessage("Project verwijderd.");
    } catch (removeError) {
      setError(removeError.message);
    } finally {
      setBusy(false);
    }
  }

  if (status === "loading") {
    return <p role="status">Projecten laden…</p>;
  }

  if (status === "error") {
    return <p role="alert">Projecten ophalen mislukt: {error}</p>;
  }

  return (
    <section className="projects" aria-label="Projecten">
      <h2>Projecten</h2>

      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}

      {user && (
        <>
          <button type="button" onClick={() => setEditing(null)} disabled={busy}>
            Nieuw project
          </button>

          {editing !== undefined && (
            <ProjectForm
              project={editing}
              onSave={saveProject}
              onCancel={() => setEditing(undefined)}
            />
          )}
        </>
      )}

      {status === "empty" ? (
        <p>Er zijn nog geen projecten.</p>
      ) : (
        projects.map((project) => (
          <div key={project.id}>
            <ProjectCard project={project} />
            {user && (
              <>
                <button
                  type="button"
                  onClick={() => setEditing(project)}
                  disabled={busy}
                >
                  Wijzigen
                </button>
                <button
                  type="button"
                  onClick={() => removeProject(project)}
                  disabled={busy}
                >
                  Verwijderen
                </button>
              </>
            )}
          </div>
        ))
      )}
    </section>
  );
}
