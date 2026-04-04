import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import InfoField from "../../components/InfoField/InfoField";
import { useAuthForm } from "../../hooks/useAuthForm";
import { useAuth } from "../../hooks/useAuth";
import "./Login.css";

function Login() {
  const { validateAll, formInfo, setFormInfo } = useAuthForm();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [authError, setAuthError] = useState(null);
  const location = useLocation();

  async function handleSubmit(e) {
    e.preventDefault();
    setAuthError(null);
    if (!validateAll()) return;

    try {
      await login({ email: formInfo.email, password: formInfo.password });
      console.log("FROM:", location.state?.from);
      navigate(
        location.state?.from?.pathname ?? location.state?.from ?? "/dashboard",
      );
    } catch (err) {
      setAuthError(err.message);
    }
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setFormInfo((prev) => ({ ...prev, [name]: value }));
  }

  return (
    <section className="layout">
      <div className="left">
        <Link to="/" className="logo-link">
          <img
            src="../../assets/images/logo_circular.svg"
            alt="EcoAcademy"
            className="logo-overlay"
          />
        </Link>
      </div>
      <div className="right">
        <div>
          <h1 className="form-title">Iniciar Sesion</h1>
          <hr className="title-hr" />
        </div>
        <form onSubmit={handleSubmit} className="user-form">
          <div className="form-container">
            <InfoField
              label={"Correo Electronico"}
              inputType={"text"}
              name={"email"}
              id={"userEmail"}
              value={formInfo.email}
              onChange={handleChange}
            />
            <InfoField
              label={"Contraseña"}
              inputType={"password"}
              name={"password"}
              id={"userPassword"}
              value={formInfo.password}
              onChange={handleChange}
            />
            {authError && <p className="auth-error">{authError}</p>}
            <button className="form-button">Iniciar Sesion</button>
            <div className="link-container">
              <Link to="/auth/signup" className="link">
                No tienes una cuenta ? Crea una
              </Link>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}

export default Login;
