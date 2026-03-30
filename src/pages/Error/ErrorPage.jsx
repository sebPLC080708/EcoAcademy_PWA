import "./ErrorPage.css";
import { useRouteError, Link } from "react-router";

function ErrorPage() {
  const error = useRouteError();

  const status = error?.status ?? 500;
  const message =
    error?.statusText ?? error?.message ?? "Ocurrió un error inesperado";

  return (
    <div className="error-page">
      <div className="error-content">
        <h1 className="error-status">{status}</h1>
        <p className="error-message">{message}</p>
        <Link to="/" className="error-home-link">
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}

export default ErrorPage;
