import "./Profile.css";
import InfoField from "../../components/InfoField/InfoField";
import { useLoaderData } from "react-router";
import { useProfileForm } from "../../hooks/useProfileForm";

function Profile() {
  const userInfo = useLoaderData();
  const { formData, errors, handleChange, validateAll } =
    useProfileForm(userInfo);

  function handleSubmit(e) {
    e.preventDefault();

    if (!validateAll()) return;
    alert("Cambios guardados (mock)");
  }

  return (
    <section className="profile-layout">
      <div className="picture-row">
        <div className="pic-container">
          <img
            src={userInfo.profileImg}
            alt="profile Picture"
            className="profile-pic"
          />
        </div>
      </div>
      <div className="info-row">
        <form onSubmit={handleSubmit}>
          <InfoField
            label={"Full name"}
            inputType={"text"}
            name={"name"}
            id={"studentName"}
            value={formData.name}
            onChange={handleChange}
            error={errors.name}
          />
          <InfoField
            label={"Email address"}
            inputType={"text"}
            name={"email"}
            id={"studentEmail"}
            value={formData.email}
            onChange={handleChange}
            error={errors.email}
          />
          <InfoField
            label={"Current School"}
            inputType={"text"}
            name={"school"}
            id={"studentSchool"}
            value={formData.school}
            onChange={handleChange}
            error={errors.school}
          />
          <InfoField
            label={"Username"}
            inputType={"text"}
            name={"username"}
            id={"studentUsername"}
            value={formData.username}
            onChange={handleChange}
            error={errors.username}
          />
          <button className="submit-profile-info" type="submit">
            Salir y guardar cambios
          </button>
        </form>
      </div>
    </section>
  );
}

export default Profile;
