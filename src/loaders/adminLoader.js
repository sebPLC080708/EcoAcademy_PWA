import { getToken } from "../utils/getToken";
import { getMyOrganization } from "../api/organizations";
import { getOrganizationGroups } from "../api/groups";
export async function adminLoader() {
  if (!getToken()) return null;

  const [result] = await Promise.all([getMyOrganization()]);
  if (result.length === 0) {
    return null;
  }
  const myOrg = result[0];
  const [groups] = await Promise.all([getOrganizationGroups(myOrg.id)]);
  return { myOrg, groups };
}
