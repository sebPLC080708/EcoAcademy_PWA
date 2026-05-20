import { useState } from "react";
import { kickUserFromGroup } from "../api/groups.js";
import { createInvitation } from "../api/invitations.js";
import validators from "../utils/validators";

export function useGroupForm(groupId) {
  const [showUserForm, setShowUserForm] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [formError, setFormError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleAddUser(e, onSuccess) {
    e.preventDefault();
    const error = validators["email"]?.(newEmail);
    if (error) {
      setFormError(error);
      return;
    }

    setIsLoading(true);
    setFormError(null);
    try {
      await createInvitation(groupId, newEmail);
      setNewEmail("");
      setShowUserForm(false);
      onSuccess();
    } catch (err) {
      if (err instanceof Response) {
        const body = await err.json().catch(() => ({}));
        setFormError(body.message ?? "Error al enviar la invitación");
      } else {
        setFormError("Error al enviar la invitación");
      }
    } finally {
      setIsLoading(false);
    }
  }

  async function handleKickUser(onSuccess, groupId, userId) {
    setIsLoading(true);
    try {
      await kickUserFromGroup(groupId, userId);
      onSuccess();
    } catch (err) {
      alert("Error expulsando usuario");
    } finally {
      setIsLoading(false);
    }
  }

  return {
    showUserForm,
    setShowUserForm,
    newEmail,
    setNewEmail,
    handleAddUser,
    formError,
    isLoading,
    handleKickUser,
  };
}
