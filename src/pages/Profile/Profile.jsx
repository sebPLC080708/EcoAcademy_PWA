import "./Profile.css";
import InfoField from "../../components/InfoField/InfoField";
import { useLoaderData, useNavigate } from "react-router";
import { useProfileForm } from "../../hooks/useProfileForm";
import { updateUserProfile } from "../../api/user";
import { useState } from "react";
import { joinUserToOrganization } from "../../api/organizations";

function Profile() {
  const { userInfo, userInOrg } = useLoaderData();
  const {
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
  } = useProfileForm(userInfo);

  const navigate = useNavigate();
  const [submitError, setSubmitError] = useState(null);
  const [orgError, setOrgError] = useState(null);

  async function handleJoinOrg(e) {
    e.preventDefault();
    setOrgError(null);
    try {
      await joinUserToOrganization(orgCode);
      setShowOverlay(false);
      navigate(0);
    } catch {
      setOrgError("Código inválido o error al unirse a la organización");
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitError(null);
    if (!validateAll()) return;

    const changes = getChangedFields(userInfo, formData);
    if (Object.keys(changes).length === 0) return;

    try {
      await updateUserProfile(changes);
      navigate(0);
    } catch (err) {
      setSubmitError(err.message ?? "Error al guardar cambios");
    }
  }

  return (
    <section className="profile-layout">
      {showOverlay && (
        <div className="overlay-screen">
          <div className="overlay-title-container">
            <h3 className="overlay-title">Unirse a organizacion</h3>
          </div>
          <div className="join-org-form-container">
            <form className="join-org-form" onSubmit={handleJoinOrg}>
              <input
                className="join-org-input"
                type="text"
                placeholder="Codigo de la organizacion"
                value={orgCode}
                onChange={(e) => setOrgCode(e.target.value)}
              />
              {orgError && <p className="auth-error">{orgError}</p>}
              <button className="join-org-form-submit" type="submit">
                Unirse
              </button>
              <button
                className="cancel-join-org-btn"
                type="button"
                onClick={() => setShowOverlay(false)}
              >
                Cancelar
              </button>
            </form>
          </div>
        </div>
      )}
      <div className="picture-row">
        <div
          className="pic-container"
          onClick={() => fileInputRef.current.click()}
        >
          {profileImg || userInfo.profileImg ? (
            <img
              src={profileImg || userInfo.profileImg}
              alt="Foto de perfil"
              className="profile-pic"
            />
          ) : (
            <div className="profile-pic-placeholder">
              {userInfo.name?.charAt(0).toUpperCase() ?? "?"}
            </div>
          )}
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
          {userInOrg ? (
            <p className="system-info">Ya estas en una organizacion</p>
          ) : (
            <button
              className="join-org-btn"
              type="button"
              onClick={() => setShowOverlay(!showOverlay)}
            >
              Unirse a una organizacion
            </button>
          )}
          <button
            className="submit-profile-info"
            type="submit"
            disabled={uploading}
          >
            {uploading ? "Subiendo imagen..." : "Guardar cambios"}
          </button>
        </form>
      </div>
    </section>
  );
}

export default Profile;
