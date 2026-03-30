import { Navigate } from "react-router";

function ProtectedRoute({ isAuthenticated, children }) {
  if (!isAuthenticated) {
    return <Navigate to={"/"} />;
  }
  return children;
}

export default ProtectedRoute;
