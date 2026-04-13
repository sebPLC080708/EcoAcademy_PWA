import { getToken } from "../utils/getToken.js";
import { getCourseById, getLessonsByCourseId } from "../api/courses.js";
import { getEnrolledInCourse, getCompletedLessons } from "../api/enrollments.js";

export async function courseLoader({ params }) {
  if (!getToken()) return null;

  const id = Number(params.id);

  const [course, lessons, enrolled, completedLessons] = await Promise.all([
    getCourseById(id),
    getLessonsByCourseId(id),
    getEnrolledInCourse(id),
    getCompletedLessons(id),
  ]);

  return { course, lessons, enrolled, completedLessons };
}
