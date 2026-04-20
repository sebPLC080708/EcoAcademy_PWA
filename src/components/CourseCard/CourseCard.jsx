import "./CourseCard.css";
import { Link } from "react-router";
import { capitalizeFirstLetter } from "../../utils/capitalizeFirstLetter";

function CourseCard({ course, url }) {
  return (
    <Link to={url} className="course-link">
      <div className="card">
        <div className="course-container">
          <img
            src={course.imageUrl}
            alt="course-picture"
            className="course-pic"
          />
        </div>
        <div className="info-container">
          <div className="card-title">{course.title}</div>
          <div className="card-author">{course.author}</div>
          <div className="bottom-info">
            <div className="card-hours">{course.hours} horas</div>
            <div className="card-category">
              {capitalizeFirstLetter(course.category)}
            </div>
            <div className="card-level">{course.level}</div>
          </div>

          {course.progress !== undefined && (
            <div className="progress-wrapper">
              <div className="progress-bar-container">
                <div
                  className="progress-bar-fill"
                  style={{ width: `${course.progress}%` }}
                />
              </div>
              <span className="progress-label">{course.progress}%</span>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}

export default CourseCard;
