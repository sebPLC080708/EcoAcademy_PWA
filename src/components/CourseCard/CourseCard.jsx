import "./CourseCard.css";
import { Link } from "react-router";

function CourseCard({ title, author, hours, img, id }) {
  const url = `/course/${id}`;
  return (
    <Link to={url} className="course-link">
      <div className="card">
        <div className="course-container">
          <img src={img} alt="course-picture" className="course-pic" />
        </div>
        <div className="info-container">
          <div className="card-title">{title}</div>
          <div className="card-author">{author}</div>
          <div className="card-hours">{hours} hours</div>
        </div>
      </div>
    </Link>
  );
}

export default CourseCard;
