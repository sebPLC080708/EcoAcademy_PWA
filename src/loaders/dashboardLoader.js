import { getEnrolledCourses } from "../api/enrollments";
import { getPendingInvitations } from "../api/invitations.js";
import { getToken } from "../utils/getToken";

export async function dashboardLoader() {
  if (!getToken()) return null;
  try {
    // Invitations failure must never break the main dashboard view.
    const [courses, pendingInvitations] = await Promise.all([
      getEnrolledCourses(),
      getPendingInvitations().catch(() => []),
    ]);
    return { courses, pendingInvitations };
  } catch (e) {
    if (e instanceof Response && e.status === 401) return null;
    throw e;
  }
}
