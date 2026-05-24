import { getToken } from "../utils/getToken.js";
import { redirect } from "react-router";
import {
  getGroupCourses,
  getGroupMembers,
  getGroupIdByMemberId,
} from "../api/groups.js";
import { getTokenPayload } from "../utils/getTokenPayload.js";

export async function userGroupViewLoader() {
  if (!getToken()) return null;
  const { role, id } = getTokenPayload();
  if (role !== "student") return redirect("/dashboard");

  // Group response includes teacher data — no extra API call needed.
  const group = await getGroupIdByMemberId(id);
  if (!group) return { group: null, groupMembers: [], groupCourses: [], teacher: null };

  // Extract teacher from the group payload before passing group to the view.
  const teacher = group.teacherName
    ? {
        name: group.teacherName,
        username: group.teacherUsername,
        profileImg: group.teacherProfileImg,
      }
    : null;

  const [groupMembers, groupCourses] = await Promise.all([
    getGroupMembers(group.id),
    getGroupCourses(group.id),
  ]);

  return { group, groupMembers, groupCourses, teacher };
}
