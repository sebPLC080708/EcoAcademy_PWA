import "./Home.css";
import { Link } from "react-router";
import { useAuth } from "../../hooks/useAuth";

function Home() {
  const { isAuthenticated } = useAuth();
  return (
    <>
      <section className="hero">
        <div className="title-container">
          <h1 className="title">EcoAcademy</h1>
          <h2 className="subtitle">
            Plataforma digital de educación ecológica y sostenibilidad ambiental
          </h2>
          <Link to={isAuthenticated ? "/dashboard" : "/auth/signup"}>
            <button className="button-cta" type="button">
              Unete a nosotros
            </button>
          </Link>
        </div>
      </section>
      <section className="benefits-section">
        <div className="benefit">
          <div className="benefit-img-container">
            <img
              src="https://picsum.photos/200/300"
              alt="benefit"
              className="benefit-img"
            />
          </div>
          <div className="benefit-text">
            EcoAcademy integra contenidos de educación ambiental alineados al
            Marco Curricular NEM-DGETI, garantizando que cada módulo refuerza
            competencias oficiales CNEyT sin carga adicional para docentes ni
            estudiantes. Aprender con propósito y con respaldo curricular real.
          </div>
        </div>
        <div className="benefit">
          <div className="benefit-img-container">
            <img
              src="https://picsum.photos/200/300"
              alt="benefit"
              className="benefit-img"
            />
          </div>
          <div className="benefit-text">
            Obtén certificaciones digitales verificables al completar cada
            módulo de la plataforma. Nuestras insignias y badges fortalecen el
            portafolio académico de cada estudiante para su ingreso a la
            universidad o al mundo laboral, reconociendo el aprendizaje
            ambiental como una competencia real y valorada.
          </div>
        </div>
        <div className="benefit">
          <div className="benefit-img-container">
            <img
              src="https://picsum.photos/200/300"
              alt="benefit"
              className="benefit-img"
            />
          </div>
          <div className="benefit-text">
            Cada reto semanal impulsa proyectos ecológicos verificables en tu
            escuela y comunidad: gestión de residuos, ahorro de agua,
            reforestación y reducción de consumo energético. Medimos el impacto
            ambiental real que tú y tu plantel generan.
          </div>
        </div>
        <div className="benefit">
          <div className="benefit-img-container">
            <img
              src="https://picsum.photos/200/300"
              alt="benefit"
              className="benefit-img"
            />
          </div>
          <div className="benefit-text">
            Nuestra plataforma integra gamificación, flipped learning y
            microlearning para hacer del aprendizaje ambiental una experiencia
            activa, dinámica y motivadora. Retos, puntos, rankings y
            retroalimentación inmediata convierten cada sesión en una
            oportunidad de crecer y competir sanamente.
          </div>
        </div>
        <div className="benefit">
          <div className="benefit-img-container">
            <img
              src="https://picsum.photos/200/300"
              alt="benefit"
              className="benefit-img"
            />
          </div>
          <div className="benefit-text">
            Docentes, estudiantes e instituciones tienen su propio espacio en
            EcoAcademy. Los maestros acceden a planes didácticos listos para
            usar, rúbricas y dashboards de progreso en tiempo real. Las
            instituciones obtienen reportes automatizados con evidencia medible
            para procesos de acreditación y certificaciones ambientales.
          </div>
        </div>
        <div className="benefit">
          <div className="benefit-img-container">
            <img
              src="https://picsum.photos/200/300"
              alt="benefit"
              className="benefit-img"
            />
          </div>
          <div className="benefit-text">
            EcoAcademy es una aplicación web progresiva (PWA) con arquitectura
            offline-first: descarga los módulos una vez y accede desde cualquier
            lugar, aunque no tengas internet. Diseñada para la realidad de los
            bachilleratos tecnológicos mexicanos, disponible para todos sin
            importar las condiciones de conectividad.
          </div>
        </div>
      </section>
      <section className="examples-section">
        <div className="carrousel-layout">
          <div className="carrousel-container">
            <button className="carrousel-btn-prev">◀</button>
            <div className="carrousel-window">
              <div className="carrousel-track">
                <div className="carrousel-slide">
                  <img
                    src="https://picsum.photos/200/300"
                    alt="slide"
                    className="slide"
                  />
                  <p>Placeholder</p>
                </div>
                <div className="carrousel-slide">
                  <img
                    src="https://picsum.photos/200/300"
                    alt="slide"
                    className="slide"
                  />
                  <p>Placeholder</p>
                </div>
                <div className="carrousel-slide">
                  <img
                    src="https://picsum.photos/200/300"
                    alt="slide"
                    className="slide"
                  />
                  <p>Placeholder</p>
                </div>
              </div>
            </div>
            <button className="carrousel-btn-next">▶</button>
          </div>
        </div>
        <div className="example-container">
          En Tamaulipas, el 54.2% de los estudiantes de nivel medio superior
          reciben educación ambiental de forma ocasional o nula. EcoAcademy
          nació precisamente para cambiar eso: somos una plataforma digital
          accesible, pedagógicamente sólida y culturalmente relevante, diseñada
          para que cada estudiante de bachillerato tecnológico pueda convertirse
          en un agente de cambio ambiental real en su comunidad. A tan solo $80
          MXN por alumno al año, llevamos educación ambiental de calidad a donde
          más se necesita.
        </div>
      </section>
    </>
  );
}

export default Home;
