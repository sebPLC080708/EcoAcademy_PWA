import { getToken } from "../utils/getToken.js";
import { getGroupById, getGroupProgress } from "../api/groups.js";

export async function teacherGroupLoader({ params }) {
  if (!getToken()) return null;

  const id = Number(params.id);

  try {
    const [group, students] = await Promise.all([
      getGroupById(id),
      getGroupProgress(id),
    ]);
    return { group, students };
  } catch (e) {
    if (e instanceof Response && e.status === 401) return null;
    throw e;
  }
}
