import { getEnrolledCourses } from "../api/enrollments";
import { getPendingInvitations } from "../api/invitations.js";
import {
  getMyBadges,
  getMyChallenges,
  ensureMyChallenges,
} from "../api/me.js";
import { getToken } from "../utils/getToken";
import { getTokenPayload } from "../utils/getTokenPayload.js";

export async function dashboardLoader() {
  if (!getToken()) return null;
  try {
    // Solo los students tienen challenges/badges. Para teachers/admins no
    // tiene sentido el ensure ni el fetch.
    const { role } = getTokenPayload();
    const isStudent = role === "student";

    if (isStudent) {
      // Asegura instancias activas ANTES de pedirlas.
      // Fire-and-forget tolerant — si falla, igual cargamos lo que haya.
      await ensureMyChallenges().catch(() => null);
    }

    const [courses, pendingInvitations, badges, challenges] = await Promise.all([
      getEnrolledCourses(),
      getPendingInvitations().catch(() => []),
      isStudent ? getMyBadges().catch(() => []) : Promise.resolve([]),
      isStudent ? getMyChallenges().catch(() => []) : Promise.resolve([]),
    ]);

    return { courses, pendingInvitations, badges, challenges };
  } catch (e) {
    if (e instanceof Response && e.status === 401) return null;
    throw e;
  }
}
