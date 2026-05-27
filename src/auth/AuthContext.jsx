import { createContext, useState, useEffect } from "react";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const AuthContext = createContext(null);
// Crea el objeto de contexto con un valor por defecto de null
//esto devuelve algo asi {
// AuthContext.Provider,
// AuthContext.Consumer --> Ya no se usa
// }

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [pendingInvitationCount, setPendingInvitationCount] = useState(0);
  const [totalPoints, setTotalPoints] = useState(0);
  const [currentStreak, setCurrentStreak] = useState(0);

  // On first render, check if a token exists and restore the session
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setIsLoading(false);
      return;
    }

    const headers = { Authorization: `Bearer ${token}` };

    Promise.all([
      fetch(`${BASE_URL}/user/profile`, { headers }).then((res) =>
        res.ok ? res.json() : Promise.reject(),
      ),
      fetch(`${BASE_URL}/invitations/pending`, { headers })
        .then((res) => (res.ok ? res.json() : []))
        .catch(() => []),
      fetch(`${BASE_URL}/me/points`, { headers }).then((res) =>
        res.ok ? res.json() : null,
      ),
    ])
      .then(([userData, invitations, pointsData]) => {
        setUser(userData);
        setPendingInvitationCount(
          Array.isArray(invitations) ? invitations.length : 0,
        );
        setTotalPoints(pointsData?.totalPoints ?? 0);
        setCurrentStreak(pointsData?.currentStreak ?? 0);
      })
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
    setTotalPoints(user?.totalPoints ?? 0);
    setCurrentStreak(user?.currentStreak ?? 0);
  }

  function logout() {
    localStorage.removeItem("token");
    setUser(null);
    setTotalPoints(0);
    setCurrentStreak(0);
    setPendingInvitationCount(0);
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
    localStorage.setItem("token", token);
    setUser(user);
    // El backend ya disparó evaluateBadges (early_adopter) y refrescó el total.
    setTotalPoints(user?.totalPoints ?? 0);
    setCurrentStreak(user?.currentStreak ?? 0);
  }

  // Updates the local user state after the diagnostic is completed, so the
  // Header can stop showing the "Diagnóstico" CTA without a page reload.
  function markDiagnosticTaken() {
    setUser((prev) => (prev ? { ...prev, hasTakenDiagnostic: true } : prev));
  }

  const value = {
    user: user,
    isAuthenticated: user !== null,
    login,
    logout,
    signup,
    pendingInvitationCount,
    setPendingInvitationCount,
    totalPoints,
    setTotalPoints,
    currentStreak,
    setCurrentStreak,
    markDiagnosticTaken,
  };

  // AuthContext genera un componente especial que tiene un prop de value al cual se le asignara el valor deseado para el objeto de contexto
  return (
    <AuthContext.Provider value={{ ...value, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}
