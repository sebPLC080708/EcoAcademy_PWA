import { createCourse, addLessonToCourse } from "../api/courses";
import { useAuth } from "./useAuth";
import { getTokenPayload } from "../utils/getTokenPayload";
import { useNavigate } from "react-router";
import { useState } from "react";
import validators from "../utils/validators.js";

export function useCourseBuilder() {
  const { user } = useAuth();
  const [courseForm, setCourseForm] = useState({
    title: "",
    description: "",
    author: user.name,
    hours: "",
    level: "basico",
    category: "",
    image_url: "",
  });
  const [curriculum, setCurriculum] = useState([]); // array de lessons en orden
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [overlay, setOverlay] = useState(false);
  const [currentLesson, setCurrentLesson] = useState({});
  const navigate = useNavigate();

  // function validate(field, value) {
  //   setError((prev) => {
  //     const next = { ...prev };
  //     const fieldError = validators[field]?.(value);
  //     if (fieldError) {
  //       next[field] = fieldError;
  //     } else {
  //       delete next[field];
  //     }
  //     return next;
  //   });
  // }

  function handleAddToCurriculum(lesson) {
    if (curriculum.some((item) => item.id === lesson.id)) return;
    setCurriculum([...curriculum, lesson]);
  }

  function handleDeleteFromCurriculum(indexToDelete) {
    setCurriculum(curriculum.filter((item, index) => index !== indexToDelete));
  }

  function handleMoveUp(indexToMoveUp) {
    if (indexToMoveUp === 0) return;

    setCurriculum((prevCurriculum) => {
      const nuevoCurriculum = [...prevCurriculum];

      [nuevoCurriculum[indexToMoveUp - 1], nuevoCurriculum[indexToMoveUp]] = [
        nuevoCurriculum[indexToMoveUp],
        nuevoCurriculum[indexToMoveUp - 1],
      ];

      return nuevoCurriculum;
    });
  }

  function handleMoveDown(indexToMoveDown) {
    if (indexToMoveDown === curriculum.length - 1) return;

    setCurriculum((prevCurriculum) => {
      const nuevoCurriculum = [...prevCurriculum];

      [nuevoCurriculum[indexToMoveDown + 1], nuevoCurriculum[indexToMoveDown]] =
        [
          nuevoCurriculum[indexToMoveDown],
          nuevoCurriculum[indexToMoveDown + 1],
        ];

      return nuevoCurriculum;
    });
  }

  function handleCourseFormChange(field, value) {
    setCourseForm((prev) => ({ ...prev, [field]: value }));
    // validate(field, value);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (curriculum.length === 0) return;
    setSubmitting(true);
    try {
      const course = await createCourse({
        ...courseForm,
        hours: courseForm.hours ? parseInt(courseForm.hours, 10) : null,
      });
      for (let i = 0; i < curriculum.length; i++) {
        await addLessonToCourse(course.id, curriculum[i].id, i + 1); // POST secuencial
      }
      const { role } = getTokenPayload();
      navigate(role === "admin" ? "/admin" : "/teacher");
    } catch (err) {
      setError("Error al guardar el curso.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleShowLessonPreview(lesson) {
    setCurrentLesson(lesson);
    setOverlay(true);
  }

  function handleClosePreview() {
    setOverlay(false);
  }

  return {
    courseForm,
    curriculum,
    submitting,
    error,
    handleAddToCurriculum,
    handleDeleteFromCurriculum,
    handleMoveUp,
    handleMoveDown,
    handleSubmit,
    handleCourseFormChange,
    overlay,
    handleShowLessonPreview,
    handleClosePreview,
    currentLesson,
  };
}
