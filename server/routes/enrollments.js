import { Router } from "express";
import pool from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

// PATCH /update/:courseId — mark a lesson complete and recalculate progress
router.patch("/update/:courseId", requireAuth, async (req, res) => {
  const userId = req.user.id;
  const { courseId } = req.params;
  const { lessonId } = req.body;

  if (!lessonId) {
    return res.status(400).json({ message: "lessonId requerido" });
  }

  try {
    // 1. Count total lessons for this course
    const totalResult = await pool.query(
      "SELECT COUNT(*) FROM course_lessons WHERE course_id = $1",
      [courseId],
    );
    const totalLessons = Number(totalResult.rows[0].count);

    if (totalLessons === 0) {
      return res.status(400).json({ message: "El curso no tiene lecciones" });
    }

    // 2. Record completion (idempotent — ON CONFLICT DO NOTHING)
    await pool.query(
      `INSERT INTO lesson_completions (user_id, lesson_id, course_id)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, lesson_id, course_id) DO NOTHING`,
      [userId, lessonId, courseId],
    );

    // 3. Count how many distinct lessons the user has now completed in this course
    const completedResult = await pool.query(
      `SELECT COUNT(*) FROM lesson_completions
       WHERE user_id = $1 AND course_id = $2`,
      [userId, courseId],
    );
    const completedLessons = Number(completedResult.rows[0].count);

    // 4. Recalculate progress and completion status
    const progress = Math.min(
      Math.round((completedLessons / totalLessons) * 100),
      100,
    );
    const completed = progress >= 100;

    // 5. Persist to enrollment
    const result = await pool.query(
      `UPDATE enrollments
       SET progress = $1, completed = $2
       WHERE user_id = $3 AND course_id = $4
       RETURNING *`,
      [progress, completed, userId, courseId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Inscripción no encontrada" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al actualizar progreso" });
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

    res.status(201).json(result.rows[0]);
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
