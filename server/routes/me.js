import { Router } from "express";
import pool from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

// GET /api/me/points — puntos, racha y últimos 5 eventos del usuario actual.
router.get("/points", requireAuth, async (req, res) => {
  try {
    const [userResult, eventsResult] = await Promise.all([
      pool.query(
        `SELECT total_points       AS "totalPoints",
                current_streak     AS "currentStreak",
                longest_streak     AS "longestStreak",
                last_activity_date AS "lastActivityDate"
         FROM users WHERE id = $1`,
        [req.user.id],
      ),
      pool.query(
        `SELECT source_type AS "sourceType",
                source_id   AS "sourceId",
                points,
                created_at  AS "createdAt"
         FROM point_events
         WHERE user_id = $1
         ORDER BY created_at DESC
         LIMIT 5`,
        [req.user.id],
      ),
    ]);

    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    return res.json({
      ...userResult.rows[0],
      recentEvents: eventsResult.rows,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error al cargar puntos" });
  }
});

export default router;
