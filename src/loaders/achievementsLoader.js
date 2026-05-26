import { getToken } from "../utils/getToken.js";
import { redirect } from "react-router";
import { getMyBadges, getMyPoints } from "../api/me.js";

export async function achievementsLoader() {
  if (!getToken()) return redirect("/auth/login");

  const [points, badges] = await Promise.all([
    getMyPoints().catch(() => null),
    getMyBadges().catch(() => []),
  ]);

  return { points, badges };
}
