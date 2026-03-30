export function courseLoader({ params }) {
  const id = Number(params.id);
  const data = [
    {
      id: 1,
      title: "Ecosistemas y Biodiversidad",
      author: "Dr. Carlos Mendoza",
      hours: 15,
      img: "https://picsum.photos/200/300",
    },
    {
      id: 2,
      title: "Cambio Climático",
      author: "Dra. Ana García",
      hours: 18,
      img: "https://picsum.photos/200/300",
    },
    {
      id: 3,
      title: "Energías Renovables",
      author: "Ing. Roberto Silva",
      hours: 20,
      img: "https://picsum.photos/200/300",
    },
  ];
  const targetCourse = data.find((course) => course.id === id);
  if (!targetCourse) {
    throw new Response("Curso no encontrado", { status: 404 });
  }
  console.log(targetCourse);
  return targetCourse;
}
