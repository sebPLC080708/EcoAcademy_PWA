import "./Course.css";
import { useLoaderData } from "react-router";
import { useMatches } from "react-router";

function Course() {
  const course = useLoaderData();
  return (
    <section className="course-layout">
      <h1 className="title">{course.title}</h1>
      <h2 className="author">{course.author}</h2>
    </section>
  );
}

export default Course;
