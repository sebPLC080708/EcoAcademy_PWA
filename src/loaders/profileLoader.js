import { getToken } from "../utils/getToken.js";
import { getUserProfile } from "../api/user.js";
import { getUserInOrganization } from "../api/organizations.js";

export async function profileLoader() {
  if (!getToken()) return null;

  try {
    // return await getUserProfile();
    const userInfo = await getUserProfile();
    let userInOrg = await getUserInOrganization();
    if (!userInOrg || userInOrg.length === 0) {
      userInOrg = null;
    }
    return { userInfo, userInOrg };
  } catch (e) {
    if (e instanceof Response && e.status === 401) return null;
    throw e;
  }
}
