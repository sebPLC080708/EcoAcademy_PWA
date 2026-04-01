import { Router } from "express";
import { readFileSync } from "fs";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

function getUsers() {
  return JSON.parse(readFileSync("./data/users.json", "utf8"));
}

router.get("/profile", requireAuth, (req, res) => {
  //si requireAuth() falla la ruta no se ejecuta
  const users = getUsers();
  const user = users.find((u) => u.id === req.user.id);

  if (!user) {
    return res.status(404).json({ message: "Usuario no encontrado" });
  }

  const { password, ...publicUser } = user; //Aqui lo que hicimos fue crear un objeto con la informacion del usuario pero sin su password, ya que no debe mostrarse
  //Always do this before sending user objects to the client.
  res.json(publicUser);
});

export default router;
