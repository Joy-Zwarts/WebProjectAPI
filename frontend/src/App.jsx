import { Link, Route, Routes } from "react-router";
import ProjectsPage from "./pages/ProjectsPage.jsx";
import ProjectPage from "./pages/ProjectPage.jsx";
import BlogpostsPage from "./pages/BlogpostsPage.jsx";
import BlogpostPage from "./pages/BlogpostPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import { useNavigate } from "react-router";
import { useAuth } from "./auth/AuthContext.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";

export default function App() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  return (
    <>
      <header>
        <h1>Mijn portfolio - test</h1>
      </header>

      <nav>
        <Link to="/projects">Projecten</Link>
        {" | "}
        <Link to="/blogposts">Blogposts</Link>
        {" | "}
        
        {user ? (
          <>
            <span>Ingelogd als {user.email}</span>
            {" | "}
            <button type="button" onClick={handleLogout}>
              Uitloggen
            </button>
          </>
        ) : (
          <Link to="/login">Inloggen</Link>
        )}
        {" | "}
        <Link to="/register">Registreren</Link>
      </nav>

      <main className="filmpagina">
        <Routes>
          <Route path="/" element={<ProjectsPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route
            path="/projects/:projectId"
            element={<ProjectPage />}
          />
          <Route path="/blogposts" element={<BlogpostsPage />} />
          <Route
            path="/blogposts/:blogpostId"
            element={<BlogpostPage />}
          />
          <Route path="/login" element={<LoginPage />} />
          <Route path="*" element={<p>Niet gevonden.</p>} />
          <Route path="/register" element={<RegisterPage />} />
        </Routes>
      </main>

      <footer>
        <small>- Joy Zwarts WPFW -</small>
      </footer>
    </>
  );
}