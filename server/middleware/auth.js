import jwt from "jsonwebtoken";

//El middleware se ejecuta ANTES de la ruta deseada

export function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  //req.headers.authorization tiene un formato de: 'Bearer <token>'

  //Si no hay token o no es valido devolvemos un 401
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Token requerido" });
  }

  //authHeader.split(' ') devuelve ['Bearer', '<token>']
  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET); //Regresa el payload {id: user.id, email: user.email ....}
    req.user = decoded; //Ahora cualquier router puede acceder a req.user
    next(); //continua la ruta
  } catch (err) {
    return res.status(401).json({ message: "Token invalido o expirado" });
  }
}
