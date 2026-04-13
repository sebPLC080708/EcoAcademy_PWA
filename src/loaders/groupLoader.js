import { getGroupMembers, getGroupById } from "../api/groups.js";
import { getToken } from "../utils/getToken.js";

export async function groupLoader({ params }) {
  if (!getToken()) return null;

  const groupId = Number(params.id);
  const [group, members] = await Promise.all([
    getGroupById(groupId),
    getGroupMembers(groupId),
  ]);

  return { group, members };
}
