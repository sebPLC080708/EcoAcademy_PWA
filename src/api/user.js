import { getToken } from "../utils/getToken";
const BASE_URL = import.meta.env.VITE_API_BASE_URL;

// ─── Service functions ────────────────────────────────────────────────────────

export async function getUserProfile() {
  const token = getToken();
  if (!token) {
    throw new Response("No autenticado", { status: 401 });
  }
  const res = await fetch(`${BASE_URL}/user/profile`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok)
    throw new Response("Error al cargar perfil", { status: res.status });
  return res.json();
}
