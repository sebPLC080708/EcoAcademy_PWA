import { getToken } from "../utils/getToken";
const BASE_URL = import.meta.env.VITE_API_BASE_URL; //http://localhost:3000/api

export async function getCourses() {
  const res = await fetch(`${BASE_URL}/courses`);
  if (!res.ok)
    throw new Response("Error al cargar cursos", { status: res.status });
  return res.json();
}

export async function getCourseById(id) {
  const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/courses/${id}`);
  if (!res.ok)
    throw new Response("Curso no encontrado", { status: res.status });
  return res.json();
}

export async function getLessonsByCourseId(id) {
  const res = await fetch(
    `${import.meta.env.VITE_API_BASE_URL}/courses/${id}/lessons`,
    {
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
    },
  );
  if (!res.ok)
    throw new Response("Curso no encontrado", { status: res.status });
  return res.json();
}
