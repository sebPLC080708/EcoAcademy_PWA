// Private mock data — not exported.
const MOCK_USER = {
  id: 1,
  name: "Carlos Mendoza",
  username: "CarlMend",
  role: "student",
  school: "Cbtis271",
  email: "carl@gmail.com",
  profileImg: "https://picsum.photos/seed/user1/200/200",
};

// ─── Service functions ────────────────────────────────────────────────────────

export async function getUserProfile() {
  // Real API version:
  // const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/user/profile`, {
  //   headers: { Authorization: `Bearer ${getToken()}` },
  // });
  // if (!res.ok) throw new Response("Error al cargar perfil", { status: res.status });
  // return res.json();
  return MOCK_USER;
}
