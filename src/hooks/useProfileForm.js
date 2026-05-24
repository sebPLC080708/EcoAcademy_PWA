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
  });

  const [showOverlay, setShowOverlay] = useState(false);
  const [orgCode, setOrgCode] = useState("");
  const [errors, setErrors] = useState({});
  const [profileImg, setProfileImg] = useState(initialData.profileImg);
  const [uploading, setUploading] = useState(false);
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

    const blobUrl = URL.createObjectURL(file);
    setProfileImg(blobUrl);
    setUploading(true);

    try {
      const url = await uploadProfileImage(file);
      await updateUserProfile({ profile_img: url });
      setProfileImg(url);
    } catch (err) {
      console.error("Error al subir imagen:", err.message);
      setProfileImg(initialData.profileImg);
    } finally {
      setUploading(false);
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
    uploading,
    fileInputRef,
    showOverlay,
    setShowOverlay,
    orgCode,
    setOrgCode,
  };
}
