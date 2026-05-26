import { json, Router } from "express";
import bcrypt from "bcryptjs";
import pool from "../db.js";
import { evaluateBadges } from "../services/pointEngine.js";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/requireRole.js";

const router = Router();

// Fields a user is allowed to update on their own profile.
// Anything NOT in this set is silently ignored — users cannot escalate their
// own role, change their id, or overwrite their password through this endpoint.
const ALLOWED_UPDATE_FIELDS = new Set([
  "name",
  "username",
  "school",
  "profile_img",
  "email",
]);

// GET /api/user/profile — requires valid JWT
router.get("/profile", requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, name, username, email, role, school, profile_img, has_taken_diagnostic, total_points, current_streak, longest_streak, last_activity_date FROM users WHERE id = $1",
      [req.user.id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al cargar el perfil" });
  }
});

router.get(
  "/by-email/:email",
  requireAuth,
  requireRole("admin", "teacher"),
  async (req, res) => {
    try {
      const result = await pool.query(
        "SELECT id, name, username, email FROM users WHERE email = $1",
        [req.params.email],
      );
      if (result.rows.length === 0) {
        return res.status(404).json({ message: "Usuario no encontrado" });
      }
      res.json(result.rows[0]);
    } catch (err) {
      res.status(500).json({ message: "Error" });
    }
  },
);

// PUT /api/user/profile — requires valid JWT
router.put("/profile", requireAuth, async (req, res) => {
  try {
    // Only keep fields the user is allowed to change
    const safeFields = Object.keys(req.body).filter((f) =>
      ALLOWED_UPDATE_FIELDS.has(f),
    );

    if (safeFields.length === 0) {
      return res.status(400).json({ message: "No hay campos para actualizar" });
    }

    // Build parameterized SET clause: "name = $1, school = $2"
    const setClause = safeFields
      .map((field, index) => `${field} = $${index + 1}`)
      .join(", ");

    const values = safeFields.map((f) => req.body[f]);
    values.push(req.user.id); // last placeholder is the WHERE id

    const result = await pool.query(
      `UPDATE users SET ${setClause} WHERE id = $${safeFields.length + 1}
       RETURNING id, name, username, email, role, school, profile_img`,
      values,
    );

    if (result.rows.length === 0) {
      return res.status(500).json({ message: "Error en base de datos" });
    }

    // Puede desbloquear profile_complete. Sin client → maneja su propia transacción.
    await evaluateBadges(req.user.id);

    return res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error al actualizar perfil" });
  }
});

// PUT /api/user/password — change own password.
// Requires the current password as proof of identity before updating.
router.put("/password", requireAuth, async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res
      .status(400)
      .json({ message: "Contraseña actual y nueva son requeridas" });
  }
  if (newPassword.length < 8) {
    return res.status(400).json({
      message: "La nueva contraseña debe tener al menos 8 caracteres",
    });
  }

  try {
    const result = await pool.query(
      "SELECT password FROM users WHERE id = $1",
      [req.user.id],
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    const match = await bcrypt.compare(
      currentPassword,
      result.rows[0].password,
    );
    if (!match) {
      return res.status(401).json({ message: "Contraseña actual incorrecta" });
    }

    const hashed = await bcrypt.hash(newPassword, 10);
    await pool.query("UPDATE users SET password = $1 WHERE id = $2", [
      hashed,
      req.user.id,
    ]);

    return res.json({ message: "Contraseña actualizada" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error al cambiar contraseña" });
  }
});

router.get("/diagnostic", requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT has_taken_diagnostic FROM users WHERE id = $1`,
      [req.user.id],
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }
    return res.json({
      has_taken_diagnostic: result.rows[0].has_taken_diagnostic,
    });
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json({ message: "Error al revisar estado del diagnostico" });
  }
});

router.get("/:id", requireAuth, async (req, res) => {
  const targetId = Number(req.params.id);
  if (!targetId) return res.status(400).json({ message: "ID inválido" });

  try {
    // Students can only view profiles of users who share a group with them.
    if (req.user.role === "student") {
      const shared = await pool.query(
        `SELECT 1 FROM group_members gm1
         INNER JOIN group_members gm2 ON gm1.group_id = gm2.group_id
         WHERE gm1.user_id = $1 AND gm2.user_id = $2`,
        [req.user.id, targetId],
      );
      if (shared.rows.length === 0) {
        return res
          .status(403)
          .json({ message: "No tienes acceso a este perfil" });
      }
    }

    const result = await pool.query(
      `SELECT id, name, username, role, school, profile_img
       FROM users WHERE id = $1`,
      [targetId],
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }
    return res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error al obtener usuario" });
  }
});

export default router;
