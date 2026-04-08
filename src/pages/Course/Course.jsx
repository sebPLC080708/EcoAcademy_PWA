import "./Course.css";
import { useLoaderData } from "react-router";
import { Sidebar } from "../../components/Sidebar/Sidebar";
import { VideoLesson } from "../../components/VideoLesson/VideoLesson";
import { QuizLesson } from "../../components/QuizLesson/QuizLesson";
import { useState } from "react";

function LessonContent({ lesson }) {
  const { category } = lesson;
  const content = lesson.lessonContent;

  if (category === "video") {
    return <VideoLesson url={content.rawContent} title={content.title} />;
  }

  if (category === "quiz") {
    return <QuizLesson questionsArray={content.rawContent} />;
  }

  // Default: lecture — plain text content
  return <p className="lesson-text">{content.rawContent}</p>;
}

function Course() {
  const { lessons } = useLoaderData();
  const [activeLesson, setActiveLesson] = useState(lessons?.[0] ?? null);

  if (!lessons || lessons.length === 0) {
    return (
      <div className="course-empty">
        <p>Este curso no tiene lecciones disponibles todavía.</p>
      </div>
    );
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
            <LessonContent lesson={activeLesson} />
          </>
        ) : (
          <p>Selecciona una lección del menú lateral.</p>
        )}
      </section>
    </div>
  );
}

export default Course;
