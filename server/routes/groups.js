import { Router } from "express";
import pool from "../db.js";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/requireRole.js";

const router = Router();

router.post("/", requireAuth, requireRole("admin"), async (req, res) => {
  const { name, organizationId } = req.body;

  try {
    const result = await pool.query(
      "INSERT INTO groups (name, organization_id, created_by) VALUES ($1, $2, $3) RETURNING *",
      [name, organizationId, req.user.id],
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erro al crear grupo" });
  }
});

router.get("/organization/:orgId", requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT g.*, COUNT(gm.user_id)::integer AS total_members FROM groups g LEFT JOIN group_members gm ON gm.group_id = g.id WHERE g.organization_id = $1 GROUP BY g.id ORDER BY g.created_at DESC`,
      [req.params.orgId],
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: "Error" });
  }
});

router.post(
  "/:groupId/members",
  requireAuth,
  requireRole("admin"),
  async (req, res) => {
    const { userId } = req.body;
    try {
      await pool.query(
        "INSERT INTO group_members (group_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
        [req.params.groupId, userId],
      );
      const courses = await pool.query(
        "SELECT course_id FROM group_courses WHERE group_id = $1",
        [req.params.groupId],
      );

      for (const { course_id } of courses.rows) {
        await pool.query(
          `INSERT INTO enrollments (user_id, course_id, enrollment_type)
         VALUES ($1, $2, 'assigned')
         ON CONFLICT (user_id, course_id) DO NOTHING`,
          [userId, course_id],
        );
      }
      res.status(201).json({ message: "Alumno agregado y cursos asignados" });
    } catch (err) {
      res.status(500).json({ message: "Error al agregar alumno" });
    }
  },
);

router.post(
  "/:groupId/courses",
  requireAuth,
  requireRole("admin"),
  async (req, res) => {
    const { courseId } = req.body;
    try {
      await pool.query(
        `INSERT INTO group_courses (group_id, course_id)
       VALUES ($1, $2) ON CONFLICT DO NOTHING`,
        [req.params.groupId, courseId],
      );

      // Inscribir automáticamente a todos los miembros del grupo en el curso
      const members = await pool.query(
        "SELECT user_id FROM group_members WHERE group_id = $1",
        [req.params.groupId],
      );

      for (const { user_id } of members.rows) {
        await pool.query(
          `INSERT INTO enrollments (user_id, course_id, enrollment_type)
         VALUES ($1, $2, 'assigned')
         ON CONFLICT (user_id, course_id) DO NOTHING`,
          [user_id, courseId],
        );
      }

      res.status(201).json({ message: "Curso asignado y alumnos inscritos" });
    } catch (err) {
      res.status(500).json({ message: "Error al asignar curso" });
    }
  },
);

router.get(
  "/:id/members",
  requireAuth,
  requireRole("admin"),
  async (req, res) => {
    const groupId = req.params.id;
    try {
      const result = await pool.query(
        `SELECT u.id, u.name, u.email, u.username, u.profile_img FROM group_members gm JOIN users u ON u.id = gm.user_id WHERE gm.group_id = $1`,
        [groupId],
      );
      if (result.rows.length === 0) {
        return res
          .status(404)
          .json({ message: "No hay miembros en este grupo" });
      }
      res.json(result.rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Error al obtener los miembros" });
    }
  },
);

router.get("/:id", requireAuth, requireRole("admin"), async (req, res) => {
  const groupdId = req.params.id;
  try {
    const result = await pool.query("SELECT * FROM groups WHERE id = $1", [
      groupdId,
    ]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "No se hallo el grupo" });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al obtener el grupo" });
  }
});

router.get("/:groupId/courses", requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT c.* FROM group_courses gc
       JOIN courses c ON c.id = gc.course_id
       WHERE gc.group_id = $1`,
      [req.params.groupId],
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: "Error" });
  }
});

export default router;
