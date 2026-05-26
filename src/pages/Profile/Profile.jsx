import "./Profile.css";
import InfoField from "../../components/InfoField/InfoField";
import { useLoaderData, useNavigate } from "react-router";
import { useProfileForm } from "../../hooks/useProfileForm";
import { updateUserProfile, changeUserPassword } from "../../api/user";
import { PointsCounter } from "../../components/PointsCounter/PointsCounter.jsx";
import { useState } from "react";
import { joinUserToOrganization } from "../../api/organizations";

const EMPTY_PWD = { currentPassword: "", newPassword: "", confirmPassword: "" };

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
  const [showPwdOverlay, setShowPwdOverlay] = useState(false);
  const [pwdForm, setPwdForm] = useState(EMPTY_PWD);
  const [pwdError, setPwdError] = useState(null);
  const [pwdSuccess, setPwdSuccess] = useState(null);
  const [pwdSubmitting, setPwdSubmitting] = useState(false);

  async function handleChangePassword(e) {
    e.preventDefault();
    setPwdError(null);
    setPwdSuccess(null);

    if (pwdForm.newPassword.length < 8) {
      setPwdError("La nueva contraseña debe tener al menos 8 caracteres");
      return;
    }
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      setPwdError("La nueva contraseña y su confirmación no coinciden");
      return;
    }

    setPwdSubmitting(true);
    try {
      await changeUserPassword({
        currentPassword: pwdForm.currentPassword,
        newPassword: pwdForm.newPassword,
      });
      setPwdSuccess("Contraseña actualizada correctamente");
      setPwdForm(EMPTY_PWD);
      setTimeout(() => {
        setShowPwdOverlay(false);
        setPwdSuccess(null);
      }, 1500);
    } catch (err) {
      setPwdError(err.message ?? "Error al cambiar contraseña");
    } finally {
      setPwdSubmitting(false);
    }
  }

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

      {showPwdOverlay && (
        <div className="overlay-screen">
          <div className="overlay-title-container">
            <h3 className="overlay-title">Cambiar contraseña</h3>
          </div>
          <div className="join-org-form-container">
            <form className="join-org-form" onSubmit={handleChangePassword}>
              <input
                className="join-org-input"
                type="password"
                placeholder="Contraseña actual"
                value={pwdForm.currentPassword}
                autoComplete="current-password"
                onChange={(e) =>
                  setPwdForm((prev) => ({
                    ...prev,
                    currentPassword: e.target.value,
                  }))
                }
              />
              <input
                className="join-org-input"
                type="password"
                placeholder="Nueva contraseña (mín. 8)"
                value={pwdForm.newPassword}
                autoComplete="new-password"
                onChange={(e) =>
                  setPwdForm((prev) => ({
                    ...prev,
                    newPassword: e.target.value,
                  }))
                }
              />
              <input
                className="join-org-input"
                type="password"
                placeholder="Confirmar nueva contraseña"
                value={pwdForm.confirmPassword}
                autoComplete="new-password"
                onChange={(e) =>
                  setPwdForm((prev) => ({
                    ...prev,
                    confirmPassword: e.target.value,
                  }))
                }
              />
              {pwdError && <p className="auth-error">{pwdError}</p>}
              {pwdSuccess && <p className="pwd-success">{pwdSuccess}</p>}
              <button
                className="join-org-form-submit"
                type="submit"
                disabled={pwdSubmitting}
              >
                {pwdSubmitting ? "Guardando..." : "Actualizar contraseña"}
              </button>
              <button
                className="cancel-join-org-btn"
                type="button"
                onClick={() => {
                  setShowPwdOverlay(false);
                  setPwdForm(EMPTY_PWD);
                  setPwdError(null);
                  setPwdSuccess(null);
                }}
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

      {userInfo.role === "student" && (
        <div className="profile-points-row">
          <PointsCounter points={userInfo.totalPoints} variant="large" />
        </div>
      )}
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
            <div className="org-info-card">
              <div className="org-info-header">
                <span className="org-info-icon" aria-hidden="true"></span>{" "}
                {/* Agregar feature de subir logo de organizacion*/}
                <div className="org-info-text">
                  <p className="org-info-label">Organización</p>
                  <p className="org-info-name">
                    {userInOrg.organizationName ?? "Tu organización"}
                  </p>
                </div>
              </div>
              <dl className="org-info-meta">
                <div className="org-info-meta-row">
                  <dt>Código</dt>
                  <dd>{userInOrg.organizationCode ?? "—"}</dd>
                </div>
                <div className="org-info-meta-row">
                  <dt>Te uniste</dt>
                  <dd>
                    {userInOrg.joinedAt
                      ? new Date(userInOrg.joinedAt).toLocaleDateString(
                          "es-MX",
                          { year: "numeric", month: "long", day: "numeric" },
                        )
                      : "—"}
                  </dd>
                </div>
                <div className="org-info-meta-row">
                  <dt>Rol</dt>
                  <dd>{userInOrg.role ?? "miembro"}</dd>
                </div>
              </dl>
            </div>
          ) : (
            <div className="join-org-block">
              <p className="join-org-hint">
                ¿Tu escuela usa EcoAcademy? Ingresa el código que te dieron para
                unirte y aparecer en tu grupo.
              </p>
              <button
                className="join-org-btn"
                type="button"
                onClick={() => setShowOverlay(!showOverlay)}
              >
                Unirse a una organización
              </button>
            </div>
          )}
          <button
            type="button"
            className="change-pwd-btn"
            onClick={() => setShowPwdOverlay(true)}
          >
            Cambiar contraseña
          </button>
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
