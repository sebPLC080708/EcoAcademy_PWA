import { useState } from "react";
import { acceptInvitation, rejectInvitation } from "../api/invitations.js";
import { useAuth } from "./useAuth.js";

// Receives the initial invitations array from the loader (React Router Data Mode).
// Manages local state for optimistic UI updates on accept/reject.
export function useInvitations(initialInvitations = []) {
  const [invitations, setInvitations] = useState(initialInvitations);
  const [error, setError] = useState(null);
  const { setPendingInvitationCount } = useAuth();

  // Returns true on success so the caller can trigger a page reload
  // (navigate(0)) to show the newly enrolled courses.
  async function handleAccept(id) {
    setError(null);
    try {
      await acceptInvitation(id);
      setPendingInvitationCount((prev) => Math.max(0, prev - 1));
      return true;
    } catch (err) {
      console.error(err);
      setError("No fue posible aceptar la invitación");
      return false;
    }
  }

  async function handleReject(id) {
    setError(null);
    setInvitations((prev) => prev.filter((inv) => inv.invitationId !== id));
    setPendingInvitationCount((prev) => Math.max(0, prev - 1));
    try {
      await rejectInvitation(id);
    } catch (err) {
      console.error(err);
      setError("No fue posible rechazar la invitación");
    }
  }

  return { invitations, error, handleAccept, handleReject };
}
