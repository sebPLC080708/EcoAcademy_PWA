import { useState } from "react";
import { joinUserToGroup, kickUserFromGroup } from "../api/groups.js";
import { getUserByEmail } from "../api/user.js";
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
      const user = await getUserByEmail(newEmail);
      console.log(user);
      await joinUserToGroup(groupId, user.id);
      setNewEmail("");
      setShowUserForm(false);
      onSuccess();
    } catch (err) {
      setFormError("Usuario no encontrado o ya está en el grupo");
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
