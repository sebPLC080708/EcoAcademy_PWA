import { getToken } from "../utils/getToken";
const BASE_URL = import.meta.env.VITE_API_BASE_URL;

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

export async function updateUserProfile(data) {
  const token = getToken();
  if (!token) {
    throw new Response("No autenticado", { status: 401 });
  }

  const res = await fetch(`${BASE_URL}/user/profile`, {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    method: "PUT",
    body: JSON.stringify(data),
  });

  if (!res.ok)
    throw new Response("Error al guardar datos", { status: res.status });
  return res.json();
}

export async function getUserByEmail(email) {
  const res = await fetch(`${BASE_URL}/user/by-email/${email}`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok)
    throw new Response("Usuario no encontrado", { status: res.status });
  return res.json();
}

export async function checkUserDiagnostic() {
  const res = await fetch(`${BASE_URL}/user/diagnostic`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok)
    throw new Response("Estado del diagnostico no encontrado", {
      status: res.status,
    });
  return res.json();
}

export async function changeUserPassword({ currentPassword, newPassword }) {
  const res = await fetch(`${BASE_URL}/user/password`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${getToken()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message ?? "Error al cambiar contraseña");
  }
  return res.json();
}

export async function getUserById(id) {
  const res = await fetch(`${BASE_URL}/user/${id}`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok)
    throw new Response("Usuario no encontrado", { status: res.status });
  return res.json();
}
