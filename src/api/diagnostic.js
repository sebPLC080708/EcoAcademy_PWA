import { getToken } from "../utils/getToken.js";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

export async function getDiagnosticQuestions() {
  const res = await fetch(`${BASE_URL}/diagnostic`, {
    headers: {
      Authorization: `Bearer ${getToken()}`,
      "Content-Type": "application/json",
    },
  });
  if (!res.ok)
    throw new Response("Error al cargar preguntas", {
      status: res.status,
    });
  return res.json();
}

export async function getCourseToRecommend(category) {
  const res = await fetch(`${BASE_URL}/diagnostic/recommended/${category}`, {
    headers: {
      Authorization: `Bearer ${getToken()}`,
      "Content-Type": "application/json",
    },
  });
  if (!res.ok)
    throw new Response("Error al recomendar cursos", {
      status: res.status,
    });
  return res.json();
}

export async function markDiagnosticDone() {
  const res = await fetch(`${BASE_URL}/diagnostic`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok) throw new Error("No se pudo marcar el diagnóstico");
  return res.json();
}
