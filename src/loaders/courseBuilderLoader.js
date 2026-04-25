import { redirect } from "react-router";
import { getToken } from "../utils/getToken";
import { getTokenPayload } from "../utils/getTokenPayload";
import { getLessons } from "../api/lessons";

export async function courseBuilderLoader() {
  if (!getToken()) return null;
  const role = getTokenPayload().role;
  if (role !== "admin" && role !== "teacher") return redirect("/dashboard");

  const lessons = await getLessons();
  return { lessons };
}
