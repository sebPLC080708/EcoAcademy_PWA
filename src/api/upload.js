import { getToken } from "../utils/getToken";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

export async function uploadProfileImage(file) {
  const formData = new FormData();
  formData.append("profileImg", file);

  const res = await fetch(`${BASE_URL}/upload`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getToken()}` },
    body: formData,
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error ?? "Error al subir imagen");
  }

  const { url } = await res.json();
  return url; // Full URL returned by the server, e.g. http://localhost:3000/uploads/2_ProfilePicture.jpeg
}
