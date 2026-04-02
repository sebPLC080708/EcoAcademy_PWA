import { Navigate } from "react-router";
import { useAuth } from "../hooks/useAuth";

function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <p className="spinner">Cargando...</p>;
  }

  if (!isAuthenticated) {
    return <Navigate to={"/"} />;
  }
  return children;
}

export default ProtectedRoute;
