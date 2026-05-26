import { Router } from "express";
import pool from "../db.js";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/requireRole.js";
import { evaluateBadges } from "../services/pointEngine.js";

const router = Router();

async function verifyInvitationSender(invitationId, userId, role) {
  if (role === "admin") return true;
  const result = await pool.query(
    `SELECT id FROM group_invitations WHERE id = $1 AND invited_by = $2`,
    [invitationId, userId],
  );
  return result.rows.length > 0;
}

// POST / — create an invitation (admin or teacher)
// Body: { email, groupId }
// Looks up the user by email. Fails if not registered, already a member,
// or a pending invitation already exists.
router.post(
  "/",
  requireAuth,
  requireRole("admin", "teacher"),
  async (req, res) => {
    const { email, groupId } = req.body;
    try {
      const userResult = await pool.query(
        `SELECT id FROM users WHERE email = $1`,
        [email],
      );
      if (userResult.rows.length === 0) {
        return res
          .status(404)
          .json({ message: "Usuario no encontrado en EcoAcademy" });
      }

      const inviteeId = userResult.rows[0].id;

      const memberCheck = await pool.query(
        `SELECT 1 FROM group_members WHERE user_id = $1 AND group_id = $2`,
        [inviteeId, groupId],
      );
      if (memberCheck.rows.length > 0) {
        return res
          .status(409)
          .json({ message: "El usuario ya es miembro del grupo" });
      }

      // Check whether a prior invitation already exists (any status).
      const existingResult = await pool.query(
        `SELECT id, status FROM group_invitations WHERE group_id = $1 AND invitee_id = $2`,
        [groupId, inviteeId],
      );

      let result;
      if (existingResult.rows.length > 0) {
        const { id: existingId, status } = existingResult.rows[0];

        if (status === "pending") {
          return res
            .status(409)
            .json({
              message: "Este usuario ya tiene una invitación pendiente",
            });
        }
        // 'cancelled' or 'rejected' — reopen the invitation.
        result = await pool.query(
          `UPDATE group_invitations
         SET status = 'pending', invited_by = $1, created_at = NOW()
         WHERE id = $2
         RETURNING *`,
          [req.user.id, existingId],
        );
      } else {
        result = await pool.query(
          `INSERT INTO group_invitations (group_id, invited_by, invitee_id, status)
         VALUES ($1, $2, $3, 'pending')
         RETURNING *`,
          [groupId, req.user.id, inviteeId],
        );
      }

      return res.status(201).json(result.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Error al enviar invitación" });
    }
  },
);

// GET /pending — pending invitations for the logged-in student
router.get("/pending", requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         gi.id          AS invitation_id,
         gi.status,
         gi.created_at,
         g.name         AS group_name,
         u.name         AS inviter_name
       FROM group_invitations gi
       INNER JOIN groups g ON gi.group_id = g.id
       INNER JOIN users  u ON gi.invited_by = u.id
       WHERE gi.invitee_id = $1
         AND gi.status = 'pending'
       ORDER BY gi.created_at DESC`,
      [req.user.id],
    );
    return res.json(result.rows);
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "Error al obtener invitaciones pendientes" });
  }
});

// PATCH /:id/accept — student accepts their invitation
// Uses a transaction: updates status, inserts member, enrolls in group courses.
router.patch("/:id/accept", requireAuth, async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const invResult = await client.query(
      `SELECT * FROM group_invitations WHERE id = $1`,
      [req.params.id],
    );
    if (invResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ message: "Invitación no encontrada" });
    }

    const invitation = invResult.rows[0];

    if (
      invitation.invitee_id !== req.user.id ||
      invitation.status !== "pending"
    ) {
      await client.query("ROLLBACK");
      return res
        .status(403)
        .json({ message: "La invitación no está disponible" });
    }

    await client.query(
      `UPDATE group_invitations SET status = 'accepted' WHERE id = $1`,
      [req.params.id],
    );

    // Auto-join the user to the group's organization if they aren't already a member.
    // Accepting a group invitation implies the inviter (teacher/admin) considers
    // the user part of their organization.
    const orgResult = await client.query(
      `SELECT organization_id FROM groups WHERE id = $1`,
      [invitation.group_id],
    );
    if (orgResult.rows.length > 0) {
      await client.query(
        `INSERT INTO organization_members (user_id, organization_id, role)
         VALUES ($1, $2, 'student')
         ON CONFLICT DO NOTHING`,
        [req.user.id, orgResult.rows[0].organization_id],
      );
    }

    await client.query(
      `INSERT INTO group_members (group_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
      [invitation.group_id, req.user.id],
    );

    const coursesResult = await client.query(
      `SELECT course_id FROM group_courses WHERE group_id = $1`,
      [invitation.group_id],
    );
    for (const { course_id } of coursesResult.rows) {
      await client.query(
        `INSERT INTO enrollments (user_id, course_id, enrollment_type)
         VALUES ($1, $2, 'assigned')
         ON CONFLICT (user_id, course_id) DO NOTHING`,
        [req.user.id, course_id],
      );
    }

    await evaluateBadges(req.user.id, client);

    await client.query("COMMIT");
    return res.json({ message: "Invitación aceptada y cursos asignados" });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error(err);
    res.status(500).json({ message: "Error al aceptar invitación" });
  } finally {
    client.release();
  }
});

// PATCH /:id/reject — student rejects their invitation
router.patch("/:id/reject", requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      `UPDATE group_invitations
       SET status = 'rejected'
       WHERE id = $1 AND invitee_id = $2 AND status = 'pending'
       RETURNING *`,
      [req.params.id, req.user.id],
    );
    if (result.rows.length === 0) {
      return res
        .status(404)
        .json({ message: "Invitación no encontrada o no disponible" });
    }
    return res.json({ message: "Invitación rechazada" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al rechazar invitación" });
  }
});

// DELETE /:id — teacher/admin cancels a pending invitation they sent
router.delete(
  "/:id",
  requireAuth,
  requireRole("admin", "teacher"),
  async (req, res) => {
    try {
      const owned = await verifyInvitationSender(
        req.params.id,
        req.user.id,
        req.user.role,
      );
      if (!owned) {
        return res
          .status(403)
          .json({
            message: "No tienes autorización para cancelar esta invitación",
          });
      }
      const result = await pool.query(
        `UPDATE group_invitations SET status = 'cancelled' WHERE id = $1 AND status = 'pending' RETURNING *`,
        [req.params.id],
      );
      if (result.rows.length === 0) {
        return res
          .status(404)
          .json({ message: "Invitación no encontrada o ya procesada" });
      }
      return res.json({ message: "Invitación cancelada" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Error al cancelar invitación" });
    }
  },
);

export default router;
