import "./Course.css";
import { useLoaderData } from "react-router";
import { Sidebar } from "../../components/Sidebar/Sidebar";
import { LessonContent } from "../../components/LessonContent/LessonContent";
import { useState } from "react";
import { updateCourseProgress } from "../../api/enrollments.js";

function Course() {
  const { lessons, course } = useLoaderData();
  const [activeLesson, setActiveLesson] = useState(lessons?.[0] ?? null);
  const [quizFinished, setQuizFinished] = useState(false);

  if (!lessons || lessons.length === 0) {
    return (
      <div className="course-empty">
        <p>Este curso no tiene lecciones disponibles todavía.</p>
      </div>
    );
  }

  function handleLessonCompleted() {
    //updateCourseProgress(course.id); NOT FOR NOW, DONT DELETE
    const currentIndex = lessons.findIndex((l) => l.id === activeLesson.id);
    const nextLesson = lessons[currentIndex + 1];
    if (nextLesson) {
      setActiveLesson(nextLesson);
      setQuizFinished(false);
    }
  }

  return (
    <div className="main-course">
      <aside className="sidebar-layout">
        <Sidebar
          onSelectLesson={setActiveLesson}
          lessons={lessons}
          activeLesson={activeLesson}
        />
      </aside>
      <section className="lesson-layout">
        {activeLesson ? (
          <>
            <h2 className="lesson-title">{activeLesson.lessonContent.title}</h2>
            <LessonContent
              lesson={activeLesson}
              onQuizFinished={() => setQuizFinished(true)}
            />
          </>
        ) : (
          <p>Selecciona una lección del menú lateral.</p>
        )}
        {(activeLesson.category !== "quiz" || quizFinished) && (
          <button className="c-submit-btn" onClick={handleLessonCompleted}>
            Marcar como completada
          </button>
        )}
      </section>
    </div>
  );
}

export default Course;
