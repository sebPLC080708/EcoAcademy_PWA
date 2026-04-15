import { getToken } from "../utils/getToken.js";
import { redirect } from "react-router";
import { getGroupById, getGroupProgress } from "../api/groups.js";
import { getTokenPayload } from "../utils/getTokenPayload.js";

export async function teacherGroupLoader({ params }) {
  if (!getToken()) return null;

  if (getTokenPayload().role != "teacher") return redirect("/dashboard");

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
