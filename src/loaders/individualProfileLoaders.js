import { getToken } from "../utils/getToken.js";
import { redirect } from "react-router";
import { getUserById } from "../api/user.js";
import { getUserCourses } from "../api/courses.js";

export async function individualProfileLoader({ params }) {
  if (!getToken()) return redirect("/auth/login");

  const id = Number(params.id);
  if (!id) return redirect("/dashboard");

  const [user, courses] = await Promise.all([
    getUserById(id),
    getUserCourses(id).catch(() => []),
  ]);

  return { user, courses };
}
