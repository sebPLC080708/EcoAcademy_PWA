import { useState } from "react";
import { useNavigate } from "react-router";
import { togglePublishCourse } from "../api/courses";
import { deleteMyLesson } from "../api/lessons.js";

export function useMyContent(loaderCourses, loaderLessons) {
  const [courses, setCourses] = useState(loaderCourses);
  const [overlay, setOverlay] = useState(false);
  const [currentLesson, setCurrentLesson] = useState({});
  const navigate = useNavigate();

  async function handleTogglePublish(courseId) {
    const updated = await togglePublishCourse(courseId);
    setCourses((prev) =>
      prev.map((c) =>
        c.id === courseId ? { ...c, is_published: updated.is_published } : c,
      ),
    );
  }

  function handleShowLessonPreview(lesson) {
    setCurrentLesson(lesson);
    setOverlay(true);
  }

  function handleClosePreview() {
    setOverlay(false);
  }

  function handleEditLesson(lesson) {
    navigate("/lessons/new", { state: { editLesson: lesson } });
  }

  async function handleDeleteLesson(id) {
    try {
      await deleteMyLesson(id);
      navigate(0);
    } catch (err) {
      console.error("Error al borrar lección:", err);
    }
  }

  function handleEditCourse(courseId) {
    navigate(`/courses/${courseId}/edit`);
  }

  return {
    courses,
    handleTogglePublish,
    handleShowLessonPreview,
    overlay,
    handleClosePreview,
    currentLesson,
    handleDeleteLesson,
    handleEditLesson,
    handleEditCourse,
  };
}
