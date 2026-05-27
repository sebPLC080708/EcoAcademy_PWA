import { getToken } from "../utils/getToken.js";
const BASE_URL = import.meta.env.VITE_API_BASE_URL;

function authHeaders() {
  return { Authorization: `Bearer ${getToken()}` };
}

export async function getMyPoints() {
  const res = await fetch(`${BASE_URL}/me/points`, { headers: authHeaders() });
  if (!res.ok)
    throw new Response("Error al cargar puntos", { status: res.status });
  return res.json();
}

export async function getMyBadges() {
  const res = await fetch(`${BASE_URL}/me/badges`, { headers: authHeaders() });
  if (!res.ok)
    throw new Response("Error al cargar badges", { status: res.status });
  return res.json();
}

export async function ensureMyChallenges() {
  const res = await fetch(`${BASE_URL}/me/challenges/ensure`, {
    method: "POST",
    headers: authHeaders(),
  });
  if (!res.ok)
    throw new Response("Error al asegurar retos", { status: res.status });
  return res.json();
}

export async function getMyChallenges() {
  const res = await fetch(`${BASE_URL}/me/challenges`, {
    headers: authHeaders(),
  });
  if (!res.ok)
    throw new Response("Error al cargar retos", { status: res.status });
  return res.json();
}

export async function trackGroupView() {
  const res = await fetch(`${BASE_URL}/me/track/group-view`, {
    method: "POST",
    headers: authHeaders(),
  });
  if (!res.ok) return { newChallenges: [], newTotalPoints: null };
  return res.json();
}

export async function getMyLeaderboard() {
  const res = await fetch(`${BASE_URL}/me/leaderboard`, {
    headers: authHeaders(),
  });
  if (!res.ok)
    throw new Response("Error al cargar leaderboard", { status: res.status });
  return res.json();
}
