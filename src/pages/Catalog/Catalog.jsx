import { useLoaderData } from "react-router";
import { useSearchCourses } from "../../hooks/useSearchCourses";
import { SearchBar } from "../../components/SearchBar/SearchBar";
import "./Catalog.css";
import CourseCard from "../../components/CourseCard/CourseCard";
import { capitalizeFirstLetter } from "../../utils/capitalizeFirstLetter";

export function Catalog() {
  const unfilteredCourses = useLoaderData();
  const {
    handleChange,
    courses,
    handleClick,
    currentCategory,
    query,
    clearFilters,
    isFiltered,
  } = useSearchCourses(unfilteredCourses);
  const categories = [
    ...new Set(unfilteredCourses.map((c) => capitalizeFirstLetter(c.category))),
  ];

  return (
    <section className="catalog-page">
      <header className="catalog-header">
        <div className="catalog-header-content">
          <h1>Explora nuestro catálogo de cursos</h1>
          <p>
            Adquiere nuevas competencias en sostenibilidad y medio ambiente con
            expertos de la industria.
          </p>
          <SearchBar onChange={handleChange} value={query} />
        </div>
      </header>

      <div className="catalog-container">
        <aside className="catalog-filters">
          <h3>Filtra por categorías</h3>
          <div className="category-list">
            {categories.map((cat) => (
              <button
                key={cat}
                className={`category-pill ${currentCategory === cat ? "active" : ""}`}
                onClick={() => handleClick(cat)}
              >
                {cat}
              </button>
            ))}
            {isFiltered && (
              <button className="category-clear" onClick={clearFilters}>
                Limpiar filtros
              </button>
            )}
          </div>
        </aside>

        <main className="catalog-content">
          {courses.length > 0 ? (
            <>
              <div className="results-info">
                <span>Mostrando {courses.length} cursos disponibles</span>
              </div>
              <div className="catalog-grid">
                {courses.map((card) => {
                  console.log(card);
                  return (
                    <CourseCard
                      key={card.id}
                      course={card}
                      url={`/courses/${card.id}/presentation`}
                    />
                  );
                })}
              </div>
            </>
          ) : (
            /* Estado vacío profesional */
            <div className="no-results-state">
              <div className="no-results-icon">🔍</div>
              <h2>No encontramos lo que buscas</h2>
              <p>
                No hay cursos que coincidan con tu búsqueda o categoría actual.
                Prueba ajustando los filtros o revisa la ortografía.
              </p>
              <button className="btn-reset-catalog" onClick={clearFilters}>
                Ver todos los cursos
              </button>
            </div>
          )}
        </main>
      </div>
    </section>
  );
}
