import { getToken } from "../utils/getToken";
const BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Throws the raw Response so callers can read the server's error message.
export async function createInvitation(groupId, email) {
  const res = await fetch(`${BASE_URL}/invitations`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${getToken()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ groupId, email }),
  });
  if (!res.ok) throw res;
  return res.json();
}

export async function getPendingInvitations() {
  const res = await fetch(`${BASE_URL}/invitations/pending`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok)
    throw new Response("Error al obtener invitaciones pendientes", { status: res.status });
  return res.json();
}

export async function acceptInvitation(invitationId) {
  const res = await fetch(`${BASE_URL}/invitations/${invitationId}/accept`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok)
    throw new Response("Error al aceptar invitación", { status: res.status });
  return res.json();
}

export async function rejectInvitation(invitationId) {
  const res = await fetch(`${BASE_URL}/invitations/${invitationId}/reject`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok)
    throw new Response("Error al rechazar invitación", { status: res.status });
  return res.json();
}

export async function cancelInvitation(invitationId) {
  const res = await fetch(`${BASE_URL}/invitations/${invitationId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok)
    throw new Response("Error al cancelar invitación", { status: res.status });
  return res.json();
}
