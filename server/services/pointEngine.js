import pool from "../db.js";

// Catálogo de puntos por tipo de evento.
const POINT_VALUES = {
  lesson_completion: 10,
  quiz_passed: 25,
  course_completed: 100,
};

// Mapeo de eventType → valor que se guarda en point_events.source_type.
const SOURCE_TYPES = {
  lesson_completion: "lesson",
  quiz_passed: "quiz",
  course_completed: "course",
  badge_earned: "badge",
  challenge_completed: "challenge",
};

/**
 * Otorga puntos a un usuario y actualiza su streak en una operación atómica.
 *
 * - Si `client` se pasa, se asume que el caller ya está en una transacción.
 * - Si NO se pasa, esta función maneja BEGIN/COMMIT/ROLLBACK/release.
 *
 * @returns { points, totalPoints, currentStreak }
 */
export async function awardPoints({
  userId,
  eventType,
  sourceId = null,
  customPoints,
  client,
}) {
  const points = customPoints ?? POINT_VALUES[eventType];
  const sourceType = SOURCE_TYPES[eventType];

  if (!points || !sourceType) {
    throw new Error(`Tipo de evento no soportado: ${eventType}`);
  }

  const ownsTransaction = !client;
  const conn = client ?? (await pool.connect());

  try {
    if (ownsTransaction) await conn.query("BEGIN");

    await conn.query(
      `INSERT INTO point_events (user_id, source_type, source_id, points)
       VALUES ($1, $2, $3, $4)`,
      [userId, sourceType, sourceId, points],
    );

    const result = await conn.query(
      `UPDATE users
       SET total_points       = total_points + $1,
           current_streak     = CASE
             WHEN last_activity_date = CURRENT_DATE THEN current_streak
             WHEN last_activity_date = CURRENT_DATE - INTERVAL '1 day' THEN current_streak + 1
             ELSE 1
           END,
           longest_streak     = GREATEST(longest_streak, CASE
             WHEN last_activity_date = CURRENT_DATE THEN current_streak
             WHEN last_activity_date = CURRENT_DATE - INTERVAL '1 day' THEN current_streak + 1
             ELSE 1
           END),
           last_activity_date = CURRENT_DATE
       WHERE id = $2
       RETURNING total_points AS "totalPoints", current_streak AS "currentStreak"`,
      [points, userId],
    );

    if (result.rows.length === 0) {
      throw new Error(`Usuario ${userId} no encontrado al otorgar puntos`);
    }

    if (ownsTransaction) await conn.query("COMMIT");

    return {
      points,
      totalPoints: result.rows[0].totalPoints,
      currentStreak: result.rows[0].currentStreak,
    };
  } catch (err) {
    if (ownsTransaction) {
      try {
        await conn.query("ROLLBACK");
      } catch {
        // swallow — ya estamos manejando un error anterior
      }
    }
    throw err;
  } finally {
    if (ownsTransaction) conn.release();
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// EVALUACIÓN DE BADGES
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Evalúa si el usuario desbloqueó algún badge nuevo. Por cada match:
 *   - INSERT en user_badges
 *   - awardPoints(badge_earned) con los puntos del badge
 *
 * Soporta dos modos:
 *   - Con `client` (anidada): ejecuta sin BEGIN/COMMIT, comparte transacción.
 *   - Sin `client` (standalone): maneja su propia transacción.
 *
 * Importante: en mode anidado, se debe llamar DESPUÉS de awardPoints porque
 * los criteria que dependen de streak/total_points necesitan ver los UPDATEs
 * más recientes (visibles solo dentro de la misma transacción).
 *
 * @returns array de badges recién ganados: [{ code, name, points }]
 */
export async function evaluateBadges(userId, client) {
  const ownsTransaction = !client;
  const conn = client ?? (await pool.connect());

  try {
    if (ownsTransaction) await conn.query("BEGIN");

    // Trae todos los badges del catálogo que el usuario aún NO tiene.
    const candidates = await conn.query(
      `SELECT b.*
       FROM badges b
       WHERE NOT EXISTS (
         SELECT 1 FROM user_badges ub
         WHERE ub.badge_id = b.id AND ub.user_id = $1
       )`,
      [userId],
    );

    const earned = [];

    for (const badge of candidates.rows) {
      const passes = await evaluateCriteria(conn, userId, badge.criteria);
      if (!passes) continue;

      // Race-safe: solo otorgamos puntos si el INSERT realmente sucedió.
      // Si otro flujo concurrente ya insertó este badge, ON CONFLICT no
      // retorna filas y saltamos el awardPoints (sino duplicaríamos puntos).
      const ins = await conn.query(
        `INSERT INTO user_badges (user_id, badge_id) VALUES ($1, $2)
         ON CONFLICT DO NOTHING
         RETURNING badge_id`,
        [userId, badge.id],
      );
      if (ins.rows.length === 0) continue;

      await awardPoints({
        userId,
        eventType: "badge_earned",
        sourceId: badge.id,
        customPoints: badge.points,
        client: conn,
      });

      earned.push({
        code: badge.code,
        name: badge.name,
        points: badge.points,
      });
    }

    if (ownsTransaction) await conn.query("COMMIT");

    return earned;
  } catch (err) {
    if (ownsTransaction) {
      try {
        await conn.query("ROLLBACK");
      } catch {
        // swallow
      }
    }
    // No re-lanzar para que un fallo en badges no rompa la operación del caller.
    // En modo anidado, esto significa que el caller decide qué hacer con el error.
    console.error("Error en evaluateBadges:", err);
    return [];
  } finally {
    if (ownsTransaction) conn.release();
  }
}

/**
 * Evalúa un criterio individual contra el estado del usuario.
 * Cada `kind` se evalúa con su propio bloque para evitar shadowing
 * de variables.
 */
async function evaluateCriteria(conn, userId, criteria) {
  if (!criteria || !criteria.kind) return false;

  switch (criteria.kind) {
    case "course_enrollments_count": {
      const { rows } = await conn.query(
        `SELECT COUNT(*)::int AS n FROM enrollments WHERE user_id = $1`,
        [userId],
      );
      return rows[0].n >= criteria.count;
    }

    case "course_completions_count": {
      const { rows } = await conn.query(
        `SELECT COUNT(*)::int AS n
         FROM enrollments
         WHERE user_id = $1 AND completed = true`,
        [userId],
      );
      return rows[0].n >= criteria.count;
    }

    case "profile_complete": {
      const { rows } = await conn.query(
        `SELECT (
           profile_img IS NOT NULL
           AND profile_img <> ''
           AND school IS NOT NULL
           AND school <> ''
         ) AS pass
         FROM users WHERE id = $1`,
        [userId],
      );
      return rows[0]?.pass === true;
    }

    case "diagnostic_taken": {
      const { rows } = await conn.query(
        `SELECT has_taken_diagnostic AS pass FROM users WHERE id = $1`,
        [userId],
      );
      return rows[0]?.pass === true;
    }

    case "longest_streak_min": {
      const { rows } = await conn.query(
        `SELECT (longest_streak >= $1) AS pass FROM users WHERE id = $2`,
        [criteria.days, userId],
      );
      return rows[0]?.pass === true;
    }

    case "all_courses_in_category": {
      // Tiene que existir al menos 1 curso publicado en la categoría
      // y el usuario debe haber completado todos los publicados.
      const { rows } = await conn.query(
        `SELECT
           (SELECT COUNT(*) FROM courses
            WHERE category = $1 AND is_published = true) AS total,
           (SELECT COUNT(*) FROM enrollments e
            INNER JOIN courses c ON c.id = e.course_id
            WHERE e.user_id = $2
              AND e.completed = true
              AND c.category = $1
              AND c.is_published = true) AS done`,
        [criteria.category, userId],
      );
      const total = Number(rows[0].total);
      const done = Number(rows[0].done);
      return total > 0 && done >= total;
    }

    case "group_membership": {
      const { rows } = await conn.query(
        `SELECT EXISTS (
           SELECT 1 FROM group_members WHERE user_id = $1
         ) AS pass`,
        [userId],
      );
      return rows[0]?.pass === true;
    }

    case "assigned_course_completed": {
      const { rows } = await conn.query(
        `SELECT EXISTS (
           SELECT 1 FROM enrollments
           WHERE user_id = $1
             AND enrollment_type = 'assigned'
             AND completed = true
         ) AS pass`,
        [userId],
      );
      return rows[0]?.pass === true;
    }

    case "user_id_max": {
      return userId <= criteria.max;
    }

    // perfect_5, correct_100 → requieren tracking de score por quiz/pregunta
    // que no se captura aún. Quedan en catálogo como "no implementable".
    default:
      return false;
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// CHALLENGES (Phase 3 + 4)
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Crea instancias activas de retos que el usuario no tiene aún.
 * Idempotente — llamar repetido es seguro (NOT EXISTS previene duplicados).
 *
 * - Daily: ventana = fin del día actual (server time)
 * - Weekly: ventana = fin del domingo de esta semana ISO
 * - Seasonal: solo si NOW() está dentro de starts_at/ends_at del catálogo
 */
export async function ensureActiveChallenges(userId, client) {
  const ownsTransaction = !client;
  const conn = client ?? (await pool.connect());

  try {
    if (ownsTransaction) await conn.query("BEGIN");

    // Daily: instancias diarias (1 por challenge.id si no hay activa)
    await conn.query(
      `INSERT INTO user_challenges (user_id, challenge_id, target, expires_at)
       SELECT $1, c.id, c.target,
              DATE_TRUNC('day', NOW()) + INTERVAL '1 day' - INTERVAL '1 second'
       FROM challenges c
       WHERE c.type = 'daily' AND c.is_active = true
         AND NOT EXISTS (
           SELECT 1 FROM user_challenges uc
           WHERE uc.user_id = $1
             AND uc.challenge_id = c.id
             AND uc.expires_at > NOW()
         )`,
      [userId],
    );

    // Weekly: fin del domingo de esta semana ISO
    await conn.query(
      `INSERT INTO user_challenges (user_id, challenge_id, target, expires_at)
       SELECT $1, c.id, c.target,
              DATE_TRUNC('week', NOW()) + INTERVAL '7 days' - INTERVAL '1 second'
       FROM challenges c
       WHERE c.type = 'weekly' AND c.is_active = true
         AND NOT EXISTS (
           SELECT 1 FROM user_challenges uc
           WHERE uc.user_id = $1
             AND uc.challenge_id = c.id
             AND uc.expires_at > NOW()
         )`,
      [userId],
    );

    // Seasonal: solo dentro de la ventana del catálogo, una vez por temporada
    await conn.query(
      `INSERT INTO user_challenges (user_id, challenge_id, target, expires_at)
       SELECT $1, c.id, c.target, c.ends_at
       FROM challenges c
       WHERE c.type = 'seasonal'
         AND c.is_active = true
         AND c.starts_at <= NOW()
         AND c.ends_at   > NOW()
         AND NOT EXISTS (
           SELECT 1 FROM user_challenges uc
           WHERE uc.user_id = $1
             AND uc.challenge_id = c.id
             AND uc.expires_at >= c.ends_at
         )`,
      [userId],
    );

    if (ownsTransaction) await conn.query("COMMIT");
  } catch (err) {
    if (ownsTransaction) {
      try { await conn.query("ROLLBACK"); } catch {}
    }
    console.error("Error en ensureActiveChallenges:", err);
  } finally {
    if (ownsTransaction) conn.release();
  }
}

/**
 * Incrementa el progreso de los retos activos del usuario según un evento.
 *
 * @param eventType — 'lesson_completion' | 'quiz_passed' | 'course_completed' | 'group_view'
 * @param opts.courseCategory — necesario cuando eventType=course_completed para retos
 *                              con kind='category_completed'
 * @param opts.pointsEarned — si > 0, también incrementa retos kind='points_total'
 *
 * @returns array de retos recién completados [{ code, title, points }]
 */
export async function updateChallenges(userId, eventType, client, opts = {}) {
  const { courseCategory, pointsEarned = 0 } = opts;

  // Traemos todos los retos activos en una query
  const active = await client.query(
    `SELECT uc.id, uc.progress, uc.target,
            c.criteria, c.points, c.code, c.title, c.type
     FROM user_challenges uc
     INNER JOIN challenges c ON c.id = uc.challenge_id
     WHERE uc.user_id = $1
       AND uc.completed = false
       AND uc.expires_at > NOW()`,
    [userId],
  );

  const completedChallenges = [];

  for (const ch of active.rows) {
    const kind = ch.criteria.kind;
    let delta = 0;

    // Match directo de eventType ↔ kind
    if (kind === eventType) {
      delta = 1;
    } else if (kind === "category_completed" && eventType === "course_completed") {
      // category_completed se dispara con course_completed pero filtra por categoría
      if (ch.criteria.category === courseCategory) delta = 1;
    } else if (kind === "points_total" && pointsEarned > 0) {
      // points_total acumula puntos en lugar de incrementar 1
      delta = pointsEarned;
    }

    if (delta === 0) continue;

    const newProgress = Math.min(ch.progress + delta, ch.target);
    const isCompleted = newProgress >= ch.target;

    if (isCompleted) {
      await client.query(
        `UPDATE user_challenges
         SET progress = $1, completed = true, completed_at = NOW()
         WHERE id = $2 AND completed = false`,
        [newProgress, ch.id],
      );
      // Otorga los puntos del reto
      await awardPoints({
        userId,
        eventType: "challenge_completed",
        sourceId: ch.id,
        customPoints: ch.points,
        client,
      });
      completedChallenges.push({
        code: ch.code,
        title: ch.title,
        points: ch.points,
      });
    } else {
      await client.query(
        `UPDATE user_challenges SET progress = $1 WHERE id = $2`,
        [newProgress, ch.id],
      );
    }
  }

  return completedChallenges;
}

/**
 * Caso especial: streak_min se completa cuando el streak actual alcanza el target.
 * Se llama después de awardPoints (cuando el streak puede haber cambiado).
 */
export async function checkStreakChallenges(userId, currentStreak, client) {
  if (!currentStreak || currentStreak < 1) return [];

  const active = await client.query(
    `SELECT uc.id, uc.target, c.points, c.code, c.title
     FROM user_challenges uc
     INNER JOIN challenges c ON c.id = uc.challenge_id
     WHERE uc.user_id = $1
       AND uc.completed = false
       AND uc.expires_at > NOW()
       AND c.criteria->>'kind' = 'streak_min'
       AND uc.target <= $2`,
    [userId, currentStreak],
  );

  const completed = [];
  for (const ch of active.rows) {
    await client.query(
      `UPDATE user_challenges
       SET progress = target, completed = true, completed_at = NOW()
       WHERE id = $1 AND completed = false`,
      [ch.id],
    );
    await awardPoints({
      userId,
      eventType: "challenge_completed",
      sourceId: ch.id,
      customPoints: ch.points,
      client,
    });
    completed.push({ code: ch.code, title: ch.title, points: ch.points });
  }
  return completed;
}

