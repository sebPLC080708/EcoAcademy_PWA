import "./Profile.css";
import InfoField from "../../components/InfoField/InfoField";
import { useLoaderData } from "react-router";
import { useProfileForm } from "../../hooks/useProfileForm";

function Profile() {
  const userInfo = useLoaderData(); //Carga datos del loader, un objeto MOCK por ahora
  const { formData, errors, handleChange, validateAll } =
    useProfileForm(userInfo); //Llama a useProfileForm pasando el objeto MOCK
  //Las 2 funciones vienen de useProfileForm

  function handleSubmit(e) {
    e.preventDefault(); //Previene que se recargue la pagina

    if (!validateAll()) return; //Evalua el booleano regresado, si no hay errores, permite guardar cambios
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
        <form onSubmit={handleSubmit} encType="multipart/form-data">
          <InfoField
            label={"Full name"}
            inputType={"text"}
            name={"name"}
            id={"studentName"}
            value={formData.name} //El valor inicial de cada input es el que venga en el objeto de info de usuario
            onChange={handleChange} //Llama a handleChange cuando cambia
            error={errors.name} //Si hay error (string) se renderiza, si no hay (null) no aparece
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
