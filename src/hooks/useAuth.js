import { useContext } from "react";
import { AuthContext } from "../auth/AuthContext";

export function useAuth() {
  const context = useContext(AuthContext);
  // useContext() lee el objeto de contexto con el valor ya deseado
  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return context;
}
