import { getCourses } from "../api/courses";

export async function dashboardLoader() {
  return getCourses();
}
