import { useSearchParams } from "react-router";

export function useSearchCourses(coursesToFilter) {
  const [searchParams, setSearchParams] = useSearchParams();

  const query = searchParams.get("q") || "";
  const category = searchParams.get("category") || "";

  const lowerQuery = query.toLowerCase();
  const lowerCategory = category.toLocaleLowerCase();

  function handleChange(e) {
    const value = e.target.value;
    setSearchParams((prev) => {
      if (!value) prev.delete("q");
      else prev.set("q", value);
      return prev;
    });
  }

  function handleClick(categoryValue) {
    setSearchParams((prev) => {
      if (!categoryValue || category == categoryValue) {
        prev.delete("category");
      } else {
        prev.set("category", categoryValue);
      }
      return prev;
    });
  }

  function clearFilters() {
    setSearchParams({});
  }

  const courses = (coursesToFilter || []).filter((course) => {
    const titleMatch = course.title?.toLowerCase().includes(lowerQuery);
    const authorMatch = course.author?.toLowerCase().includes(lowerQuery);
    const categoryMatch =
      !lowerCategory || course.category?.toLowerCase() === lowerCategory;

    return (titleMatch || authorMatch) && categoryMatch;
  });

  return {
    handleChange,
    courses,
    query,
    handleClick,
    currentCategory: category,
    clearFilters,
    isFiltered: !!(query || category),
  };
}
