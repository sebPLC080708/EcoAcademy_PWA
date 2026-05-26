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

// GET /api/me/badges — catálogo completo con flag earned por badge
router.get("/badges", requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT b.id, b.code, b.name, b.description, b.category, b.points,
              b.icon,
              (ub.badge_id IS NOT NULL) AS earned,
              ub.earned_at AS "earnedAt"
       FROM badges b
       LEFT JOIN user_badges ub
         ON b.id = ub.badge_id AND ub.user_id = $1
       ORDER BY earned DESC NULLS LAST, b.id ASC`,
      [req.user.id],
    );
    return res.json(result.rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error al obtener badges" });
  }
});

export default router;
