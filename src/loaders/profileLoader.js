import { getToken } from "../utils/getToken.js";
import { getUserProfile } from "../api/user.js";

export async function profileLoader() {
  // If there is no token, return null so the element renders.
  // ProtectedRoute will then redirect to /auth/login WITH location state,
  // which allows Login.jsx to send the user back here after login.
  if (!getToken()) return null;

  try {
    return await getUserProfile();
  } catch (e) {
    // Expired or invalid token: same strategy — let ProtectedRoute redirect with state
    if (e instanceof Response && e.status === 401) return null;
    throw e; // Any other error (500, network) → ErrorPage
  }
}
