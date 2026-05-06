import { useState } from "react";
import { createLesson, updateLesson } from "../api/lessons.js";
import validators from "../utils/validators.js";

//initialData = {id, category, lessonContent: {title, rawContent}}
export function useLessonCreator(onCreated, initialData) {
  const [lessonTitle, setLessonTitle] = useState(
    initialData ? initialData.lessonContent.title : "",
  );
  const [category, setCategory] = useState(
    initialData ? initialData.category : "lecture",
  );
  const [rawContent, setRawContent] = useState(
    initialData ? initialData.lessonContent.rawContent : [],
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  function handleChangeCategory(e) {
    const value = e.target.value;
    if (value === "quiz") {
      setRawContent([{ statement: "", options: [] }]);
    } else if (value === "lecture") {
      setRawContent([]);
    } else {
      setRawContent("");
    }
    setCategory(value);
  }

  function clearState() {
    setLessonTitle("");
    setCategory("lecture");
    setRawContent([]);
    setLoading(false);
    setError(null);
  }

  function validate(field, value) {
    setError((prev) => {
      const next = { ...prev };
      const fieldError = validators[field]?.(value);
      if (fieldError) {
        next[field] = fieldError;
      } else {
        delete next[field];
      }
      return next;
    });
  }

  function handleSetLessonTitle(e) {
    const value = e.target.value;
    setLessonTitle(value);
    validate("lessonTitle", value);
  }

  async function handleCreateLesson() {
    const isEditing = !!initialData?.id;
    if (lessonTitle === "") return;
    setLoading(true);
    try {
      const data = {
        category,
        lessonContent: { title: lessonTitle, rawContent },
      };
      const response = isEditing
        ? await updateLesson(initialData.id, data)
        : await createLesson(data);
      clearState();
      onCreated(response);
    } catch (err) {
      setError({ general: "Error al crear la lección. Inténtalo de nuevo." });
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return {
    lessonTitle,
    handleSetLessonTitle,
    category,
    rawContent,
    setRawContent,
    loading,
    error,
    handleChangeCategory,
    handleCreateLesson,
  };
}
