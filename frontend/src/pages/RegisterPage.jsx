import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { register } from "../api/auth.js";

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setBusy(true);

    try {
      await register({ email, password });
      setMessage("Registratie gelukt. Je kunt nu inloggen.");
      setTimeout(() => navigate("/login"), 800);
    } catch (registerError) {
      setError(registerError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <h2>Registreren</h2>

      <form onSubmit={submit}>
        <div>
          <label htmlFor="register-email">E-mail</label>
          <input
            id="register-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="register-password">Wachtwoord</label>
          <input
            id="register-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </div>

        {error && <p role="alert">{error}</p>}
        {message && <p role="status">{message}</p>}

        <button type="submit" disabled={busy}>
          {busy ? "Registreren…" : "Registreren"}
        </button>
      </form>

      <p>
        Heb je al een account? <Link to="/login">Inloggen</Link>
      </p>
    </section>
  );
}
