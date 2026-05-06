import { Router } from "express";
import pool from "../db.js";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/requireRole.js";

const router = Router();

async function verifyLessonOwnership(lessonId, userId, role) {
  if (role === "admin") return true;
  const result = await pool.query(
    "SELECT id FROM lessons WHERE id = $1 AND created_by = $2",
    [lessonId, userId],
  );
  return result.rows.length > 0;
}

// POST /api/lessons — create a new lesson (admin or teacher)
router.post(
  "/",
  requireAuth,
  requireRole("admin", "teacher"),
  async (req, res) => {
    const { category, lessonContent } = req.body;
    try {
      const result = await pool.query(
        `INSERT INTO lessons (category, lesson_content, created_by) VALUES ($1, $2, $3)
       RETURNING id, category, lesson_content AS "lessonContent", created_at`,
        [category, lessonContent, req.user.id],
      );
      res.status(201).json(result.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Error al crear lección" });
    }
  },
);

// GET /api/lessons — list all lessons for the course builder
router.get(
  "/",
  requireAuth,
  requireRole("admin", "teacher"),
  async (req, res) => {
    try {
      const result = await pool.query(
        `SELECT id, category, lesson_content AS "lessonContent", created_at
       FROM lessons
       ORDER BY created_at DESC`,
      );
      res.json(result.rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Error al obtener lecciones" });
    }
  },
);

router.get(
  "/my",
  requireAuth,
  requireRole("admin", "teacher"),
  async (req, res) => {
    try {
      const result = await pool.query(
        `SELECT id, category, lesson_content AS "lessonContent", created_at FROM lessons WHERE created_by = $1 ORDER BY created_at DESC`,
        [req.user.id],
      );
      res.json(result.rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Error al obtener lecciones" });
    }
  },
);

router.delete(
  "/:lessonId",
  requireAuth,
  requireRole("admin", "teacher"),
  async (req, res) => {
    try {
      if (
        !(await verifyLessonOwnership(
          req.params.lessonId,
          req.user.id,
          req.user.role,
        ))
      ) {
        return res.status(403).json({
          message: "No tienes autorizacion para modificar esta leccion",
        });
      }
      const result = await pool.query(
        `DELETE FROM lessons WHERE id = $1 RETURNING *`,
        [req.params.lessonId],
      );
      if (result.rows.length === 0) {
        return res.status(404).json({ message: "Lección no encontrada" });
      }
      res.json(result.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Error al borrar leccion" });
    }
  },
);

router.patch(
  "/:lessonId",
  requireAuth,
  requireRole("admin", "teacher"),
  async (req, res) => {
    const { category, lessonContent } = req.body;
    try {
      if (
        !(await verifyLessonOwnership(
          req.params.lessonId,
          req.user.id,
          req.user.role,
        ))
      ) {
        return res.status(403).json({
          message: "No tienes autorizacion para modificar esta leccion",
        });
      }
      const result = await pool.query(
        `UPDATE lessons SET category = $1, lesson_content = $2 WHERE id = $3
         RETURNING id, category, lesson_content AS "lessonContent", created_at`,
        [category, lessonContent, req.params.lessonId],
      );
      if (result.rows.length === 0) {
        return res.status(404).json({ message: "Lección no encontrada" });
      }
      res.json(result.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Error al actualizar leccion" });
    }
  },
);

export default router;
