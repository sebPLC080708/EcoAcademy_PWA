import "./SearchBar.css";

export function SearchBar({ onChange, value }) {
  return (
    <div className="searchbar-container">
      <input
        type="text"
        name="course-searchbar"
        id="searchbar"
        className="searchbar"
        placeholder="Busca un curso"
        onChange={onChange}
        value={value}
      />
    </div>
  );
}
