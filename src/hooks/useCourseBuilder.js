import {
  createCourse,
  addLessonToCourse,
  updateCourse,
  removeLessonFromCourse,
  reorderLesson,
} from "../api/courses";
import { useAuth } from "./useAuth";
import { getTokenPayload } from "../utils/getTokenPayload";
import { useNavigate } from "react-router";
import { useState } from "react";
import validators from "../utils/validators.js";

const EMPTY_FORM = (authorName) => ({
  title: "",
  description: "",
  author: authorName,
  hours: "",
  level: "basico",
  category: "",
  image_url: "",
  objectives: [],
  requirements: [],
  target_audience: [],
});

function normalizeInitialCourse(initialCourse, authorName) {
  if (!initialCourse) return EMPTY_FORM(authorName);
  return {
    ...initialCourse,
    objectives: Array.isArray(initialCourse.objectives)
      ? initialCourse.objectives
      : [],
    requirements: Array.isArray(initialCourse.requirements)
      ? initialCourse.requirements
      : [],
    target_audience: Array.isArray(initialCourse.targetAudience)
      ? initialCourse.targetAudience
      : Array.isArray(initialCourse.target_audience)
        ? initialCourse.target_audience
        : [],
  };
}

export function useCourseBuilder({ initialCourse, initialCurriculum }) {
  const { user } = useAuth();
  const [courseForm, setCourseForm] = useState(() =>
    normalizeInitialCourse(initialCourse, user.name),
  );
  const [curriculum, setCurriculum] = useState(
    initialCurriculum ? initialCurriculum : [],
  ); // array de lessons en orden
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [overlay, setOverlay] = useState(false);
  const [currentLesson, setCurrentLesson] = useState({});
  const navigate = useNavigate();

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
  }

  // ── List field helpers (objectives, requirements, target_audience) ──
  function handleListAdd(field, value) {
    const trimmed = value.trim();
    if (!trimmed) return;
    setCourseForm((prev) => ({
      ...prev,
      [field]: [...(prev[field] ?? []), trimmed],
    }));
  }

  function handleListRemove(field, indexToRemove) {
    setCourseForm((prev) => ({
      ...prev,
      [field]: (prev[field] ?? []).filter((_, i) => i !== indexToRemove),
    }));
  }

  function handleListEdit(field, indexToEdit, newValue) {
    setCourseForm((prev) => ({
      ...prev,
      [field]: (prev[field] ?? []).map((item, i) =>
        i === indexToEdit ? newValue : item,
      ),
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const isEditing = !!initialCourse?.id;
    if (curriculum.length === 0) return;
    setSubmitting(true);

    // Strip empty list entries before submitting
    const cleanLists = {
      objectives: (courseForm.objectives ?? []).filter((s) => s.trim()),
      requirements: (courseForm.requirements ?? []).filter((s) => s.trim()),
      target_audience: (courseForm.target_audience ?? []).filter((s) =>
        s.trim(),
      ),
    };

    try {
      if (isEditing) {
        await updateCourse(courseForm.id, {
          ...courseForm,
          ...cleanLists,
          hours: courseForm.hours ? parseInt(courseForm.hours, 10) : null,
        });
        navigate("/my-content");
        return;
      }

      const course = await createCourse({
        ...courseForm,
        ...cleanLists,
        hours: courseForm.hours ? parseInt(courseForm.hours, 10) : null,
      });
      for (let i = 0; i < curriculum.length; i++) {
        await addLessonToCourse(course.id, curriculum[i].id, i + 1);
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
    handleListAdd,
    handleListRemove,
    handleListEdit,
    overlay,
    handleShowLessonPreview,
    handleClosePreview,
    currentLesson,
  };
}
