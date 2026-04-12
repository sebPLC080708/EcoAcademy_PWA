import { getToken } from "../utils/getToken.js";

export async function getMyOrganization() {
  const res = await fetch(
    `${import.meta.env.VITE_API_BASE_URL}/organizations/me`,
    {
      headers: {
        Authorization: `Bearer ${getToken()}`,
        "Content-Type": "application/json",
      },
    },
  );
  if (!res.ok)
    throw new Response("Error al cargar organizacion", {
      status: res.status,
    });
  return res.json();
}

export async function createOrganization(name, code) {
  const res = await fetch(
    `${import.meta.env.VITE_API_BASE_URL}/organizations`,
    {
      headers: {
        Authorization: `Bearer ${getToken()}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name, code }),
      method: "POST",
    },
  );
  if (!res.ok)
    throw new Response("Error al crear organizacion", {
      status: res.status,
    });
  return res.json();
}

export async function joinUserToOrganization(code) {
  const res = await fetch(
    `${import.meta.env.VITE_API_BASE_URL}/organizations/join`,
    {
      headers: {
        Authorization: `Bearer ${getToken()}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ code }),
      method: "POST",
    },
  );
  if (!res.ok)
    throw new Response("Error al uniser a la organizacion", {
      status: res.status,
    });
  return res.json();
}

export async function getUserInOrganization() {
  const res = await fetch(
    `${import.meta.env.VITE_API_BASE_URL}/organizations/members/individual`,
    {
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
    },
  );
  if (!res.ok)
    throw new Response("Error al uniser a la organizacion", {
      status: res.status,
    });
  return res.json();
}
