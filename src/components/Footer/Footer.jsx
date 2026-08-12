import { Link } from "react-router";
import logo from "../../assets/images/logo_ind.png";
import "./Footer.css";

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-brand-section">
          <Link className="footer-logo" to={"/"}>
            <div className="logo-icon">
              <img src={logo} alt="EcoAcademy" className="footer-logo-image" />
            </div>
            <span className="footer-project-name">EcoAcademy</span>
          </Link>
          <p className="footer-description">
            Impulsando la educación ecológica para un futuro sostenible.
            Aprende, enseña y crece con nosotros.
          </p>
        </div>

        <div className="footer-nav-section">
          <h4>Plataforma</h4>
          <nav className="footer-links">
            <Link to="/catalog">Catálogo de Cursos</Link>
            <Link to="/dashboard">Mi Dashboard</Link>
            <Link to="/profile">Mi Perfil</Link>
          </nav>
        </div>

        <div className="footer-support-section">
          <h4>Soporte</h4>
          <nav className="footer-links">
            <Link to="/help">Centro de ayuda</Link>
            <Link to="/terms">Términos y condiciones</Link>
            <Link to="/privacy">Privacidad</Link>
          </nav>
        </div>
      </div>

      <div className="footer-bottom">
        <p>
          &copy; {new Date().getFullYear()} EcoAcademy. Todos los derechos
          reservados.
        </p>
        <div className="footer-socials">
          {/* <span className="social-icon">𝕏</span>
          <span className="social-icon">🔗</span>
          <span className="social-icon">📸</span> */}
        </div>
      </div>
    </footer>
  );
}

export default Footer;
