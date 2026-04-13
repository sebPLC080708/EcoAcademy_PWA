import "./Header.css";
import { Link, useMatches } from "react-router";
import { useEffect, useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import logo from "../../assets/images/logo_horizontal_blanco.svg";
import logoCurso from "../../assets/images/logo_ind.png";

function Header() {
  const matches = useMatches();
  const activeMatch = matches.findLast((match) => match.handle);

  const isCourseView = activeMatch?.handle?.logo === "course";
  const courseTitle = isCourseView
    ? activeMatch.handle.title(activeMatch.loaderData)
    : null;
  const courseId = isCourseView
    ? activeMatch.handle.cId(activeMatch.loaderData)
    : null;

  const { isAuthenticated, user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    document.title = courseTitle
      ? `EcoAcademy || ${courseTitle}`
      : "EcoAcademy";
  }, [courseTitle]);

  // Close menu when route changes
  useEffect(() => {
    setMenuOpen(false);
  }, [matches]);

  // Close menu on Escape key
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <header className="header">
      <div className="container">
        <div className="logo-area">
          <Link to="/" className="logo">
            <img
              src={isCourseView ? logoCurso : logo}
              alt="EcoAcademy"
              className="logo-img"
            />
          </Link>
          {courseTitle && (
            <Link
              to={`/courses/${courseId}/presentation`}
              className="course-title"
            >
              {courseTitle}
            </Link>
          )}
        </div>

        {/* Desktop nav */}
        <nav className="nav">
          {isAuthenticated ? (
            <>
              <Link to="/profile" className="nav-link">
                Hola {user.name}
              </Link>
              <Link to="/dashboard" className="nav-link">
                Dashboard
              </Link>
              <Link to="/catalog" className="nav-link">
                Catálogo
              </Link>
              {user.role === "admin" && (
                <Link to="/admin" className="nav-link">
                  Panel admin
                </Link>
              )}
              {user.role === "teacher" && (
                <Link to="/teacher" className="nav-link">
                  Mis grupos
                </Link>
              )}
              <button onClick={logout} className="nav-link">
                Salir
              </button>
            </>
          ) : (
            <Link to="/auth/login" className="nav-link">
              Iniciar Sesión
            </Link>
          )}
        </nav>

        {/* Hamburger button — visible on mobile only */}
        <button
          className={`hamburger${menuOpen ? " hamburger--open" : ""}`}
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Abrir menú"
        >
          <span className="hamburger-line" />
          <span className="hamburger-line" />
          <span className="hamburger-line" />
        </button>
      </div>

      {/* Mobile drawer */}
      {menuOpen && (
        <>
          <div
            className="nav-overlay"
            onClick={() => setMenuOpen(false)}
          />
          <nav className="nav-mobile">
            {isAuthenticated ? (
              <>
                <Link to="/profile" className="nav-mobile-link">
                  Hola {user.name}
                </Link>
                <Link to="/dashboard" className="nav-mobile-link">
                  Dashboard
                </Link>
                <Link to="/catalog" className="nav-mobile-link">
                  Catálogo
                </Link>
                {user.role === "admin" && (
                  <Link to="/admin" className="nav-mobile-link">
                    Panel de administración
                  </Link>
                )}
                {user.role === "teacher" && (
                  <Link to="/teacher" className="nav-mobile-link">
                    Mis grupos
                  </Link>
                )}
                <button
                  onClick={() => { logout(); setMenuOpen(false); }}
                  className="nav-mobile-link nav-mobile-logout"
                >
                  Salir
                </button>
              </>
            ) : (
              <Link to="/auth/login" className="nav-mobile-link">
                Iniciar Sesión
              </Link>
            )}
          </nav>
        </>
      )}
    </header>
  );
}

export default Header;
