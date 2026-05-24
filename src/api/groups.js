import { getToken } from "../utils/getToken.js";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

export async function createGroup(name, organizationId) {
  const res = await fetch(`${BASE_URL}/groups`, {
    headers: {
      Authorization: `Bearer ${getToken()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ name, organizationId }),
    method: "POST",
  });
  if (!res.ok)
    throw new Response("Error al crear grupo", {
      status: res.status,
    });
  return res.json();
}

export async function getOrganizationGroups(organizationId) {
  const res = await fetch(`${BASE_URL}/groups/organization/${organizationId}`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok)
    throw new Response("Error al obtener grupos de la organizacion", {
      status: res.status,
    });
  return res.json();
}

export async function joinUserToGroup(groupId, userId) {
  const res = await fetch(`${BASE_URL}/groups/${groupId}/members`, {
    headers: {
      Authorization: `Bearer ${getToken()}`,
      "Content-Type": "application/json",
    },
    method: "POST",
    body: JSON.stringify({ userId }),
  });
  if (!res.ok)
    throw new Response("Error al unir usuario al grupo", {
      status: res.status,
    });
  return res.json();
}

export async function assignCourseToGroup(groupId, courseId) {
  const res = await fetch(`${BASE_URL}/groups/${groupId}/courses`, {
    headers: {
      Authorization: `Bearer ${getToken()}`,
      "Content-Type": "application/json",
    },
    method: "POST",
    body: JSON.stringify({ courseId }),
  });
  if (!res.ok)
    throw new Response("Error al asignar curso al grupo", {
      status: res.status,
    });
  return res.json();
}

export async function getGroupMembers(groupId) {
  const res = await fetch(`${BASE_URL}/groups/${groupId}/members`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok)
    throw new Response("Error al obtener miembros del grupo", {
      status: res.status,
    });
  return res.json();
}

export async function getGroupById(groupId) {
  const res = await fetch(`${BASE_URL}/groups/${groupId}`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok)
    throw new Response("Error al obtener grupo", {
      status: res.status,
    });
  return res.json();
}

export async function getGroupCourses(groupId) {
  const res = await fetch(`${BASE_URL}/groups/${groupId}/courses`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok) throw new Response("Error", { status: res.status });
  return res.json();
}

export async function getTeacherGroups() {
  const res = await fetch(`${BASE_URL}/groups/my-teacher-groups`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok)
    throw new Response("Error al obtener grupos", { status: res.status });
  return res.json();
}

export async function getGroupProgress(groupId) {
  const res = await fetch(`${BASE_URL}/groups/${groupId}/progress`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok)
    throw new Response("Error al obtener progreso", { status: res.status });
  return res.json();
}

export async function kickUserFromGroup(groupId, userId) {
  const res = await fetch(`${BASE_URL}/groups/${groupId}/members`, {
    headers: {
      Authorization: `Bearer ${getToken()}`,
      "Content-Type": "application/json",
    },
    method: "DELETE",
    body: JSON.stringify({ userId }),
  });
  if (!res.ok)
    throw new Response("Error al explusar usuario del grupo", {
      status: res.status,
    });
  return res.json();
}

export async function getGroupInvitations(groupId) {
  const res = await fetch(`${BASE_URL}/groups/${groupId}/invitations`, {
    headers: {
      Authorization: `Bearer ${getToken()}`,
      "Content-Type": "application/json",
    },
  });
  if (!res.ok)
    throw new Response(`Error al obtener invitacion de grupo`, {
      status: res.status,
    });
  return res.json();
}

export async function getGroupIdByMemberId(memberId) {
  const res = await fetch(`${BASE_URL}/groups/my/${memberId}`, {
    headers: {
      Authorization: `Bearer ${getToken()}`,
      "Content-Type": "application/json",
    },
  });
  if (!res.ok)
    throw new Response(`Error al buscar grupo`, {
      status: res.status,
    });
  return res.json();
}
