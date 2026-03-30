// Private mock data — not exported.
// When you have a real backend, delete this array and
// replace the function bodies with actual fetch() calls.
const MOCK_COURSES = [
  {
    id: 1,
    title: "Ecosistemas y Biodiversidad",
    author: "Dr. Carlos Mendoza",
    hours: 15,
    img: "https://picsum.photos/seed/eco1/400/250",
  },
  {
    id: 2,
    title: "Cambio Climático",
    author: "Dra. Ana García",
    hours: 18,
    img: "https://picsum.photos/seed/eco2/400/250",
  },
  {
    id: 3,
    title: "Energías Renovables",
    author: "Ing. Roberto Silva",
    hours: 20,
    img: "https://picsum.photos/seed/eco3/400/250",
  },
];

// ─── Service functions ────────────────────────────────────────────────────────
// Loaders and components call these — they never touch MOCK_COURSES directly.
// When the real API is ready, only this file changes. Nothing else does.

export async function getCourses() {
  // Real API version (replace the return below when backend is ready):
  // const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/courses`);
  // if (!res.ok) throw new Response("Error al cargar cursos", { status: res.status });
  // return res.json();
  return MOCK_COURSES;
}

export async function getCourseById(id) {
  // Real API version:
  // const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/courses/${id}`);
  // if (!res.ok) throw new Response("Curso no encontrado", { status: res.status });
  // return res.json();
  const course = MOCK_COURSES.find((c) => c.id === id);
  if (!course) throw new Response("Curso no encontrado", { status: 404 });
  return course;
}
