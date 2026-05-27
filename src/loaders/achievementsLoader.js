import { getToken } from "../utils/getToken.js";
import { redirect } from "react-router";
import {
  getMyBadges,
  getMyPoints,
  getMyChallenges,
  getMyLeaderboard,
  ensureMyChallenges,
} from "../api/me.js";

export async function achievementsLoader() {
  if (!getToken()) return redirect("/auth/login");

  // Asegura instancias activas antes de fetch.
  await ensureMyChallenges().catch(() => null);

  const [points, badges, challenges, leaderboard] = await Promise.all([
    getMyPoints().catch(() => null),
    getMyBadges().catch(() => []),
    getMyChallenges().catch(() => []),
    getMyLeaderboard().catch(() => []),
  ]);

  return { points, badges, challenges, leaderboard };
}
