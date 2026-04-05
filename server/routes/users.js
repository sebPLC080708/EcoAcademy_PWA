import { Router } from "express";
import pool from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

// GET /api/user/profile — requires valid JWT
router.get("/profile", requireAuth, async (req, res) => {
  try {
    // req.user.id comes from the decoded JWT payload set by requireAuth
    const result = await pool.query(
      'SELECT id, name, username, email, role, school, profile_img AS "profileImg" FROM users WHERE id = $1',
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

export default router;
