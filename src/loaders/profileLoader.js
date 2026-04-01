import { getUserProfile } from "../api/user";

export async function profileLoader() {
  return getUserProfile(); //Regresa datos MOCK de /api/user.js
}
