import { getUserProfile } from "../api/user";

export async function profileLoader() {
  return getUserProfile();
}
