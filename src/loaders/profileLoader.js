import { getToken } from "../utils/getToken.js";
import { getUserProfile } from "../api/user.js";
import { getUserInOrganization } from "../api/organizations.js";

export async function profileLoader() {
  if (!getToken()) return null;

  try {
    const [userInfo, userInOrg] = await Promise.all([
      getUserProfile(),
      getUserInOrganization(),
    ]);
    return { userInfo, userInOrg: userInOrg || null };
  } catch (e) {
    if (e instanceof Response && e.status === 401) return null;
    throw e;
  }
}
