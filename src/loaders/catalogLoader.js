import { getCourses } from "../api/courses";

export async function catalogLoader() {
  return getCourses();
}
