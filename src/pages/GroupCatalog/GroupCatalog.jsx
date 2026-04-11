import "./GroupCatalog.css";
import { useLoaderData, useNavigate } from "react-router";
import { assignCourseToGroup } from "../../api/groups";

export function GroupCatalog() {
  const { groupId, allCourses, groupCourses } = useLoaderData();
  const navigate = useNavigate();
  const assignedIds = new Set(groupCourses.map((c) => c.id));

  async function handleAssign(courseId) {
    await assignCourseToGroup(groupId, courseId);
    navigate(0); // recarga para reflejar el cambio
  }

  return (
    <section className="group-catalog-layout">
      <div className="group-catalog-header">
        <button className="group-catalog-back" onClick={() => navigate(-1)}>
          ← Volver al grupo
        </button>
        <h1 className="group-catalog-title">Asignar curso al grupo</h1>
      </div>
      <div className="group-catalog-grid">
        {allCourses.map((course) => {
          const assigned = assignedIds.has(course.id);
          return (
            <div key={course.id} className="group-catalog-card">
              <img
                src={course.image_url}
                alt={course.title}
                className="group-catalog-img"
              />
              <div className="group-catalog-info">
                <h3 className="group-catalog-course-title">{course.title}</h3>
                <p className="group-catalog-author">{course.author}</p>
              </div>
              <button
                className={`group-catalog-btn ${assigned ? "assigned" : ""}`}
                onClick={() => !assigned && handleAssign(course.id)}
                disabled={assigned}
              >
                {assigned ? "✓ Ya asignado" : "Asignar curso"}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
