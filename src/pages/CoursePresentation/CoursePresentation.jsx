import { useLoaderData, useNavigate } from "react-router";
import { enrollInCourse } from "../../api/enrollments";
import "./CoursePresentation.css";

export function CoursePresentation() {
  const { course, enrolled } = useLoaderData();
  const navigate = useNavigate();

  async function handleEnroll() {
    // await enrollInCourse(course.id);
    navigate(`/courses/${course.id}`);
  }

  return (
    <>
      <section className="coursePresentaion-layout">
        <div className="coursePresentation-Info-column">
          <div className="coursePresentation-title-container">
            <h1 className="coursePresentation-title">{course.title}</h1>
          </div>
          <div className="coursePresentation-description-container">
            {course.description}
          </div>
          <div className="coursePresentation-author-container">
            Elaborado por {course.author}
          </div>
          <div className="coursePresentation-hours-container">
            Duracion: {course.hours} horas
          </div>
        </div>
        <div className="imgage-btn-column">
          <div className="coursePresentation-image-container">
            <img
              src={course.imageUrl}
              alt={course.title}
              className="coursePresentation-image"
            />
          </div>
          <div className="enroll-btn-container">
            <button className="enroll-btn" onClick={handleEnroll}>
              {enrolled.enrollmentStatus
                ? "Continuar el curso"
                : "Inscribirse al curso"}
            </button>
            <p className="course-meta">
              Acceso completo • Certificado incluido
            </p>
          </div>
        </div>
      </section>
      <section className="learning-section"></section>
    </>
  );
}
