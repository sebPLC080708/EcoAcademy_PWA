import { Navigate, useLocation } from "react-router";
import { useAuth } from "../hooks/useAuth";

function ProtectedRoute({ children }) {
  const location = useLocation();
  console.log("ProtectedRoute HIT", location.pathname);
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <p className="spinner">Cargando...</p>;
  }

  if (!isAuthenticated) {
    return <Navigate to={"/auth/login"} state={{ from: location.pathname }} />;
  }
  return children;
}

export default ProtectedRoute;
