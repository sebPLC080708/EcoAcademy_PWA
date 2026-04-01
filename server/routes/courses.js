import { Router } from "express";
import { readFileSync } from "fs";

const router = Router();

function getCourses() {
  return JSON.parse(readFileSync("./data/courses.json", "utf8"));
}

//GET /api/courses public, no auth required
router.get("/", (req, res) => {
  const courses = getCourses();
  res.json(courses);
});

//GET /api/courses/:id
router.get("/:id", (req, res) => {
  const courses = getCourses();
  const course = courses.find((c) => c.id === Number(req.params.id));
  if (!course) {
    return res.status(404).json({ message: "Curso no encontrado" });
  }

  res.json(course);
});

export default router;
