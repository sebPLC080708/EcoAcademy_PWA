import { Router } from "express";
import {
  awardPoints,
  evaluateBadges,
  updateChallenges,
  checkStreakChallenges,
} from "../services/pointEngine.js";
import pool from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

// PATCH /update/:courseId — mark a lesson complete and recalculate progress.
// Otorga puntos en la misma transacción (idempotente vía ON CONFLICT).
router.patch("/update/:courseId", requireAuth, async (req, res) => {
  const userId = req.user.id;
  const { courseId } = req.params;
  const { lessonId } = req.body;

  if (!lessonId) {
    return res.status(400).json({ message: "lessonId requerido" });
  }

  const client = await pool.connect();
  let pointsAwarded = 0;
  let newTotalPoints = null;

  try {
    await client.query("BEGIN");

    // 1. Total de lecciones del curso
    const totalResult = await client.query(
      "SELECT COUNT(*)::int AS count FROM course_lessons WHERE course_id = $1",
      [courseId],
    );
    const totalLessons = totalResult.rows[0].count;

    if (totalLessons === 0) {
      await client.query("ROLLBACK");
      return res.status(400).json({ message: "El curso no tiene lecciones" });
    }

    // 2. Registrar completion (idempotente).
    // Si ya existía (rows vacío), NO se otorgan puntos — previene farmeo.
    const insertionResult = await client.query(
      `INSERT INTO lesson_completions (user_id, lesson_id, course_id)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, lesson_id, course_id) DO NOTHING
       RETURNING id`,
      [userId, lessonId, courseId],
    );
    const wasFirstCompletion = insertionResult.rows.length > 0;

    // 3. Otorgar puntos solo si fue la primera vez que se completa esta lección
    let lessonEventType = null;
    let lastCurrentStreak = null;
    if (wasFirstCompletion) {
      const categoryQuery = await client.query(
        `SELECT category FROM lessons WHERE id = $1`,
        [lessonId],
      );
      const category = categoryQuery.rows[0]?.category;
      lessonEventType =
        category === "quiz" ? "quiz_passed" : "lesson_completion";

      const lessonAward = await awardPoints({
        userId,
        eventType: lessonEventType,
        sourceId: Number(lessonId),
        client,
      });
      pointsAwarded += lessonAward.points;
      newTotalPoints = lessonAward.totalPoints;
      lastCurrentStreak = lessonAward.currentStreak;
    }

    // 4. Recalcular progreso del curso
    const completedResult = await client.query(
      `SELECT COUNT(*)::int AS count FROM lesson_completions
       WHERE user_id = $1 AND course_id = $2`,
      [userId, courseId],
    );
    const completedLessons = completedResult.rows[0].count;
    const progress = Math.min(
      Math.round((completedLessons / totalLessons) * 100),
      100,
    );
    const completed = progress >= 100;

    // 5a. Capturar estado ANTES del UPDATE.
    // OJO: RETURNING en PostgreSQL evalúa expresiones con los valores
    // POST-UPDATE (no soporta OLD.* como Oracle). Si pones `(NOT completed)`
    // en el RETURNING después de SET completed = true, obtienes false siempre.
    // Por eso hacemos un SELECT explícito previo.
    const beforeUpdate = await client.query(
      `SELECT completed FROM enrollments WHERE user_id = $1 AND course_id = $2`,
      [userId, courseId],
    );
    if (beforeUpdate.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ message: "Inscripción no encontrada" });
    }
    const wasNotCompletedBefore = beforeUpdate.rows[0].completed === false;

    // 5b. Persistir nuevo progreso
    await client.query(
      `UPDATE enrollments
       SET progress = $1, completed = $2
       WHERE user_id = $3 AND course_id = $4`,
      [progress, completed, userId, courseId],
    );

    // 6. Bonus por terminar curso — solo en la transición false→true real.
    let courseCategory = null;
    if (completed && wasNotCompletedBefore && wasFirstCompletion) {
      const courseAward = await awardPoints({
        userId,
        eventType: "course_completed",
        sourceId: Number(courseId),
        client,
      });
      pointsAwarded += courseAward.points;
      newTotalPoints = courseAward.totalPoints;
      lastCurrentStreak = courseAward.currentStreak;

      // Capturar categoría para category_completed challenges
      const catQuery = await client.query(
        `SELECT category FROM courses WHERE id = $1`,
        [courseId],
      );
      courseCategory = catQuery.rows[0]?.category;
    }

    // 7. Actualizar retos (challenges)
    const newChallenges = [];

    if (lessonEventType) {
      // Incrementa retos diarios/semanales que matchean el evento
      const completedCh = await updateChallenges(
        userId,
        lessonEventType,
        client,
        { pointsEarned: 0 },
      );
      newChallenges.push(...completedCh);
    }

    if (completed && wasNotCompletedBefore && wasFirstCompletion) {
      // weekly_1_course, seasonal_earth_day, seasonal_category_completed
      const completedCh = await updateChallenges(
        userId,
        "course_completed",
        client,
        { courseCategory, pointsEarned: 0 },
      );
      newChallenges.push(...completedCh);
    }

    // Acumular puntos en weekly_200_points (kind=points_total)
    if (pointsAwarded > 0) {
      const completedCh = await updateChallenges(userId, "points_total", client, {
        pointsEarned: pointsAwarded,
      });
      newChallenges.push(...completedCh);
    }

    // Verificar streak_min challenges si el streak cambió
    if (lastCurrentStreak != null) {
      const completedCh = await checkStreakChallenges(
        userId,
        lastCurrentStreak,
        client,
      );
      newChallenges.push(...completedCh);
    }

    // 8. Evaluar badges al final — ve streaks/totals/completions actualizados
    const newBadges = await evaluateBadges(userId, client);

    // 9. Refrescar total final si algo nuevo otorgó puntos
    if (newChallenges.length > 0 || newBadges.length > 0) {
      const challengePoints = newChallenges.reduce((s, c) => s + c.points, 0);
      const badgePoints = newBadges.reduce((s, b) => s + b.points, 0);
      pointsAwarded += challengePoints + badgePoints;
      const fresh = await client.query(
        `SELECT total_points AS "totalPoints" FROM users WHERE id = $1`,
        [userId],
      );
      newTotalPoints = fresh.rows[0]?.totalPoints ?? newTotalPoints;
    }

    await client.query("COMMIT");

    return res.json({
      progress,
      completed,
      pointsAwarded,
      newTotalPoints,
      newCurrentStreak: lastCurrentStreak,
      newBadges,
      newChallenges,
    });
  } catch (err) {
    try {
      await client.query("ROLLBACK");
    } catch {
      // ya manejamos el error original
    }
    console.error(err);
    return res.status(500).json({ message: "Error al actualizar progreso" });
  } finally {
    client.release();
  }
});

