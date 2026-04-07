import "./CourseCard.css";
import { Link } from "react-router";

function CourseCard({ course }) {
  const url = `/courses/${course.id}`;
  return (
    <Link to={url} className="course-link">
      <div className="card">
        <div className="course-container">
          <img src={course.img} alt="course-picture" className="course-pic" />
        </div>
        <div className="info-container">
          <div className="card-title">{course.title}</div>
          <div className="card-author">{course.author}</div>
          <div className="card-hours">{course.hours} hours</div>
        </div>
      </div>
    </Link>
  );
}

export default CourseCard;
