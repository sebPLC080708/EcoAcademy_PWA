import { redirect } from "react-router";
import { getToken } from "../utils/getToken.js";
import { getTokenPayload } from "../utils/getTokenPayload.js";
import { getLessonsByCourseId, getMyCourses } from "../api/courses.js";
import { getLessons } from "../api/lessons.js";

export async function courseEditLoader({ params }) {
  if (!getToken()) return redirect("/auth/login");
  const { role } = getTokenPayload();
  if (role !== "admin" && role !== "teacher") return redirect("/dashboard");

  const id = Number(params.id);
  const [myCourses, curriculum, lessons] = await Promise.all([
    getMyCourses(),
    getLessonsByCourseId(id),
    getLessons(),
  ]);

  const course = myCourses.find((c) => c.id === id) ?? null;
  if (!course) return redirect("/my-content");

  return { course, curriculum, lessons };
}
