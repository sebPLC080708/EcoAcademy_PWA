import { Router } from "express";
import pool from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.patch("/update/:courseId", requireAuth, async (req, res) => {
  const userId = req.user.id;
  const { courseId } = req.params;
  try {
    const firstResult = await pool.query(
      "SELECT COUNT(*) FROM course_lessons WHERE course_id = $1",
      [courseId],
    );
    const totalLessons = Number(firstResult.rows[0].count);
    const percentage = 100 / totalLessons;

    const result = await pool.query(
      `UPDATE enrollments
       SET progress = LEAST(progress + $1, 100)
       WHERE user_id = $2 AND course_id = $3
       RETURNING *`,
      [percentage, userId, courseId],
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

    // ON CONFLICT DO NOTHING → rows vacío si ya existía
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

router.get("/", requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT c.id, c.title, c.author, c.image_url, c.hours,
              e.progress, e.completed, e.enrolled_at,
              COUNT(cl.lesson_id)::integer AS total_lessons
       FROM enrollments e
       JOIN courses c ON c.id = e.course_id
       LEFT JOIN course_lessons cl ON cl.course_id = c.id
       WHERE e.user_id = $1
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

router.get("/check/:courseId", requireAuth, async (req, res) => {
  const userId = req.user.id;
  const { courseId } = req.params;
  try {
    const result = await pool.query(
      `SELECT * FROM enrollments WHERE user_id = $1 AND course_id = $2`,
      [userId, courseId],
    );
    if (result.rows.length === 0) {
      return res.json({ enrollmentStatus: false });
    }
    return res.json({ enrollmentStatus: true });
  } catch (err) {
    console.error(500);
    res.status(500).json({ message: "Error al cargar cursos inscritos" });
  }
});

export default router;
