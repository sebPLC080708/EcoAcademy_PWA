import "./Header.css";
import { Link, useMatches } from "react-router";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import { PointsCounter } from "../PointsCounter/PointsCounter";
import { StreakBadge } from "../StreakBadge/StreakBadge";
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

  const {
    isAuthenticated,
    user,
    logout,
    pendingInvitationCount,
    totalPoints,
    currentStreak,
  } = useAuth();
  const pendingCount = pendingInvitationCount;
  const [menuOpen, setMenuOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const roleMenuRef = useRef(null);

  useEffect(() => {
    document.title = courseTitle
      ? `EcoAcademy || ${courseTitle}`
      : "EcoAcademy";
  }, [courseTitle]);

  useEffect(() => {
    setMenuOpen(false);
    setRoleMenuOpen(false);
  }, [matches]);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setRoleMenuOpen(false);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (!roleMenuOpen) return;
    function handleClickOutside(e) {
      if (roleMenuRef.current && !roleMenuRef.current.contains(e.target)) {
        setRoleMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [roleMenuOpen]);

  const isPrivileged = user?.role === "admin" || user?.role === "teacher";
  const isStudent = user?.role === "student";
  const showDiagnosticCta = isStudent && user?.hasTakenDiagnostic === false;
  const panelLabel =
    user?.role === "admin"
      ? "Panel de administrador"
      : user?.role === "teacher"
        ? "Mis grupos"
        : "Menu de acciones";
  const panelPath = user?.role === "admin" ? "/admin" : "/teacher";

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
              {isStudent && (
                <>
                  <PointsCounter points={totalPoints} variant="compact" />
                  <StreakBadge streak={currentStreak} variant="compact" />
                </>
              )}
              <Link to="/dashboard" className="nav-link nav-link--with-badge">
                Dashboard
                {pendingCount > 0 && (
                  <span className="nav-badge">{pendingCount}</span>
                )}
              </Link>
              <Link to="/catalog" className="nav-link">
                Catálogo
              </Link>
              {showDiagnosticCta && (
                <Link to="/diagnostic" className="nav-link nav-link--cta">
                  Diagnóstico
                </Link>
              )}
              {isPrivileged ? (
                <div className="nav-role-wrapper" ref={roleMenuRef}>
                  <button
                    className="nav-link nav-role-btn"
                    onClick={() => setRoleMenuOpen((prev) => !prev)}
                    aria-expanded={roleMenuOpen}
                  >
                    {panelLabel}
                    <span
                      className={`nav-role-arrow${roleMenuOpen ? " nav-role-arrow--open" : ""}`}
                    >
                      ▾
                    </span>
                  </button>
                  {roleMenuOpen && (
                    <div className="nav-role-dropdown">
                      <Link
                        to={panelPath}
                        className="nav-role-item"
                        onClick={() => setRoleMenuOpen(false)}
                      >
                        {panelLabel}
                      </Link>
                      <div className="nav-role-divider" />
                      <Link
                        to="/lessons/new"
                        className="nav-role-item"
                        onClick={() => setRoleMenuOpen(false)}
                      >
                        Nueva lección
                      </Link>
                      <Link
                        to="/courses/new"
                        className="nav-role-item"
                        onClick={() => setRoleMenuOpen(false)}
                      >
                        Nuevo curso
                      </Link>
                      <Link
                        to="/my-content"
                        className="nav-role-item"
                        onClick={() => setRoleMenuOpen(false)}
                      >
                        Mis contenidos
                      </Link>
                    </div>
                  )}
                </div>
              ) : (
                <div className="nav-role-wrapper" ref={roleMenuRef}>
                  <button
                    className="nav-link nav-role-btn"
                    onClick={() => setRoleMenuOpen((prev) => !prev)}
                    aria-expanded={roleMenuOpen}
                  >
                    Mi Grupo
                    <span
                      className={`nav-role-arrow${roleMenuOpen ? " nav-role-arrow--open" : ""}`}
                    >
                      ▾
                    </span>
                  </button>
                  {roleMenuOpen && (
                    <div className="nav-role-dropdown">
                      <Link
                        to="/groups/me"
                        className="nav-role-item"
                        onClick={() => setRoleMenuOpen(false)}
                      >
                        Mi Grupo
                      </Link>
                      <div className="nav-role-divider" />
                      <Link
                        to="/me/achievements"
                        className="nav-role-item"
                        onClick={() => setRoleMenuOpen(false)}
                      >
                        Mis logros
                      </Link>
                    </div>
                  )}
                </div>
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

      {menuOpen && (
        <>
          <div className="nav-overlay" onClick={() => setMenuOpen(false)} />
          <nav className="nav-mobile">
            {isAuthenticated ? (
              <>
                <Link
                  to="/profile"
                  className="nav-mobile-link nav-mobile-link--name"
                >
                  Hola {user.name}
                  {isStudent && (
                    <>
                      <PointsCounter points={totalPoints} variant="compact" />
                      <StreakBadge streak={currentStreak} variant="compact" />
                    </>
                  )}
                </Link>
                <Link
                  to="/dashboard"
                  className="nav-mobile-link nav-link--with-badge"
                >
                  Dashboard
                  {pendingCount > 0 && (
                    <span className="nav-badge">{pendingCount}</span>
                  )}
                </Link>
                <Link to="/catalog" className="nav-mobile-link">
                  Catálogo
                </Link>
                {showDiagnosticCta && (
                  <Link
                    to="/diagnostic"
                    className="nav-mobile-link nav-mobile-link--cta"
                  >
                    Diagnóstico
                  </Link>
                )}
                {isPrivileged ? (
                  <>
                    <div className="nav-mobile-section">{panelLabel}</div>
                    <Link
                      to={panelPath}
                      className="nav-mobile-link nav-mobile-link--sub"
                    >
                      {panelLabel}
                    </Link>
                    <Link
                      to="/lessons/new"
                      className="nav-mobile-link nav-mobile-link--sub"
                    >
                      Nueva lección
                    </Link>
                    <Link
                      to="/courses/new"
                      className="nav-mobile-link nav-mobile-link--sub"
                    >
                      Nuevo curso
                    </Link>
                  </>
                ) : (
                  <Link
                    to="/groups/me"
                    className="nav-mobile-link"
                    onClick={() => setMenuOpen(false)}
                  >
                    Mi Grupo
                  </Link>
                )}
                <button
                  onClick={() => {
                    logout();
                    setMenuOpen(false);
                  }}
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
