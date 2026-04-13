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

  // Returns true if all required fields pass validation, false if any fail.
  // requiredFields declares which fields must be validated on submit.
  // This allows the same hook to work for Login (['email','password'])
  // and Signup (['name','username','email','password']) without cross-contamination.
  function validateAll(requiredFields) {
    const newErrors = {};
    requiredFields.forEach((field) => {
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
