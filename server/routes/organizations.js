import { Router } from "express";
import { requireRole } from "../middleware/requireRole.js";
import pool from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.post("/", requireAuth, requireRole("admin"), async (req, res) => {
  const { name, code } = req.body;

  if (!name || !code) {
    return res.status(400).json({ message: "Nombre y código requeridos" });
  }

  if (code.length < 4 || code.length > 20) {
    return res
      .status(400)
      .json({ message: "El código debe tener entre 4 y 20 caracteres" });
  }

  try {
    const result = await pool.query(
      `INSERT INTO organizations (name, code, admin_id) VALUES ($1, $2, $3) RETURNING *`,
      [name, code.toUpperCase(), req.user.id],
    );
    const newOrg = result.rows[0];

    await pool.query(
      `INSERT INTO organization_members (user_id, organization_id, role)
   VALUES ($1, $2, 'admin')
   ON CONFLICT (user_id, organization_id) DO NOTHING`,
      [req.user.id, newOrg.id],
    );

    res.status(201).json(newOrg);
  } catch (err) {
    if (err.code === "23505") {
      return res.status(409).json({ message: "Ese código ya está en uso" });
    }
    res.status(500).json({ message: "Error al crear organización" });
  }
});

router.post("/join", requireAuth, async (req, res) => {
  const { code } = req.body;
  const userId = req.user.id;
  try {
    const org = await pool.query("SELECT * FROM organizations WHERE code =$1", [
      code,
    ]);

    if (org.rows.length === 0) {
      return res.status(404).json({ message: "Codigo Invalido" });
    }
    const organization = org.rows[0];

    await pool.query(
      `INSERT INTO organization_members (user_id, organization_id, role)
       VALUES ($1, $2, 'student')
       ON CONFLICT (user_id, organization_id) DO NOTHING`,
      [userId, organization.id],
    );

    res.json({ message: "Te uniste a la organización", organization });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al unirse" });
  }
});

router.get("/me", requireAuth, requireRole("admin"), async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM organizations WHERE admin_id = $1`,
      [req.user.id],
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: "Error" });
  }
});

router.get("/members/individual", requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         om.user_id,
         om.organization_id,
         om.role,
         om.joined_at,
         o.name AS organization_name,
         o.code AS organization_code
       FROM organization_members om
       INNER JOIN organizations o ON o.id = om.organization_id
       WHERE om.user_id = $1`,
      [req.user.id],
    );
    res.json(result.rows[0] ?? null);
  } catch (err) {
    res.status(500).json({ message: "Error" });
  }
});

export default router;
