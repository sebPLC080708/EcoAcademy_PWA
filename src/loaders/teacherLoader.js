import { getToken } from "../utils/getToken.js";
import { getTeacherGroups } from "../api/groups.js";

export async function teacherLoader() {
  if (!getToken()) return null;

  try {
    const groups = await getTeacherGroups();
    return { groups };
  } catch (e) {
    if (e instanceof Response && e.status === 401) return null;
    throw e;
  }
}
