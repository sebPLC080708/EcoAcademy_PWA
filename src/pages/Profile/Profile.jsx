import "./Profile.css";
import InfoField from "../../components/InfoField/InfoField";
import { useLoaderData, useNavigate } from "react-router";
import { useProfileForm } from "../../hooks/useProfileForm";
import { updateUserProfile } from "../../api/user";
import { useState } from "react";

function Profile() {
  const userInfo = useLoaderData();
  const {
    formData,
    errors,
    handleChange,
    validateAll,
    getChangedFields,
    handleImageChange,
    profileImg,
    fileInputRef,
  } = useProfileForm(userInfo);

  const navigate = useNavigate();
  const [submitError, setSubmitError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitError(null);
    if (!validateAll()) return;

    const changes = getChangedFields(userInfo, formData);
    if (Object.keys(changes).length === 0) return;

    try {
      await updateUserProfile(changes);
      navigate(0); // Refresh the page to reload updated data from the server
    } catch (err) {
      setSubmitError(err.message ?? "Error al guardar cambios");
    }
  }

  return (
    <section className="profile-layout">
      <div className="picture-row">
        <div
          className="pic-container"
          onClick={() => fileInputRef.current.click()}
        >
          <img
            src={profileImg || userInfo.profile_img}
            alt="Foto de perfil"
            className="profile-pic"
          />
        </div>
      </div>
      <div className="info-row">
        <form onSubmit={handleSubmit}>
          <input
            type="file"
            accept="image/jpeg, image/png, image/webp"
            onChange={handleImageChange}
            ref={fileInputRef}
            style={{ display: "none" }}
            name="profile_img"
            id="profilepic"
          />
          <InfoField
            label={"Nombre completo"}
            inputType={"text"}
            name={"name"}
            id={"studentName"}
            value={formData.name}
            onChange={handleChange}
            error={errors.name}
          />
          <InfoField
            label={"Correo electronico"}
            inputType={"text"}
            name={"email"}
            id={"studentEmail"}
            value={formData.email}
            onChange={handleChange}
            error={errors.email}
          />
          <InfoField
            label={"Escuela actual"}
            inputType={"text"}
            name={"school"}
            id={"studentSchool"}
            value={formData.school}
            onChange={handleChange}
            error={errors.school}
          />
          <InfoField
            label={"Nombre de usuario"}
            inputType={"text"}
            name={"username"}
            id={"studentUsername"}
            value={formData.username}
            onChange={handleChange}
            error={errors.username}
          />
          {submitError && <p className="auth-error">{submitError}</p>}
          <button className="submit-profile-info" type="submit">
            Guardar cambios
          </button>
        </form>
      </div>
    </section>
  );
}

export default Profile;
