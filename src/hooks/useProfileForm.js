import { useState, useRef } from "react";
import validators from "../utils/validators";
import { uploadProfileImage } from "../api/upload";
import { updateUserProfile } from "../api/user";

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
      if (field === "profile_img") return;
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

    // Show a local blob preview immediately while upload happens
    const blobUrl = URL.createObjectURL(file);
    setProfileImg(blobUrl);

    try {
      const url = await uploadProfileImage(file);
      // Auto-save the new URL to the DB — no need to click "Guardar cambios"
      await updateUserProfile({ profile_img: url });
      setProfileImg(url);
      setFormData((prev) => ({ ...prev, profile_img: url }));
    } catch (err) {
      console.error("Error al subir imagen:", err.message);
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
