import { useState, useRef } from "react";
import validators from "../utils/validators";
import { uploadProfileImage } from "../api/upload";

export function useProfileForm(initialData) {
  const [formData, setFormData] = useState({
    name: initialData.name,
    email: initialData.email,
    school: initialData.school,
    username: initialData.username,
    profile_img: initialData.profile_img,
  });

  const [showOverlay, setShowOverlay] = useState(false);
  const [orgCode, setOrgCode] = useState("");
  const [errors, setErrors] = useState({});
  const [profileImg, setProfileImg] = useState(initialData.profile_img);
  const fileInputRef = useRef(null);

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

  function getChangedFields(original, current) {
    const changes = {};
    Object.keys(current).forEach((key) => {
      if (current[key] !== original[key]) {
        changes[key] = current[key];
      }
    });
    return changes;
  }

  async function handleImageChange(e) {
    const file = e.target.files[0];
    if (!file) return;

    // Show a local preview immediately — no need to wait for the server
    setProfileImg(URL.createObjectURL(file));

    try {
      const url = await uploadProfileImage(file);
      // Replace local blob URL with the real server URL
      setProfileImg(url);
      setFormData((prev) => ({ ...prev, profile_img: url }));
    } catch (err) {
      console.error("Error al subir imagen:", err.message);
      // Revert preview to the original image if upload fails
      setProfileImg(initialData.profile_img);
    }
  }

  return {
    formData,
    errors,
    handleChange,
    validateAll,
    getChangedFields,
    handleImageChange,
    profileImg,
    fileInputRef,
    showOverlay,
    setShowOverlay,
    orgCode,
    setOrgCode,
  };
}
