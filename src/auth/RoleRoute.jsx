import { Navigate } from "react-router";
import { useAuth } from "../hooks/useAuth";

export function RoleRoute({ children, allowedRoles }) {
  const { isAuthenticated, user, isLoading } = useAuth();

  if (isLoading) return <p className="spinner">Cargando...</p>;
  if (!isAuthenticated) return <Navigate to="/auth/login" />;
  if (!allowedRoles.includes(user.role)) return <Navigate to="/dashboard" />;

  return children;
}