// GET /completed-lessons/:courseId — IDs of lessons the user has completed in a course
router.get("/completed-lessons/:courseId", requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT lesson_id FROM lesson_completions
       WHERE user_id = $1 AND course_id = $2`,
      [req.user.id, req.params.courseId],
    );
    res.json(result.rows.map((r) => r.lesson_id));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al obtener lecciones completadas" });
  }
});

// POST / — self-enroll in a course
router.post("/", requireAuth, async (req, res) => {
  const userId = req.user.id;
  const { courseId } = req.body;

  if (!courseId) {
    return res.status(400).json({ message: "courseId requerido" });
  }

  try {
    const result = await pool.query(
      `INSERT INTO enrollments (user_id, course_id, enrollment_type)
       VALUES ($1, $2, 'self')
       ON CONFLICT (user_id, course_id) DO NOTHING
       RETURNING *`,
      [userId, courseId],
    );

    if (result.rows.length === 0) {
      return res
        .status(200)
        .json({ message: "Ya estás inscrito en este curso" });
    }

    // Evalúa badges (first_enrollment). evaluateBadges maneja su propia
    // transacción cuando no se pasa client.
    const newBadges = await evaluateBadges(userId);

    res.status(201).json({ ...result.rows[0], newBadges });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al inscribirse" });
  }
});

// GET / — enrolled courses for the current user with progress
router.get("/", requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT c.id, c.title, c.level, c.category, c.author, c.image_url AS "imageUrl", c.hours,
              e.progress, e.completed, e.enrolled_at,
              COUNT(cl.lesson_id)::integer AS total_lessons
       FROM enrollments e
       JOIN courses c ON c.id = e.course_id
       LEFT JOIN course_lessons cl ON cl.course_id = c.id
       WHERE e.user_id = $1 AND c.is_published = true
       GROUP BY c.id, e.progress, e.completed, e.enrolled_at
       ORDER BY c.id ASC`,
      [req.user.id],
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al cargar cursos inscritos" });
  }
});

// GET /check/:courseId — check if user is enrolled in a course
router.get("/check/:courseId", requireAuth, async (req, res) => {
  const userId = req.user.id;
  const { courseId } = req.params;
  try {
    const result = await pool.query(
      `SELECT * FROM enrollments WHERE user_id = $1 AND course_id = $2`,
      [userId, courseId],
    );
    return res.json({ enrollmentStatus: result.rows.length > 0 });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al verificar inscripción" });
  }
});

export default router;
