import { getToken } from "../utils/getToken";
import { getTokenPayload } from "../utils/getTokenPayload";
import { redirect } from "react-router";
import { getMyOrganization } from "../api/organizations";
import { getOrganizationGroups } from "../api/groups";

export async function adminLoader() {
  if (!getToken()) return null;

  if (getTokenPayload().role != "admin") {
    return redirect("/dashboard");
  }
  const result = await getMyOrganization();
  if (result.length === 0) return null;

  const myOrg = result[0];
  const groups = await getOrganizationGroups(myOrg.id);
  return { myOrg, groups };
}
