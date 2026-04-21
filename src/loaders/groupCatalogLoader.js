import { getGroupCourses } from "../api/groups"; // nueva función
import { getToken } from "../utils/getToken";
import { getCourses } from "../api/courses";
import { redirect } from "react-router";
import { getTokenPayload } from "../utils/getTokenPayload.js";

export async function groupCatalogLoader({ params }) {
  if (!getToken()) return null;
  const role = getTokenPayload().role;
  if (role !== "admin" && role !== "teacher") return redirect("/dashboard");

  const groupId = Number(params.id);
  const [allCourses, groupCourses] = await Promise.all([
    getCourses(),
    getGroupCourses(groupId),
  ]);
  return { groupId, allCourses, groupCourses };
}
