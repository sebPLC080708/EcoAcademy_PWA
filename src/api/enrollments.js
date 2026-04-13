import { getToken } from "../utils/getToken";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Mark a specific lesson as complete and recalculate course progress
export async function updateCourseProgress(courseId, lessonId) {
  const res = await fetch(`${BASE_URL}/enrollments/update/${courseId}`, {
    headers: {
      Authorization: `Bearer ${getToken()}`,
      "Content-Type": "application/json",
    },
    method: "PATCH",
    body: JSON.stringify({ lessonId }),
  });
  if (!res.ok) throw new Response("Error al actualizar progreso", { status: res.status });
  return res.json();
}

// Returns an array of lesson IDs the user has completed in a given course
export async function getCompletedLessons(courseId) {
  const token = getToken();
  if (!token) return [];
  const res = await fetch(`${BASE_URL}/enrollments/completed-lessons/${courseId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return [];
  return res.json();
}

export async function enrollInCourse(courseId) {
  const res = await fetch(`${BASE_URL}/enrollments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify({ courseId }),
  });
  if (!res.ok) throw new Response("Error al inscribirse", { status: res.status });
  return res.json();
}

export async function getEnrolledCourses() {
  const res = await fetch(`${BASE_URL}/enrollments`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok) throw new Response("Error", { status: res.status });
  return res.json();
}

export async function getEnrolledInCourse(courseId) {
  const res = await fetch(`${BASE_URL}/enrollments/check/${courseId}`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok) throw new Response("Error", { status: res.status });
  return res.json();
}
