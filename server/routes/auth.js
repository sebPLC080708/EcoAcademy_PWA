import { Router } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { readFileSync } from "fs";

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
    //Creamos una token, Once the user is logged in, each subsequent request will include the JWT, allowing the user to access routes, services, and resources that are permitted with that token.
    //Es un objeto JSON
    { id: user.id, email: user.email, role: user.role }, //Esto es lo que se codificara en la token
    process.env.JWT_SECRET, //Este es el secreto necesario para codificar y decodificar
    { expiresIn: "7d" }, //Options
  );

  res.json({
    //Devolvemos el token y la info del usuario en forma de objeto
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

export default router;
