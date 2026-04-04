import { redirect } from "react-router";
import { getToken } from "../utils/getToken.js";
import { Navigate } from "react-router";
import { getUserProfile } from "../api/user.js";

export async function profileLoader() {
  if (!getToken()) return redirect("/auth/login");

  try {
    return await getUserProfile();
  } catch (e) {
    // If the server says the token is expired/invalid, send to login
    if (e instanceof Response && e.status === 401) {
      return redirect("/auth/login");
    }
    throw e; // Any other error (404, 500) → ErrorPage
  }
}
