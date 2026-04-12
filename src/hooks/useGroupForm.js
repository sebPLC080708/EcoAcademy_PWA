import { useState } from "react";
import { joinUserToGroup } from "../api/groups.js";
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
      await joinUserToGroup(groupId, user.id);
      setNewEmail("");
      setShowUserForm(false);
      onSuccess(0);
    } catch (err) {
      setFormError("Usuario no encontrado o ya está en el grupo");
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
  };
}
