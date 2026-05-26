import { Router } from "express";
import pool from "../db.js";
import { evaluateBadges } from "../services/pointEngine.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/", requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, statement, options, category FROM diagnostic_questions`,
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Preguntas no encontradas" });
    }
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error al cargar preguntas" });
  }
});

router.get("/recommended/:category", requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, title, description, image_url AS "imageUrl", author, hours, level, category FROM courses WHERE category = $1 AND is_published = true`,
      [req.params.category],
    );
    if (result.rows.length === 0) {
      return res.json(null);
    }
    return res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error al recomendar cursos" });
  }
});

router.patch("/", requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      `UPDATE users SET has_taken_diagnostic = true WHERE id = $1 RETURNING *`,
      [req.user.id],
    );
    if (result.rows.length === 0) {
      return res.json(null);
    }

    // Puede desbloquear diagnostic_taken. Standalone tx.
    await evaluateBadges(req.user.id);

    // Refresca total_points para que el Header se actualice sin recarga.
    const fresh = await pool.query(
      `SELECT total_points FROM users WHERE id = $1`,
      [req.user.id],
    );
    return res.json({
      ...result.rows[0],
      totalPoints: fresh.rows[0]?.total_points ?? null,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error al completar diagnostico" });
  }
});

export default router;
