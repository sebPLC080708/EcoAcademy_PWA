import { createContext, useState } from "react";

export const AuthContext = createContext(null);
// Crea el objeto de contexto con un valor por defecto de null
//esto devuelve algo asi {
// AuthContext.Provider,
// AuthContext.Consumer --> Ya no se usa
// }

export function AuthProvider({ children }) {
  // Arma el valor que se le asignara al objeto de contexto, en este caso, los datos del usuario. Esto es un componente.
  const [user, setUser] = useState(null);

  function login(userData) {
    setUser(userData);
  }

  function logout() {
    setUser(null);
  }

  const value = {
    user: user,
    isAuthenticated: user !== null,
    login,
    logout,
  };

  // AuthContext genera un componente especial que tiene un prop de value al cual se le asignara el valor deseado para el objeto de contexto
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
