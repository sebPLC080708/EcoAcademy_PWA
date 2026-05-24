import { Router } from "express";
import pool from "../db.js";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/requireRole.js";

const router = Router();

// Returns true if the user owns the course OR is an admin.
// Teachers can only modify courses they created.
async function verifyCourseOwnership(courseId, userId, role) {
  if (role === "admin") return true;
  const result = await pool.query(
    "SELECT id FROM courses WHERE id = $1 AND created_by = $2",
    [courseId, userId],
  );
  return result.rows.length > 0;
}

// GET /api/courses — public, only published courses
router.get("/", async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT c.id, c.title, c.description, c.image_url AS "imageUrl",
              c.author, c.hours, c.level, c.category,
              COUNT(cl.lesson_id)::integer AS total_lessons
       FROM courses c
       LEFT JOIN course_lessons cl ON cl.course_id = c.id
       WHERE c.is_published = true
       GROUP BY c.id
       ORDER BY c.created_at DESC`,
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al cargar cursos" });
  }
});

// GET /api/courses/my — courses for the builder (MUST be before /:id)
// Admin: all courses. Teacher: only their own (including drafts).
router.get(
  "/my",
  requireAuth,
  requireRole("admin", "teacher"),
  async (req, res) => {
    try {
      const result =
        req.user.role === "admin"
          ? await pool.query(
              `SELECT c.id, c.title, c.description, c.image_url AS "imageUrl" , c.author,
                    c.hours, c.level, c.category, c.is_published, c.created_by,
                    c.objectives, c.requirements, c.target_audience,
                    COUNT(cl.lesson_id)::integer AS total_lessons
             FROM courses c
             LEFT JOIN course_lessons cl ON cl.course_id = c.id
             GROUP BY c.id
             ORDER BY c.created_at DESC`,
            )
          : await pool.query(
              `SELECT c.id, c.title, c.description, c.image_url AS "imageUrl" , c.author,
                    c.hours, c.level, c.category, c.is_published, c.created_by,
                    c.objectives, c.requirements, c.target_audience,
                    COUNT(cl.lesson_id)::integer AS total_lessons
             FROM courses c
             LEFT JOIN course_lessons cl ON cl.course_id = c.id
             WHERE c.created_by = $1
             GROUP BY c.id
             ORDER BY c.created_at DESC`,
              [req.user.id],
            );
      res.json(result.rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Error al encontrar cursos propios" });
    }
  },
);

// GET /api/courses/:id — public, only published
router.get("/:id", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, title, description, image_url AS "imageUrl", author, hours, level,
              category, objectives, requirements, target_audience
       FROM courses
       WHERE id = $1`,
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

// GET /api/courses/:id/lessons — fetch lessons for a course (enrolled students)
router.get("/:id/lessons", requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT l.id, l.category, l.lesson_content AS "lessonContent", cl.numeric_order
       FROM lessons l
       JOIN course_lessons cl ON cl.lesson_id = l.id
       WHERE cl.course_id = $1
       ORDER BY cl.numeric_order ASC`,
      [req.params.id],
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al cargar lecciones" });
  }
});

// POST /api/courses — create a new course (draft, is_published = false)
router.post(
  "/",
  requireAuth,
  requireRole("admin", "teacher"),
  async (req, res) => {
    const {
      title,
      description,
      image_url,
      author,
      hours,
      level,
      category,
      objectives,
      requirements,
      target_audience,
    } = req.body;
    try {
      const result = await pool.query(
        `INSERT INTO courses
         (title, description, image_url, author, hours, level, category,
          objectives, requirements, target_audience, is_published, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7,
               COALESCE($8::jsonb, '[]'::jsonb),
               COALESCE($9::jsonb, '[]'::jsonb),
               COALESCE($10::jsonb, '[]'::jsonb),
               false, $11)
       RETURNING *`,
        [
          title,
          description,
          image_url,
          author,
          hours,
          level,
          category,
          objectives ? JSON.stringify(objectives) : null,
          requirements ? JSON.stringify(requirements) : null,
          target_audience ? JSON.stringify(target_audience) : null,
          req.user.id,
        ],
      );
      res.status(201).json(result.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Error al crear el curso" });
    }
  },
);

// PATCH /api/courses/:id/publish — toggle is_published (owner or admin)
router.patch(
  "/:id/publish",
  requireAuth,
  requireRole("admin", "teacher"),
  async (req, res) => {
    try {
      const owns = await verifyCourseOwnership(
        req.params.id,
        req.user.id,
        req.user.role,
      );
      if (!owns) {
        return res.status(403).json({
          message: "No tienes autorización para modificar este curso",
        });
      }
      const result = await pool.query(
        `UPDATE courses SET is_published = NOT is_published, updated_at = NOW() WHERE id = $1 RETURNING *`,
        [req.params.id],
      );
      if (result.rows.length === 0) {
        return res.status(404).json({ message: "Curso no encontrado" });
      }
      res.json(result.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Error al actualizar estado del curso" });
    }
  },
);

// POST /api/courses/:id/lessons — assign a lesson to a course
router.post(
  "/:id/lessons",
  requireAuth,
  requireRole("admin", "teacher"),
  async (req, res) => {
    const { lessonId, numericOrder } = req.body;
    try {
      const owns = await verifyCourseOwnership(
        req.params.id,
        req.user.id,
        req.user.role,
      );
      if (!owns) {
        return res.status(403).json({
          message: "No tienes autorización para modificar este curso",
        });
      }
      const lessonResult = await pool.query(
        `SELECT id FROM lessons WHERE id = $1`,
        [lessonId],
      );
      if (lessonResult.rows.length === 0) {
        return res.status(404).json({ message: "Lección no encontrada" });
      }
      const result = await pool.query(
        `INSERT INTO course_lessons (course_id, lesson_id, numeric_order)
         VALUES ($1, $2, $3)
         ON CONFLICT (course_id, lesson_id) DO NOTHING
         RETURNING *`,
        [req.params.id, lessonId, numericOrder],
      );
      res.status(201).json(result.rows[0] ?? null);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Error al agregar lección al curso" });
    }
  },
);

// DELETE /api/courses/:id/lessons/:lid — remove a lesson from a course
router.delete(
  "/:id/lessons/:lid",
  requireAuth,
  requireRole("admin", "teacher"),
  async (req, res) => {
    try {
      const owns = await verifyCourseOwnership(
        req.params.id,
        req.user.id,
        req.user.role,
      );
      if (!owns) {
        return res.status(403).json({
          message: "No tienes autorización para modificar este curso",
        });
      }
      const result = await pool.query(
        `DELETE FROM course_lessons WHERE course_id = $1 AND lesson_id = $2 RETURNING *`,
        [req.params.id, req.params.lid],
      );
      res.json(result.rows[0] ?? null);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Error al quitar lección del curso" });
    }
  },
);

// PATCH /api/courses/:id/lessons/:lid — reorder a lesson within a course
router.patch(
  "/:id/lessons/:lid",
  requireAuth,
  requireRole("admin", "teacher"),
  async (req, res) => {
    const { numericOrder } = req.body;
    try {
      const owns = await verifyCourseOwnership(
        req.params.id,
        req.user.id,
        req.user.role,
      );
      if (!owns) {
        return res.status(403).json({
          message: "No tienes autorización para modificar este curso",
        });
      }
      const result = await pool.query(
        `UPDATE course_lessons
         SET numeric_order = $1
         WHERE course_id = $2 AND lesson_id = $3
         RETURNING *`,
        [numericOrder, req.params.id, req.params.lid],
      );
      if (result.rows.length === 0) {
        return res
          .status(404)
          .json({ message: "Lección no encontrada en el curso" });
      }
      res.json(result.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Error al reordenar lección" });
    }
  },
);

router.patch(
  "/:id",
  requireAuth,
  requireRole("admin", "teacher"),
  async (req, res) => {
    const {
      title,
      description,
      image_url,
      author,
      hours,
      level,
      category,
      objectives,
      requirements,
      target_audience,
    } = req.body;
    try {
      const owns = await verifyCourseOwnership(
        req.params.id,
        req.user.id,
        req.user.role,
      );
      if (!owns) {
        return res.status(403).json({
          message: "No tienes autorización para modificar este curso",
        });
      }
      const result = await pool.query(
        `UPDATE courses
         SET title=$1, description=$2, image_url=$3, author=$4,
             hours=$5, level=$6, category=$7,
             objectives=COALESCE($8::jsonb, objectives),
             requirements=COALESCE($9::jsonb, requirements),
             target_audience=COALESCE($10::jsonb, target_audience),
             updated_at=NOW()
         WHERE id=$11
         RETURNING id, title, description, image_url AS "imageUrl",
                   author, hours, level, category, is_published,
                   objectives, requirements, target_audience`,
        [
          title,
          description,
          image_url,
          author,
          hours,
          level,
          category,
          objectives ? JSON.stringify(objectives) : null,
          requirements ? JSON.stringify(requirements) : null,
          target_audience ? JSON.stringify(target_audience) : null,
          req.params.id,
        ],
      );
      if (result.rows.length === 0) {
        return res.status(404).json({ message: "Curso no encontrado" });
      }
      res.json(result.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Error al modificar el curso" });
    }
  },
);

// DELETE /api/courses/:id — delete a course (owner or admin)
router.delete(
  "/:id",
  requireAuth,
  requireRole("admin", "teacher"),
  async (req, res) => {
    try {
      const owns = await verifyCourseOwnership(
        req.params.id,
        req.user.id,
        req.user.role,
      );
      if (!owns) {
        return res.status(403).json({
          message: "No tienes autorización para eliminar este curso",
        });
      }
      const result = await pool.query(
        `DELETE FROM courses WHERE id = $1 RETURNING *`,
        [req.params.id],
      );
      if (result.rows.length === 0) {
        return res.status(404).json({ message: "Curso no encontrado" });
      }
      res.json(result.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Error al eliminar el curso" });
    }
  },
);

router.get("/user/:id", requireAuth, async (req, res) => {
  const targetId = Number(req.params.id);
  if (!targetId) return res.status(400).json({ message: "ID inválido" });

  try {
    // Students can only view courses of users who share a group with them.
    if (req.user.role === "student") {
      const shared = await pool.query(
        `SELECT 1 FROM group_members gm1
         INNER JOIN group_members gm2 ON gm1.group_id = gm2.group_id
         WHERE gm1.user_id = $1 AND gm2.user_id = $2`,
        [req.user.id, targetId],
      );
      if (shared.rows.length === 0) {
        return res.status(403).json({ message: "No tienes acceso a este perfil" });
      }
    }

    const result = await pool.query(
      `SELECT c.id, c.title, c.description, c.image_url, c.author, c.hours, c.level, c.category
       FROM courses c
       INNER JOIN enrollments e ON e.course_id = c.id
       WHERE e.user_id = $1
       ORDER BY e.enrolled_at DESC`,
      [targetId],
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al obtener cursos del usuario" });
  }
});

export default router;
