import { useLoaderData } from "react-router";
import { useSearchCourses } from "../../hooks/useSearchCourses";
import { SearchBar } from "../../components/SearchBar/SearchBar";
import "./Catalog.css";
import CourseCard from "../../components/CourseCard/CourseCard";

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
  const categories = [...new Set(unfilteredCourses.map((c) => c.category))];

  if (courses.length === 0) {
    return (
      <div className="no-results-container">
        <p>No se encontraron resultados para tu búsqueda.</p>
        <SearchBar onChange={handleChange} />
        <button className="category-filter-clearer" onClick={clearFilters}>
          Restablecer búsqueda
        </button>
      </div>
    );
  }

  return (
    <section className="main">
      <div className="course-counter">
        <div className="catalog-header-row">
          <h2>Explora nuestro catalogo de cursos !</h2>
        </div>
        <hr />
      </div>
      <SearchBar onChange={handleChange} />
      <div className="category-filter-container">
        <h3>Filtra por categorías:</h3>
        <div className="category-buttons-scroll">
          {categories.map((cat) => (
            <button
              key={cat}
              className={`category-filter ${currentCategory === cat ? "active" : ""}`}
              onClick={() => handleClick(cat)}
            >
              {cat}
            </button>
          ))}
          {isFiltered && (
            <button className="category-filter-clearer" onClick={clearFilters}>
              Ver todos los cursos
            </button>
          )}
        </div>
      </div>
      <div className="course-layout">
        {courses.map((card) => (
          <div className="course" key={card.id}>
            <CourseCard
              course={card}
              url={`/courses/${card.id}/presentation`}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
