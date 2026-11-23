import { useState } from "react";

function dateForInput(value) {
  return value ? String(value).slice(0, 10) : "";
}

export default function BlogpostForm({ blogpost, onSave, onCancel }) {
  const [publicatiedatum, setPublicatiedatum] = useState(
    dateForInput(blogpost?.publicatiedatum)
  );
  const [inhoud, setInhoud] = useState(blogpost?.inhoud ?? "");
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setError("");

    if (!publicatiedatum) {
      setError("Vul een publicatiedatum in.");
      return;
    }

    if (!inhoud.trim()) {
      setError("Inhoud mag niet leeg zijn.");
      return;
    }

    try {
      await onSave({
        publicatiedatum: new Date(`${publicatiedatum}T00:00:00`).toISOString(),
        inhoud: inhoud.trim(),
      });
    } catch (submitError) {
      setError(submitError.message);
    }
  }

  return (
    <form onSubmit={submit}>
      <h2>{blogpost ? "Blogpost wijzigen" : "Nieuwe blogpost"}</h2>

      <label>
        Publicatiedatum
        <input
          type="date"
          value={publicatiedatum}
          onChange={(event) => setPublicatiedatum(event.target.value)}
          required
        />
      </label>

      <label>
        Inhoud
        <textarea
          value={inhoud}
          onChange={(event) => setInhoud(event.target.value)}
          rows="8"
          required
        />
      </label>

      {error && <p role="alert">{error}</p>}

      <button type="submit">Opslaan</button>
      <button type="button" onClick={onCancel}>
        Annuleren
      </button>
    </form>
  );
}
