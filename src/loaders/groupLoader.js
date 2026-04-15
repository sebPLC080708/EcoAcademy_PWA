import { getGroupMembers, getGroupById } from "../api/groups.js";
import { redirect } from "react-router";
import { getTokenPayload } from "../utils/getTokenPayload.js";
import { getToken } from "../utils/getToken.js";

export async function groupLoader({ params }) {
  if (!getToken()) return null;

  if (!getTokenPayload().role != "admin") return redirect("/dashboard");
  const groupId = Number(params.id);
  const [group, members] = await Promise.all([
    getGroupById(groupId),
    getGroupMembers(groupId),
  ]);

  return { group, members };
}
