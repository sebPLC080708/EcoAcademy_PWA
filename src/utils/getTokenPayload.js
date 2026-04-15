export function getTokenPayload() {
  const token = localStorage.getItem("token");
  if (!token) return null;
  const base64 = token.split(".")[1]; //Tiene tres partes separadas por puntos: header.payload.signature
  return JSON.parse(atob(base64)); // atob() decodifica Base64 → string JSON
}
