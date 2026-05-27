import { Router } from "express";
import pool from "../db.js";
import { requireAuth } from "../middleware/auth.js";
import {
  ensureActiveChallenges,
  updateChallenges,
} from "../services/pointEngine.js";

const router = Router();

// ─── Puntos ────────────────────────────────────────────────────────────────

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

// ─── Badges ────────────────────────────────────────────────────────────────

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

// ─── Challenges ────────────────────────────────────────────────────────────

// POST /api/me/challenges/ensure — crea instancias activas faltantes (idempotente).
// Llamado por el dashboardLoader al inicio.
router.post("/challenges/ensure", requireAuth, async (req, res) => {
  try {
    await ensureActiveChallenges(req.user.id);
    return res.json({ ok: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error al asegurar retos" });
  }
});

// GET /api/me/challenges — retos activos + completados de la última semana
router.get("/challenges", requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT uc.id, uc.progress, uc.target, uc.completed,
              uc.started_at  AS "startedAt",
              uc.expires_at  AS "expiresAt",
              uc.completed_at AS "completedAt",
              c.code, c.title, c.description, c.type, c.points,
              c.criteria
       FROM user_challenges uc
       INNER JOIN challenges c ON c.id = uc.challenge_id
       WHERE uc.user_id = $1
         AND (
           (uc.completed = false AND uc.expires_at > NOW())
           OR (uc.completed = true AND uc.completed_at > NOW() - INTERVAL '7 days')
         )
       ORDER BY uc.completed ASC, uc.expires_at ASC`,
      [req.user.id],
    );
    return res.json(result.rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error al cargar retos" });
  }
});

// POST /api/me/track/group-view — dispara progress en daily_check_group
router.post("/track/group-view", requireAuth, async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const newChallenges = await updateChallenges(
      req.user.id,
      "group_view",
      client,
    );
    let newTotalPoints = null;
    if (newChallenges.length > 0) {
      const fresh = await client.query(
        `SELECT total_points AS "totalPoints" FROM users WHERE id = $1`,
        [req.user.id],
      );
      newTotalPoints = fresh.rows[0]?.totalPoints ?? null;
    }
    await client.query("COMMIT");
    return res.json({ newChallenges, newTotalPoints });
  } catch (err) {
    try { await client.query("ROLLBACK"); } catch {}
    console.error(err);
    return res.status(500).json({ message: "Error al registrar visita" });
  } finally {
    client.release();
  }
});

// ─── Leaderboard ───────────────────────────────────────────────────────────

// GET /api/me/leaderboard — top 10 del grupo del usuario por total_points.
// Si el usuario está en varios grupos, usa el primero (created_at más viejo).
// Si no está en ningún grupo, devuelve [] (no hay leaderboard).
router.get("/leaderboard", requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      `WITH my_group AS (
         SELECT group_id
         FROM group_members
         WHERE user_id = $1
         ORDER BY group_id ASC
         LIMIT 1
       )
       SELECT u.id, u.name, u.username, u.profile_img,
              u.total_points AS "totalPoints",
              u.current_streak AS "currentStreak",
              (u.id = $1) AS "isMe"
       FROM group_members gm
       INNER JOIN users u ON u.id = gm.user_id
       WHERE gm.group_id = (SELECT group_id FROM my_group)
         AND u.role = 'student'
       ORDER BY u.total_points DESC, u.id ASC
       LIMIT 10`,
      [req.user.id],
    );
    return res.json(result.rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error al cargar leaderboard" });
  }
});

export default router;
