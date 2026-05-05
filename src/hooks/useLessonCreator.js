import { useState } from "react";
import { createLesson } from "../api/lessons.js";
import validators from "../utils/validators.js";

export function useLessonCreator(onCreated) {
  const [lessonTitle, setLessonTitle] = useState("");
  const [category, setCategory] = useState("lecture");
  const [rawContent, setRawContent] = useState([]);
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
    if (lessonTitle === "") return;
    setLoading(true);
    try {
      const data = {
        category,
        lessonContent: { title: lessonTitle, rawContent },
      };
      const response = await createLesson(data);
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
