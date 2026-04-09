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

export default router;
