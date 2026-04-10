import { getToken } from "../utils/getToken.js";
import { getCourseById, getLessonsByCourseId } from "../api/courses.js";
import { getEnrolledInCourse } from "../api/enrollments.js";

export async function courseLoader({ params }) {
  if (!getToken()) return null;

  const id = Number(params.id);

  console.log("Loader");
  const [course, lessons] = await Promise.all([
    getCourseById(id),
    getLessonsByCourseId(id),
    // getEnrolledInCourse(id),
  ]);

  return { course, lessons };
}
