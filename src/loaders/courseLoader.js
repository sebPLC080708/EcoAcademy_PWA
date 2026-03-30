import { getCourseById } from "../api/courses";

export async function courseLoader({ params }) {
  return getCourseById(Number(params.id));
}
