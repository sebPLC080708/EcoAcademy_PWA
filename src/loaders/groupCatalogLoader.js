import { getGroupCourses } from "../api/groups"; // nueva función
import { getToken } from "../utils/getToken";
import { getCourses } from "../api/courses";

export async function groupCatalogLoader({ params }) {
  if (!getToken()) return null;
  const groupId = Number(params.id);
  const [allCourses, groupCourses] = await Promise.all([
    getCourses(),
    getGroupCourses(groupId),
  ]);
  return { groupId, allCourses, groupCourses };
}
