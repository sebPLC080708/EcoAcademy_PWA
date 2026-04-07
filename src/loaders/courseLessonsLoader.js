import { getToken } from "../utils/getToken.js";
import { getCourseById, getLessonsByCourseId } from "../api/courses.js";

export async function courseLessonsLoader({ params }) {
  // No token → return null so ProtectedRoute can redirect with location state
  if (!getToken()) return null;

  const id = Number(params.id);

  // Run both requests in parallel — faster than sequential awaits
  const [course, lessons] = await Promise.all([
    getCourseById(id),
    getLessonsByCourseId(id),
  ]);

  return { course, lessons };
}
