import { getToken } from "../utils/getToken.js";
import { getGroupById, getGroupProgress, getGroupMembers } from "../api/groups.js";

export async function teacherGroupLoader({ params }) {
  if (!getToken()) return null;

  const id = Number(params.id);

  try {
    const [group, students, members] = await Promise.all([
      getGroupById(id),
      getGroupProgress(id),
      getGroupMembers(id),
    ]);
    return { group, students, members };
  } catch (e) {
    if (e instanceof Response && e.status === 401) return null;
    throw e;
  }
}
