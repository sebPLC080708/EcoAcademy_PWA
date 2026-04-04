import { Router } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { readFileSync, writeFileSync } from "fs";

const router = Router();

function getUsers() {
  return JSON.parse(readFileSync("./data/users.json", "utf8")); //Aqui deberia ser una query obteniendo todos los usuarios en la DB
}

router.post("/login", async (req, res) => {
  //Al momento de hacer click en iniciar sesion, el usuario hace una request POST a esta ruta
  const { email, password } = req.body; //El formulario debe mandar un email y password
  const users = getUsers(); //Obtenemos todos los usuarios
  const user = users.find((account) => account.email === email); //Hallamos el que coincida con el correo
  if (!user) {
    return res.status(401).json({ message: "Credenciales Invalidas" });
  } //Si no hay, devolvemos
  const passwordMatch = await bcrypt.compare(password, user.password); //Si coinciden, comparamos passwords

  if (!passwordMatch) {
    return res.status(401).json({ message: "Credenciales Invalidas" });
  } //Si no coinciden, devolvemos

  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" },
  );

  res.json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      username: user.username,
      role: user.role,
      profileImg: user.profileImg,
    },
  });
});

router.post("/signup", async (req, res) => {
  const { name, username, email, password } = req.body;

  // Validar que llegaron los datos necesarios
  if (!name || !username || !email || !password) {
    return res
      .status(400)
      .json({ message: "Todos los campos son requeridos" });
  }

  const users = getUsers();

  // Verificar que el email no esté ya registrado
  const existingEmail = users.find((u) => u.email === email);
  if (existingEmail) {
    return res.status(409).json({ message: "El email ya está registrado" });
  }

  // Verificar que el username no esté ya registrado
  const existingUsername = users.find((u) => u.username === username);
  if (existingUsername) {
    return res
      .status(409)
      .json({ message: "El nombre de usuario ya está en uso" });
  }

  // Hashear la contraseña antes de guardar
  const hashedPassword = await bcrypt.hash(password, 10);

  // Crear el nuevo usuario
  // Aquí debería ser una query INSERT a la DB
  const newUser = {
    id: users.length + 1,
    name,
    username,
    email,
    password: hashedPassword,
    role: "student",
    school: "",
    profileImg: null,
  };

  users.push(newUser);
  // Persist the new user to the JSON file so other routes can find them
  writeFileSync("./data/users.json", JSON.stringify(users, null, 2));

  // Generar token igual que en login
  const token = jwt.sign(
    { id: newUser.id, email: newUser.email, role: newUser.role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" },
  );

  res.status(201).json({
    token,
    user: {
      id: newUser.id,
      name: newUser.name,
      username: newUser.username,
      email: newUser.email,
      role: newUser.role,
      school: newUser.school,
      profileImg: newUser.profileImg,
    },
  });
});

export default router;
