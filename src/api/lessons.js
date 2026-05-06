import { getToken } from "../utils/getToken";
const BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Crear lección nueva
export async function createLesson(data) {
  const res = await fetch(`${BASE_URL}/lessons`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${getToken()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
  if (!res.ok)
    throw new Response("Error al crear lección", { status: res.status });
  return res.json();
}

// Catálogo completo de lecciones (para el builder)
export async function getLessons() {
  const res = await fetch(`${BASE_URL}/lessons`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok)
    throw new Response("Error al cargar lecciones", { status: res.status });
  return res.json();
}

export async function getMyLessons() {
  const res = await fetch(`${BASE_URL}/lessons/my`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok)
    throw new Response("Error al cargar lecciones", { status: res.status });
  return res.json();
}

export async function deleteMyLesson(lessonId) {
  const res = await fetch(`${BASE_URL}/lessons/${lessonId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok)
    throw new Response("Error al borrar leccion", { status: res.status });
  return res.json();
}

export async function updateLesson(id, data) {
  const res = await fetch(`${BASE_URL}/lessons/${id}`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${getToken()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
  if (!res.ok)
    throw new Response("Error al borrar leccion", { status: res.status });
  return res.json();
}
