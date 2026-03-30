import { useState } from "react";
import validators from "../utils/validators";

export function useProfileForm(initialData) {
  const [formData, setFormData] = useState({
    name: initialData.name,
    email: initialData.email,
    school: initialData.school,
    username: initialData.username,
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

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    validate(name, value);
  }

  function validateAll() {
    const newErrors = {};
    Object.keys(formData).forEach((field) => {
      const error = validators[field]?.(formData[field]);
      if (error) newErrors[field] = error;
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  return { formData, errors, handleChange, validateAll };
}
