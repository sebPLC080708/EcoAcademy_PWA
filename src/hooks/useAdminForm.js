import { useState } from "react";
import { createGroup } from "../api/groups";
export function useAdminForm() {
  const [showForm, setShowForm] = useState(false);
  const [groupName, setGroupName] = useState("");

  async function handleCreateGroup(e) {
    e.preventDefault();
    if (!groupName.trim()) return;

    try {
      // Usamos orgId que viene por parámetros
      await createGroup(groupName, orgId);
      setGroupName("");
      setShowForm(false);
      // Recarga la ruta actual para ver los cambios del loader
      navigate(0);
    } catch (error) {
      console.error("Error al crear el grupo:", error);
    }
  }

  return {
    showForm,
    groupName,
    handleCreateGroup,
    setShowForm,
    setGroupName,
  };
}
