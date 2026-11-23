import { useEffect, useState } from "react";
import BlogpostCard from "../components/BlogpostCard.jsx";
import { useAuth } from "../auth/AuthContext.jsx";
import BlogpostForm from "../components/BlogpostForm.jsx";
import {
  createBlogpost,
  deleteBlogpost,
  getBlogposts,
  updateBlogpost,
} from "../api/blogposts.js";

export default function BlogpostsPage() {
  const { canEdit } = useAuth();
  const [blogposts, setBlogposts] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [editing, setEditing] = useState(undefined);
  const [busy, setBusy] = useState(false);

  async function loadBlogposts(signal) {
    const data = await getBlogposts(signal);
    if (signal?.aborted) return;

    setBlogposts(data);
    setStatus(data.length ? "success" : "empty");
  }

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        await loadBlogposts(controller.signal);
      } catch (loadError) {
        if (loadError.name !== "AbortError") {
          setError(loadError.message);
          setStatus("error");
        }
      }
    }

    load();
    return () => controller.abort();
  }, []);

  async function saveBlogpost(blogpost) {
    setBusy(true);
    setError("");
    setMessage("");

    try {
      if (editing) {
        await updateBlogpost(editing.id, blogpost);
      } else {
        await createBlogpost(blogpost);
      }

      setEditing(undefined);
      await loadBlogposts();
      setMessage("Blogpost opgeslagen.");
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setBusy(false);
    }
  }

  async function removeBlogpost(blogpost) {
    if (!window.confirm("Deze blogpost verwijderen?")) return;

    setBusy(true);
    setError("");
    setMessage("");

    try {
      await deleteBlogpost(blogpost.id);
      await loadBlogposts();
      setMessage("Blogpost verwijderd.");
    } catch (removeError) {
      setError(removeError.message);
    } finally {
      setBusy(false);
    }
  }

  if (status === "loading") {
    return <p role="status">Blogposts laden…</p>;
  }

  if (status === "error") {
    return <p role="alert">Blogposts ophalen mislukt: {error}</p>;
  }

  return (
    <section className="blogposts" aria-label="Blogposts">
      <h2>Blogposts</h2>

      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}

      {canEdit && (
        <>
          <button type="button" onClick={() => setEditing(null)} disabled={busy}>
            Nieuwe blogpost
          </button>

          {editing !== undefined && (
            <BlogpostForm
              blogpost={editing}
              onSave={saveBlogpost}
              onCancel={() => setEditing(undefined)}
            />
          )}
        </>
      )}

      {status === "empty" ? (
        <p>Er zijn nog geen blogposts.</p>
      ) : (
        blogposts.map((blogpost) => (
          <div key={blogpost.id}>
            <BlogpostCard blogpost={blogpost} />
            {canEdit && (
              <>
                <button
                  type="button"
                  onClick={() => setEditing(blogpost)}
                  disabled={busy}
                >
                  Wijzigen
                </button>
                <button
                  type="button"
                  onClick={() => removeBlogpost(blogpost)}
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
