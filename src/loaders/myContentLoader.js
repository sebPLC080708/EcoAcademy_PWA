import { getToken } from "../utils/getToken";
import { getMyCourses } from "../api/courses";
import { getMyLessons } from "../api/lessons";

export async function myContentLoader() {
  const token = getToken();
  if (!token) return null;
  const [loaderCourses, loaderLessons] = await Promise.all([
    getMyCourses(),
    getMyLessons(),
  ]);
  return { loaderCourses, loaderLessons };
}
