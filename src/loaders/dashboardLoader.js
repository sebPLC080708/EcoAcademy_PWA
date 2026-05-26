import { getEnrolledCourses } from "../api/enrollments";
import { getPendingInvitations } from "../api/invitations.js";
import { getMyBadges } from "../api/me.js";
import { getToken } from "../utils/getToken";

export async function dashboardLoader() {
  if (!getToken()) return null;
  try {
    // Invitations y badges no deben romper la vista principal si fallan.
    const [courses, pendingInvitations, badges] = await Promise.all([
      getEnrolledCourses(),
      getPendingInvitations().catch(() => []),
      getMyBadges().catch(() => []),
    ]);
    return { courses, pendingInvitations, badges };
  } catch (e) {
    if (e instanceof Response && e.status === 401) return null;
    throw e;
  }
}
