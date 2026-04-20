import { createContext, useState, useEffect } from "react";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const AuthContext = createContext(null);
// Crea el objeto de contexto con un valor por defecto de null
//esto devuelve algo asi {
// AuthContext.Provider,
// AuthContext.Consumer --> Ya no se usa
// }

export function AuthProvider({ children }) {
  // Arma el valor que se le asignara al objeto de contexto, en este caso, los datos del usuario. Esto es un componente.
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // On first render, check if a token exists and restore the session
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setIsLoading(false);
      return;
    }

    // Verify the token is still valid by calling the profile endpoint
    fetch(`${BASE_URL}/user/profile`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((userData) => setUser(userData))
      .catch(() => localStorage.removeItem("token"))
      .finally(() => setIsLoading(false));
  }, []);

  async function login(credentials) {
    //credentials = { email, password }
    const res = await fetch(`${BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message ?? "Error al iniciar sesión");
    }

    const { token, user } = await res.json();
    localStorage.setItem("token", token); //Persiste aunque la pagina se recargue
    setUser(user);
  }

  function logout() {
    localStorage.removeItem("token");
    setUser(null);
  }

  async function signup(credentials) {
    const res = await fetch(`${BASE_URL}/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message ?? "Error al crear la cuenta");
    }

    const { token, user } = await res.json();
    localStorage.setItem("token", token); //Persiste aunque la pagina se recargue
    setUser(user);
  }

  const value = {
    user: user,
    isAuthenticated: user !== null,
    login,
    logout,
    signup,
  };

  // AuthContext genera un componente especial que tiene un prop de value al cual se le asignara el valor deseado para el objeto de contexto
  return (
    <AuthContext.Provider value={{ ...value, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}
