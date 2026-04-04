import "./Header.css";
import { Link } from "react-router";
import { useAuth } from "../../hooks/useAuth";

function Header() {
  const { isAuthenticated, user, logout } = useAuth();
  return (
    <header className="header">
      <div className="container">
        <Link to="/" className="logo">
          EcoAcademy
        </Link>
        <nav className="nav">
          {isAuthenticated ? (
            <>
              <Link to="/profile" className="nav-link">
                Hola {user.name}
              </Link>
              <Link to="/dashboard" className="nav-link">
                Dashboard
              </Link>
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
