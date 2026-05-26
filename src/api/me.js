import { getToken } from "../utils/getToken.js";
const BASE_URL = import.meta.env.VITE_API_BASE_URL;

export async function getMyPoints() {
  const res = await fetch(`${BASE_URL}/me/points`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok)
    throw new Response("Error al cargar puntos", { status: res.status });
  return res.json();
}

export async function getMyBadges() {
  const res = await fetch(`${BASE_URL}/me/badges`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok)
    throw new Response("Error al cargar badges", { status: res.status });
  return res.json();
}
