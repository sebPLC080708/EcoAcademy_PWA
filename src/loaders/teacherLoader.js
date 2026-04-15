import { getToken } from "../utils/getToken.js";
import { redirect } from "react-router";
import { getTeacherGroups } from "../api/groups.js";
import { getTokenPayload } from "../utils/getTokenPayload.js";

export async function teacherLoader() {
  if (!getToken()) return null;

  if (getTokenPayload().role != "teacher") return redirect("/dashboard");

  try {
    const groups = await getTeacherGroups();
    return { groups };
  } catch (e) {
    if (e instanceof Response && e.status === 401) return null;
    throw e;
  }
}
