import "./Dashboard.css";
import CourseCard from "../../components/CourseCard/CourseCard";
import { useLoaderData } from "react-router";

function Dashboard() {
  const courses = useLoaderData();
  if (courses.length === 0) {
    return (
      <section className="main">
        <h2>No tienes cursos en progreso</h2>
      </section>
    );
  }

  return (
    <section className="main">
      <div className="course-counter">
        <h2>Tienes {courses.length} cursos en progreso !</h2>
        <hr />
      </div>
      <div className="course-layout">
        {courses.map((card, index) => (
          <div className="course" key={index}>
            <CourseCard course={card} url={`/courses/${card.id}`} />
          </div>
        ))}
      </div>
    </section>
  );
}

export default Dashboard;
