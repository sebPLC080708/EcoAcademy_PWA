import "./Header.css";
import { Link, useMatches } from "react-router";
import { useEffect } from "react";
import { useAuth } from "../../hooks/useAuth";
import logo from "../../assets/images/logo_horizontal_blanco.svg";
import logoCurso from "../../assets/images/logo_ind.png";

function Header() {
  const matches = useMatches();
  const activeMatch = matches.findLast((match) => match.handle);

  const isCourseView = activeMatch?.handle?.logo === "course";
  const courseTitle = isCourseView
    ? activeMatch.handle.title(activeMatch.data)
    : null;
  const courseId = isCourseView
    ? activeMatch.handle.cId(activeMatch.data)
    : null;
  const { isAuthenticated, user, logout } = useAuth();
  useEffect(() => {
    document.title = courseTitle
      ? `EcoAcademy || ${courseTitle}`
      : "EcoAcademy";
  }, [courseTitle]);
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
        <nav className="nav">
          {isAuthenticated ? (
            <>
              <Link to="/profile" className="nav-link">
                Hola {user.name}
              </Link>
              <Link to="/dashboard" className="nav-link">
                Dashboard
              </Link>
              <Link to={"/catalog"} className="nav-link">
                Explora nuevos cursos
              </Link>
              {user.role === "admin" && (
                <Link to="/admin" className="nav-link">
                  Panel de administración
                </Link>
              )}
              <button onClick={logout} className="nav-link">
                Salir
              </button>
            </>
          ) : (
            <Link to="/auth/login" className="nav-link">
              Iniciar Sesion
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Header;
