import { getEnrolledCourses } from "../api/enrollments";
import { getToken } from "../utils/getToken";

export async function dashboardLoader() {
  if (!getToken()) return null;
  try {
    return await getEnrolledCourses();
  } catch (e) {
    if (e instanceof Response && e.status === 401) return null;
    throw e;
  }
}
