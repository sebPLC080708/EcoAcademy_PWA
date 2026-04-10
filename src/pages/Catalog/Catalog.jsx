import { useLoaderData } from "react-router";
import "./Catalog.css";
import CourseCard from "../../components/CourseCard/CourseCard";

export function Catalog() {
  const courses = useLoaderData();
  if (courses.length === 0) {
    return (
      <section className="main">
        <h2>No hay cursos disponibles</h2>
      </section>
    );
  }

  return (
    <section className="main">
      <div className="course-counter">
        <h2>Explora nuestro catalogo de cursos !</h2>
        <hr />
      </div>
      <div className="course-layout">
        {courses.map((card, index) => (
          <div className="course" key={index}>
            <CourseCard
              course={card}
              url={`/courses/${card.id}/presentation`}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
