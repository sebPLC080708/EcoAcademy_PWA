import { Router } from "express";
import pool from "../db.js";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/requireRole.js";

const router = Router();

// POST / — create a group (admin only)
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
    res.status(500).json({ message: "Error al crear grupo" });
  }
});

// GET /organization/:orgId — all groups in an org (admin only)
router.get("/organization/:orgId", requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT g.*, COUNT(gm.user_id)::integer AS total_members
       FROM groups g
       LEFT JOIN group_members gm ON gm.group_id = g.id
       WHERE g.organization_id = $1
       GROUP BY g.id
       ORDER BY g.created_at DESC`,
      [req.params.orgId],
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error" });
  }
});

// GET /my-teacher-groups — groups in the teacher's organization
router.get(
  "/my-teacher-groups",
  requireAuth,
  requireRole("teacher"),
  async (req, res) => {
    try {
      // Find which organization this teacher belongs to
      const orgResult = await pool.query(
        `SELECT organization_id FROM organization_members WHERE user_id = $1 LIMIT 1`,
        [req.user.id],
      );

      if (orgResult.rows.length === 0) {
        return res.json([]);
      }

      const orgId = orgResult.rows[0].organization_id;

      const result = await pool.query(
        `SELECT g.*, COUNT(gm.user_id)::integer AS total_members
         FROM groups g
         LEFT JOIN group_members gm ON gm.group_id = g.id
         WHERE g.organization_id = $1
         GROUP BY g.id
         ORDER BY g.created_at DESC`,
        [orgId],
      );
      res.json(result.rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Error al obtener grupos" });
    }
  },
);

// POST /:groupId/members — add a student to a group (admin only)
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
      console.error(err);
      res.status(500).json({ message: "Error al agregar alumno" });
    }
  },
);

router.delete(
  "/:groupId/members",
  requireAuth,
  requireRole("admin"),
  async (req, res) => {
    const { userId } = req.body;
    try {
      const deletedUser = await pool.query(
        "DELETE FROM group_members WHERE user_id = $1 AND group_id = $2 RETURNING *",
        [userId, req.params.groupId],
      );

      res.json(deletedUser.rows);
    } catch (err) {}
  },
);

// POST /:groupId/courses — assign a course to a group (admin only)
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
      console.error(err);
      res.status(500).json({ message: "Error al asignar curso" });
    }
  },
);

// GET /:id/members — list members (admin and teacher)
router.get(
  "/:id/members",
  requireAuth,
  requireRole("admin", "teacher"),
  async (req, res) => {
    try {
      const result = await pool.query(
        `SELECT u.id, u.name, u.email, u.username, u.profile_img
         FROM group_members gm
         JOIN users u ON u.id = gm.user_id
         WHERE gm.group_id = $1`,
        [req.params.id],
      );
      res.json(result.rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Error al obtener los miembros" });
    }
  },
);

// GET /:id/progress — student progress for all group courses (admin and teacher)
router.get(
  "/:id/progress",
  requireAuth,
  requireRole("admin", "teacher"),
  async (req, res) => {
    try {
      const result = await pool.query(
        `SELECT
           u.id,
           u.name,
           u.email,
           u.profile_img,
           json_agg(
             json_build_object(
               'courseId',    c.id,
               'courseTitle', c.title,
               'progress',    COALESCE(e.progress, 0),
               'completed',   COALESCE(e.completed, false)
             ) ORDER BY c.id
           ) AS enrollments
         FROM group_members gm
         JOIN users u ON u.id = gm.user_id
         CROSS JOIN group_courses gc
         JOIN courses c ON c.id = gc.course_id
         LEFT JOIN enrollments e
           ON e.user_id = u.id AND e.course_id = c.id
         WHERE gm.group_id = $1 AND gc.group_id = $1
         GROUP BY u.id, u.name, u.email, u.profile_img
         ORDER BY u.name`,
        [req.params.id],
      );
      res.json(result.rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Error al obtener el progreso" });
    }
  },
);

// GET /:id — get a single group (admin and teacher)
router.get(
  "/:id",
  requireAuth,
  requireRole("admin", "teacher"),
  async (req, res) => {
    try {
      const result = await pool.query("SELECT * FROM groups WHERE id = $1", [
        req.params.id,
      ]);
      if (result.rows.length === 0) {
        return res.status(404).json({ message: "No se halló el grupo" });
      }
      res.json(result.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Error al obtener el grupo" });
    }
  },
);

// GET /:groupId/courses — courses assigned to a group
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
    console.error(err);
    res.status(500).json({ message: "Error" });
  }
});

export default router;
