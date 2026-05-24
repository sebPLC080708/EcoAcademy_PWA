import { Router } from "express";
import pool from "../db.js";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/requireRole.js";

const router = Router();

// Returns true if the user owns the group OR is an admin.
// Teachers can only modify groups they created.
async function verifyGroupOwnership(groupId, userId, role) {
  if (role === "admin") return true;
  const result = await pool.query(
    "SELECT id FROM groups WHERE id = $1 AND created_by = $2",
    [groupId, userId],
  );
  return result.rows.length > 0;
}

// POST / — create a group (admin or teacher)
// Admin must send organizationId in the body.
// Teacher's org is resolved server-side from their membership.
router.post(
  "/",
  requireAuth,
  requireRole("admin", "teacher"),
  async (req, res) => {
    const { name, organizationId } = req.body;

    try {
      let orgId = organizationId;

      if (req.user.role === "teacher") {
        const orgResult = await pool.query(
          `SELECT organization_id FROM organization_members WHERE user_id = $1 LIMIT 1`,
          [req.user.id],
        );
        if (orgResult.rows.length === 0) {
          return res
            .status(400)
            .json({ message: "No perteneces a ninguna organización" });
        }
        orgId = orgResult.rows[0].organization_id;
      }

      if (!orgId) {
        return res.status(400).json({ message: "organizationId requerido" });
      }

      const result = await pool.query(
        "INSERT INTO groups (name, organization_id, created_by) VALUES ($1, $2, $3) RETURNING *",
        [name, orgId, req.user.id],
      );

      await pool.query(
        "INSERT INTO group_members (group_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
        [result.rows[0].id, req.user.id],
      );
      res.status(201).json(result.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Error al crear grupo" });
    }
  },
);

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

// GET /my-teacher-groups — only groups this teacher created
router.get(
  "/my-teacher-groups",
  requireAuth,
  requireRole("teacher"),
  async (req, res) => {
    try {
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
         WHERE g.organization_id = $1 AND g.created_by = $2
         GROUP BY g.id
         ORDER BY g.created_at DESC`,
        [orgId, req.user.id],
      );
      res.json(result.rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Error al obtener grupos" });
    }
  },
);

// POST /:groupId/members — add a student (admin or group owner)
router.post(
  "/:groupId/members",
  requireAuth,
  requireRole("admin", "teacher"),
  async (req, res) => {
    const { userId } = req.body;
    const groupId = req.params.groupId;

    try {
      const owns = await verifyGroupOwnership(
        groupId,
        req.user.id,
        req.user.role,
      );
      if (!owns) {
        return res
          .status(403)
          .json({ message: "No tienes permiso para modificar este grupo" });
      }

      await pool.query(
        "INSERT INTO group_members (group_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
        [groupId, userId],
      );
      const courses = await pool.query(
        "SELECT course_id FROM group_courses WHERE group_id = $1",
        [groupId],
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

// DELETE /:groupId/members — remove a student (admin or group owner)
router.delete(
  "/:groupId/members",
  requireAuth,
  requireRole("admin", "teacher"),
  async (req, res) => {
    const { userId } = req.body;
    const groupId = req.params.groupId;

    try {
      const owns = await verifyGroupOwnership(
        groupId,
        req.user.id,
        req.user.role,
      );
      if (!owns) {
        return res
          .status(403)
          .json({ message: "No tienes permiso para modificar este grupo" });
      }

      const deletedUser = await pool.query(
        "DELETE FROM group_members WHERE user_id = $1 AND group_id = $2 RETURNING *",
        [userId, groupId],
      );
      res.json(deletedUser.rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Error al expulsar alumno" });
    }
  },
);

// POST /:groupId/courses — assign a course (admin or group owner)
router.post(
  "/:groupId/courses",
  requireAuth,
  requireRole("admin", "teacher"),
  async (req, res) => {
    const { courseId } = req.body;
    const groupId = req.params.groupId;

    try {
      const owns = await verifyGroupOwnership(
        groupId,
        req.user.id,
        req.user.role,
      );
      if (!owns) {
        return res
          .status(403)
          .json({ message: "No tienes permiso para modificar este grupo" });
      }

      await pool.query(
        `INSERT INTO group_courses (group_id, course_id)
         VALUES ($1, $2) ON CONFLICT DO NOTHING`,
        [groupId, courseId],
      );

      const members = await pool.query(
        "SELECT user_id FROM group_members WHERE group_id = $1",
        [groupId],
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

// GET /my/:memberId — group the authenticated student belongs to (student only).
// Returns group info + teacher's basic profile in one query.
router.get("/my/:memberId", requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         g.id,
         g.name,
         g.created_by,
         u.name        AS teacher_name,
         u.username    AS teacher_username,
         u.profile_img AS teacher_profile_img
       FROM groups g
       INNER JOIN group_members gm ON g.id = gm.group_id
       LEFT JOIN users u ON u.id = g.created_by
       WHERE gm.user_id = $1`,
      [req.params.memberId],
    );
    if (result.rows.length === 0) {
      return res.json(null);
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error al obtener grupo" });
  }
});

// GET /:id/members — list members
// Admin/teacher: unrestricted. Student: only if they belong to that group.
router.get("/:id/members", requireAuth, async (req, res) => {
  try {
    if (req.user.role === "student") {
      const membership = await pool.query(
        "SELECT 1 FROM group_members WHERE group_id = $1 AND user_id = $2",
        [req.params.id, req.user.id],
      );
      if (membership.rows.length === 0) {
        return res
          .status(403)
          .json({ message: "No eres miembro de este grupo" });
      }
    }
    const result = await pool.query(
      `SELECT u.id, u.name, u.email, u.username, u.profile_img, u.role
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
});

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
         WHERE gm.group_id = $1 AND gc.group_id = $1 AND u.role != 'teacher'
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

router.get(
  "/:groupId/invitations",
  requireAuth,
  requireRole("admin", "teacher"),
  async (req, res) => {
    try {
      const result = await pool.query(
        `SELECT gi.id AS invitation_id, gi.status, u.name, u.email, u.profile_img
       FROM group_invitations gi
       INNER JOIN users u ON gi.invitee_id = u.id
       WHERE gi.group_id = $1 AND gi.status = 'pending'
       ORDER BY gi.id DESC`,
        [req.params.groupId],
      );
      if (result.rows.length === 0) {
        return res.json([]);
      }
      res.json(result.rows);
    } catch (err) {
      console.error(err);
      return res
        .status(500)
        .json({ message: "Error al obtener invitaciones del grupo" });
    }
  },
);

export default router;
