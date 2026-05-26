import pool from "../db.js";

// Catálogo de puntos por tipo de evento.
const POINT_VALUES = {
  lesson_completion: 10,
  quiz_passed: 25,
  course_completed: 100,
};

// Mapeo de eventType → valor que se guarda en point_events.source_type.
// Permite distinguir lectures/videos/quizzes en la auditoría sin acoplar.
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
 * - Si `client` se pasa, se asume que el caller ya está en una transacción
 *   (BEGIN/COMMIT son su responsabilidad). Aquí solo ejecutamos queries.
 * - Si NO se pasa client, hacemos checkout de uno propio y manejamos
 *   BEGIN/COMMIT/ROLLBACK/release internamente.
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
