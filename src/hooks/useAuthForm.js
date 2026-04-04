import { useState } from "react";
import validators from "../utils/validators";

export function useAuthForm() {
  const [formInfo, setFormInfo] = useState({
    email: "",
    password: "",
    name: "",
    username: "",
  });
  const [errors, setErrors] = useState({});

  function validate(field, value) {
    setErrors((prev) => {
      const next = { ...prev };
      const error = validators[field]?.(value);

      if (error) {
        next[field] = error;
      } else {
        delete next[field];
      }

      return next;
    });
  }

  // Uses the hook's own formInfo state — no parameter needed.
  // Returns true if all fields pass validation, false if any fail.
  function validateAll() {
    const newErrors = {};
    Object.keys(formInfo).forEach((field) => {
      // Skip fields with empty string — they haven't been touched (e.g. Login doesn't use 'name')
      if (formInfo[field] === "") return;
      const error = validators[field]?.(formInfo[field]);
      if (error) newErrors[field] = error;
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setFormInfo((prev) => ({ ...prev, [name]: value }));
  }

  function handleBlur(e) {
    const { name, value } = e.target;
    validate(name, value);
  }

  return {
    validateAll,
    formInfo,
    errors,
    handleChange,
    setFormInfo,
    handleBlur,
  };
}
