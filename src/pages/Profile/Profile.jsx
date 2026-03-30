import "./Profile.css";
import InfoField from "../../components/infoField/infoField";
import { useState } from "react";
import { useLoaderData } from "react-router";

function Profile() {
  const userInfo = useLoaderData();
  const [formData, setFormData] = useState({
    name: userInfo.name,
    email: userInfo.email,
    school: userInfo.school,
    username: userInfo.username,
  });

  const [errors, setErrors] = useState({});

  const validators = {
    email: (value) => (!value.includes("@") ? "Debe incluir @" : null),

    school: (value) => (value.trim() === "" ? "Escuela requerida" : null),

    name: (value) => (value.trim() === "" ? "Nombre requerido" : null),

    username: (value) => (value.length < 5 ? "Minimo 5 caracteres" : null),
  };

  function validate(field, value) {
    setErrors((prev) => {
      const newErrors = { ...prev };

      const errorMessage = validators[field]?.(value);

      if (errorMessage) {
        newErrors[field] = errorMessage;
      } else {
        delete newErrors[field];
      }

      return newErrors;
    });
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    validate(name, value);
  };

  function handleSubmit(e) {
    e.preventDefault();

    const newErrors = {};

    Object.keys(formData).forEach((field) => {
      const value = formData[field];
      const errorMessage = validators[field]?.(value);

      if (errorMessage) {
        newErrors[field] = errorMessage;
      }
    });

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    console.log("Formulario válido", formData);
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
            label={"Email adress"}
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
