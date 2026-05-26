import { Router } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import pool from "../db.js";
import { evaluateBadges } from "../services/pointEngine.js";

const router = Router();

router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res
      .status(400)
      .json({ message: "Email y contraseña son requeridos" });
  }

  try {
    // Find user by email — $1 is a parameterized query placeholder (prevents SQL injection)
    const result = await pool.query(
      `SELECT id, name, username, email, password, role, school, profile_img,
              has_taken_diagnostic, total_points, current_streak, longest_streak
       FROM users WHERE email = $1`,
      [email],
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ message: "Credenciales Invalidas" });
    }

    const user = result.rows[0];
    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      return res.status(401).json({ message: "Credenciales Invalidas" });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    );

    const { password: _pw, ...publicUser } = user;
    res.json({ token, user: publicUser });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error del servidor" });
  }
});

router.post("/signup", async (req, res) => {
  const { name, username, email, password } = req.body;

  if (!name || !username || !email || !password) {
    return res.status(400).json({ message: "Todos los campos son requeridos" });
  }

  try {
    // Check for duplicate email
    const emailCheck = await pool.query(
      "SELECT id FROM users WHERE email = $1",
      [email],
    );
    if (emailCheck.rows.length > 0) {
      return res.status(409).json({ message: "El email ya está registrado" });
    }

    // Check for duplicate username
    const usernameCheck = await pool.query(
      "SELECT id FROM users WHERE username = $1",
      [username],
    );
    if (usernameCheck.rows.length > 0) {
      return res
        .status(409)
        .json({ message: "El nombre de usuario ya está en uso" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // INSERT and get the new user back with RETURNING
    const result = await pool.query(
      `INSERT INTO users (name, username, email, password, role, school, profile_img)
       VALUES ($1, $2, $3, $4, 'student', '', NULL)
       RETURNING id, name, username, email, role, school, profile_img, has_taken_diagnostic`,
      [name, username, email, hashedPassword],
    );

    const newUser = result.rows[0];

    const token = jwt.sign(
      { id: newUser.id, email: newUser.email, role: newUser.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    );

    // Puede desbloquear early_adopter (user_id <= 100). Standalone tx.
    await evaluateBadges(newUser.id);

    // Refresca contadores post-badges para que el frontend reciba el total real.
    const fresh = await pool.query(
      `SELECT total_points, current_streak, longest_streak
       FROM users WHERE id = $1`,
      [newUser.id],
    );
    Object.assign(newUser, fresh.rows[0] ?? {});

    res.status(201).json({ token, user: newUser });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error del servidor" });
  }
});

export default router;
