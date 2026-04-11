import { getGroupMembers, getGroupById } from "../api/groups.js";
import { getToken } from "../utils/getToken.js";

export async function groupLoader({ params }) {
  if (!getToken()) return null;

  const groupId = Number(params.id);
  const members = await getGroupMembers(groupId);
  const group = await getGroupById(groupId);

  return { group, members };
}
