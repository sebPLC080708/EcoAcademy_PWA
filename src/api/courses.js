import { getToken } from "../utils/getToken";
const BASE_URL = import.meta.env.VITE_API_BASE_URL;

export async function getCourses() {
  const res = await fetch(`${BASE_URL}/courses`);
  if (!res.ok)
    throw new Response("Error al cargar catálogo", { status: res.status });
  return res.json();
}

export async function getCourseById(id) {
  const res = await fetch(`${BASE_URL}/courses/${id}`);
  if (!res.ok)
    throw new Response("Curso no encontrado", { status: res.status });
  return res.json();
}

export async function getLessonsByCourseId(id) {
  const res = await fetch(`${BASE_URL}/courses/${id}/lessons`, {
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });
  if (!res.ok)
    throw new Response("Curso no encontrado", { status: res.status });
  return res.json();
}

// Devuelve cursos propios
export async function getMyCourses() {
  const res = await fetch(`${BASE_URL}/courses/my`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok)
    throw new Response("Error al cargar cursos", { status: res.status });
  return res.json();
}

// Crear curso nuevo (devuelve el curso con su id)
export async function createCourse(data) {
  const res = await fetch(`${BASE_URL}/courses`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${getToken()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
  if (!res.ok)
    throw new Response("Error al crear curso", { status: res.status });
  return res.json();
}

// Toggle publicación
export async function togglePublishCourse(id) {
  const res = await fetch(`${BASE_URL}/courses/${id}/publish`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok) throw new Response("Error al publicar", { status: res.status });
  return res.json();
}

// Asignar lección al curso
export async function addLessonToCourse(courseId, lessonId, numericOrder) {
  const res = await fetch(`${BASE_URL}/courses/${courseId}/lessons`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${getToken()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ lessonId, numericOrder }),
  });
  if (!res.ok)
    throw new Response("Error al agregar lección", { status: res.status });
  return res.json();
}

// Quitar lección del curso
export async function removeLessonFromCourse(courseId, lessonId) {
  const res = await fetch(
    `${BASE_URL}/courses/${courseId}/lessons/${lessonId}`,
    {
      method: "DELETE",
      headers: { Authorization: `Bearer ${getToken()}` },
    },
  );
  if (!res.ok)
    throw new Response("Error al quitar lección", { status: res.status });
  return res.json();
}

// Reordenar lección
export async function reorderLesson(courseId, lessonId, numericOrder) {
  const res = await fetch(
    `${BASE_URL}/courses/${courseId}/lessons/${lessonId}`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${getToken()}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ numericOrder }),
    },
  );
  if (!res.ok) throw new Response("Error al reordenar", { status: res.status });
  return res.json();
}

export async function updateCourse(id, data) {
  const res = await fetch(`${BASE_URL}/courses/${id}`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${getToken()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Response("Error al modificar", { status: res.status });
  return res.json();
}

export async function deleteCourse(id) {
  const res = await fetch(`${BASE_URL}/courses/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok)
    throw new Response("Error al eliminar el curso", { status: res.status });
  return res.json();
}

export async function getUserCourses(id) {
  const res = await fetch(`${BASE_URL}/courses/user/${id}`, {
    headers: {
      Authorization: `Bearer ${getToken()}`,
      "Content-Type": "application/json",
    },
  });
  if (!res.ok)
    throw new Response("Errorr al obtener cursos del usuario", {
      status: res.status,
    });
  return res.json();
}
