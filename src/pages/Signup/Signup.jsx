import { useState } from "react";
import { Link, useNavigate } from "react-router";
import InfoField from "../../components/InfoField/InfoField";
import { useAuthForm } from "../../hooks/useAuthForm";
import { useAuth } from "../../hooks/useAuth";
import logo from "../../assets/images/logo_circular.svg";
import "./Signup.css";

function Signup() {
  const { signup } = useAuth();
  const { validateAll, handleChange, formInfo, errors, handleBlur } =
    useAuthForm();
  const navigate = useNavigate();
  const [authError, setAuthError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setAuthError(null);
    if (!validateAll(["name", "username", "email", "password"])) return;

    try {
      await signup({
        email: formInfo.email,
        password: formInfo.password,
        name: formInfo.name,
        username: formInfo.username,
      });
      navigate("/diagnostic");
    } catch (err) {
      setAuthError(err.message);
    }
  }

  return (
    <section className="layout">
      <div className="left">
        <Link to="/" className="logo-link">
          <img src={logo} alt="EcoAcademy" className="logo-overlay" />
        </Link>
      </div>
      <div className="right">
        <div>
          <h1 className="form-title">Crear una cuenta nueva</h1>
          <hr className="title-hr" />
        </div>
        <form onSubmit={handleSubmit} className="user-form">
          <div className="form-container">
            <InfoField
              label={"Nombre completo"}
              inputType={"text"}
              name={"name"}
              id={"userFullName"}
              value={formInfo.name}
              onBlur={handleBlur}
              error={errors.name}
              onChange={handleChange}
            />
            <InfoField
              label={"Nombre de usuario"}
              inputType={"text"}
              name={"username"}
              id={"userUsername"}
              value={formInfo.username}
              onChange={handleChange}
              error={errors.username}
              onBlur={handleBlur}
            />
            <InfoField
              label={"Correo Electronico"}
              inputType={"text"}
              name={"email"}
              id={"userEmail"}
              value={formInfo.email}
              onChange={handleChange}
              error={errors.email}
              onBlur={handleBlur}
            />
            <div className="password-wrapper">
              <InfoField
                label={"Contraseña"}
                inputType={showPassword ? "text" : "password"}
                name={"password"}
                id={"userPassword"}
                value={formInfo.password}
                onChange={handleChange}
                error={errors.password}
                onBlur={handleBlur}
              />
              <button
                type="button"
                className="toggle-password-btn"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={
                  showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                }
              >
                {showPassword
                  ? "🙈 Ocultar contraseña"
                  : "👁 Mostrar contraseña"}
              </button>
            </div>
            {authError && <p className="auth-error">{authError}</p>}
            <button className="form-button" type="submit">
              Crear cuenta nueva
            </button>
            <div className="link-container">
              <Link to="/auth/login" className="link">
                Ya tienes una cuenta ? Inicia sesion
              </Link>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}

export default Signup;
