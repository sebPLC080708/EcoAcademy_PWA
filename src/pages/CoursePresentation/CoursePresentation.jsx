import { useLoaderData, useNavigate } from "react-router";
import { enrollInCourse } from "../../api/enrollments";

export function CoursePresentation() {
  const course = useLoaderData();
  const navigate = useNavigate();

  async function handleEnroll() {
    await enrollInCourse(course.id);
    navigate(`/course/${course.id}`);
  }

  return (
    <section className="presentation-layout">
      <img
        src={course.image_url}
        alt={course.title}
        className="presentation-img"
      />
      <h1>{course.title}</h1>
      <p className="presentation-author">{course.author}</p>
      <p className="presentation-description">{course.description}</p>
      <div className="presentation-meta">
        <span>{course.hours} horas</span>
        <span>{course.total_lessons} lecciones</span>
      </div>
      <button className="enroll-btn" onClick={handleEnroll}>
        Inscribirse
      </button>
    </section>
  );
}
