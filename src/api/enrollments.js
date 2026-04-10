import { getToken } from "../utils/getToken";

export async function updateCourseProgress(courseId) {
  const res = await fetch(
    `${import.meta.env.VITE_API_BASE_URL}/enrollments/update/${courseId}`,
    {
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
      method: "PATCH",
    },
  );
  if (!res.ok)
    throw new Response("Curso no encontrado", { status: res.status });
  return res.json();
}

export async function enrollInCourse(courseId) {
  const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/enrollments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify({ courseId }),
  });
  if (!res.ok)
    throw new Response("Error al inscribirse", { status: res.status });
  return res.json();
}

export async function getEnrolledCourses() {
  const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/enrollments`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok) throw new Response("Error", { status: res.status });
  return res.json();
}

export async function getEnrolledInCourse(courseId) {
  const res = await fetch(
    `${import.meta.env.VITE_API_BASE_URL}/enrollments/check/${courseId}`,
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getToken()}`,
      },
    },
  );
  if (!res.ok) throw new Response("Error", { status: res.status });
  return res.json();
}
