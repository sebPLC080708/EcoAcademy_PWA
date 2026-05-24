import { redirect } from "react-router";
import { getToken } from "../utils/getToken";
import { getTokenPayload } from "../utils/getTokenPayload";
import { getGroupInvitations } from "../api/groups.js";
import { getGroupById, getGroupMembers, getGroupProgress } from "../api/groups";

export async function groupManagerLoader({ params }) {
  if (!getToken()) return null;
  const role = getTokenPayload().role;
  if (role !== "admin" && role !== "teacher") return redirect("/dashboard");
  const id = Number(params.id);
  try {
    const [group, members, students, groupInvitations] = await Promise.all([
      getGroupById(id),
      getGroupMembers(id),
      getGroupProgress(id),
      getGroupInvitations(id),
    ]);

    return { group, members, students, groupInvitations };
  } catch (e) {
    if (e instanceof Response && e.status === 401) return null;
    throw e;
  }
}
