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
