import "./Course.css";
import { useLoaderData } from "react-router";
import { Sidebar } from "../../components/Sidebar/Sidebar";
import { LessonContent } from "../../components/LessonContent/LessonContent";
import { useState } from "react";
import { updateCourseProgress } from "../../api/enrollments.js";
import { useAuth } from "../../hooks/useAuth";

function Course() {
  const { lessons, course, completedLessons } = useLoaderData();
  const { setTotalPoints, setCurrentStreak } = useAuth();
  const [activeLesson, setActiveLesson] = useState(lessons?.[0] ?? null);
  const [quizFinished, setQuizFinished] = useState(false);

  // Local Set of completed lesson IDs — starts from DB state, updates on click
  const [completedSet, setCompletedSet] = useState(
    () => new Set(completedLessons ?? []),
  );

  if (!lessons || lessons.length === 0) {
    return (
      <div className="course-empty">
        <p>Este curso no tiene lecciones disponibles todavía.</p>
      </div>
    );
  }

  async function handleLessonCompleted() {
    try {
      const result = await updateCourseProgress(course.id, activeLesson.id);
      // Refresca contadores del Header sin recargar
      if (result?.newTotalPoints != null) {
        setTotalPoints(result.newTotalPoints);
      }
      if (result?.newCurrentStreak != null) {
        setCurrentStreak(result.newCurrentStreak);
      }
    } catch {
      //continue navigation
    }

    // Update local state so Sidebar reflects the change immediately
    setCompletedSet((prev) => new Set([...prev, activeLesson.id]));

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
          completedSet={completedSet}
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
        {(activeLesson.category !== "quiz" ||
          quizFinished ||
          completedSet.has(activeLesson.id)) && (
          <button
            className={`c-submit-btn${completedSet.has(activeLesson.id) ? " c-submit-btn--done" : ""}`}
            onClick={handleLessonCompleted}
          >
            {completedSet.has(activeLesson.id)
              ? "✓ Completada"
              : "Marcar como completada"}
          </button>
        )}
      </section>
    </div>
  );
}

export default Course;
