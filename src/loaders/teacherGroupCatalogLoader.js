import { getGroupCourses } from "../api/groups";
import { getToken } from "../utils/getToken";
import { getCourses } from "../api/courses";
import { redirect } from "react-router";
import { getTokenPayload } from "../utils/getTokenPayload.js";

export async function teacherGroupCatalogLoader({ params }) {
  if (!getToken()) return null;
  const role = getTokenPayload().role;
  if (role !== "teacher" && role !== "admin") return redirect("/dashboard");

  const groupId = Number(params.id);
  const [allCourses, groupCourses] = await Promise.all([
    getCourses(),
    getGroupCourses(groupId),
  ]);
  return { groupId, allCourses, groupCourses };
}
