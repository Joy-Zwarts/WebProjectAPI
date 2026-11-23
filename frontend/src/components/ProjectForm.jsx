import { useState } from "react";

export default function ProjectForm({ project, onSave, onCancel }) {
  const [titel, setTitel] = useState(project?.titel ?? "");
  const [mediaUrl, setMediaUrl] = useState(project?.mediaUrl ?? "");
  const [mediaType, setMediaType] = useState(project?.mediaType ?? "");
  const [thumbnailUrl, setThumbnailUrl] = useState(
    project?.thumbnailUrl ?? ""
  );
  const [cssClass, setCssClass] = useState(project?.cssClass ?? "");
  const [altText, setAltText] = useState(project?.altText ?? "");
  const [beschrijving, setBeschrijving] = useState(
    project?.beschrijving ?? ""
  );
  const [tags, setTags] = useState(project?.tags ?? "");
  const [datum, setDatum] = useState(project?.datum ?? "");
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setError("");

    if (titel.trim().length < 2) {
      setError("Titel moet minimaal 2 tekens hebben.");
      return;
    }

    if (!Number.isInteger(Number(datum))) {
      setError("Vul een geldig jaartal in.");
      return;
    }

    try {
      await onSave({
        titel: titel.trim(),
        mediaUrl: mediaUrl.trim() || null,
        mediaType: mediaType.trim() || null,
        thumbnailUrl: thumbnailUrl.trim() || null,
        cssClass: cssClass.trim() || null,
        altText: altText.trim() || null,
        beschrijving: beschrijving.trim(),
        tags: tags.trim() || null,
        datum: Number(datum),
      });
    } catch (submitError) {
      setError(submitError.message);
    }
  }

  return (
    <form onSubmit={submit}>
      <h2>{project ? "Project wijzigen" : "Nieuw project"}</h2>

      <label htmlFor="titel">Titel</label>
      <input
        id="titel"
        value={titel}
        onChange={(event) => setTitel(event.target.value)}
        required
      />

      <label htmlFor="mediaUrl">Media-URL</label>
      <input
        id="mediaUrl"
        value={mediaUrl}
        onChange={(event) => setMediaUrl(event.target.value)}
      />

      <label htmlFor="mediaType">Mediatype</label>
      <input
        id="mediaType"
        value={mediaType}
        onChange={(event) => setMediaType(event.target.value)}
        placeholder="img of video"
      />

      <label htmlFor="thumbnailUrl">Thumbnail-URL</label>
      <input
        id="thumbnailUrl"
        value={thumbnailUrl}
        onChange={(event) => setThumbnailUrl(event.target.value)}
      />

      <label htmlFor="cssClass">CSS-class</label>
      <input
        id="cssClass"
        value={cssClass}
        onChange={(event) => setCssClass(event.target.value)}
      />

      <label htmlFor="altText">Alt-tekst</label>
      <input
        id="altText"
        value={altText}
        onChange={(event) => setAltText(event.target.value)}
      />

      <label htmlFor="beschrijving">Beschrijving</label>
      <textarea
        id="beschrijving"
        value={beschrijving}
        onChange={(event) => setBeschrijving(event.target.value)}
      />

      <label htmlFor="tags">Tags</label>
      <input
        id="tags"
        value={tags}
        onChange={(event) => setTags(event.target.value)}
      />

      <label htmlFor="datum">Datum</label>
      <input
        id="datum"
        type="number"
        value={datum}
        onChange={(event) => setDatum(event.target.value)}
        required
      />

      {error && <p role="alert">{error}</p>}

      <button type="submit">Opslaan</button>

      <button type="button" onClick={onCancel}>
        Annuleren
      </button>
    </form>
  );
}