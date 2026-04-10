import { Router } from "express";
import pool from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

// GET /api/courses — public, no auth required
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT c.*, COUNT(cl.lesson_id)::integer AS total_lessons
       FROM courses c
       LEFT JOIN course_lessons cl ON cl.course_id = c.id
       GROUP BY c.id
       ORDER BY c.created_at DESC`,
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al cargar cursos" });
  }
});

// GET /api/courses/:id
router.get("/:id", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, title, description, image_url AS "imageUrl", author, hours FROM courses WHERE id = $1`,
      [req.params.id],
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Curso no encontrado" });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al cargar el curso" });
  }
});

router.get("/:id/lessons", requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT l.id, l.category, l.lesson_content AS "lessonContent", cl.numeric_order FROM lessons l JOIN course_lessons cl ON cl.lesson_id = l.id WHERE cl.course_id = $1 ORDER BY cl.numeric_order ASC`,
      [req.params.id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Lecciones no encontradas" });
    }
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al cargar lecciones" });
  }
});

export default router;
