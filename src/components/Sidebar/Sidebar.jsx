import "./Sidebar.css";
import { SidebarLesson } from "./SidebarLesson/SidebarLesson";

export function Sidebar({ onSelectLesson, lessons, activeLesson, completedSet }) {
  return (
    <div className="sidebar">
      <div className="sidebar-header">Lecciones</div>
      <div className="sidebar-list">
        {lessons.map((lesson, index) => (
          <SidebarLesson
            key={lesson.id ?? index}
            lesson={lesson}
            onSelect={onSelectLesson}
            isActive={lesson.id === activeLesson?.id}
            isCompleted={completedSet?.has(lesson.id) ?? false}
          />
        ))}
      </div>
    </div>
  );
}
