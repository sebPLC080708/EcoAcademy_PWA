import { Router } from "express";
import pool from "../db.js";

const router = Router();

// GET /api/courses — public, no auth required
router.get("/", async (_req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, title, description, image_url AS img, author, hours FROM courses ORDER BY id',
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
      'SELECT id, title, description, image_url AS img, author, hours FROM courses WHERE id = $1',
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

export default router;
