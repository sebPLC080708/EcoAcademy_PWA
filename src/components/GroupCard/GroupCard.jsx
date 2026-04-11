import "./GroupCard.css";

export function GroupCard({ group, onManage }) {
  return (
    <div className="group-card">
      <div className="group-card-header">
        <span className="group-category-badge">Grupo</span>
      </div>
      <h3 className="group-card-name">{group.name}</h3>
      <p className="group-card-members">
        {group.total_members ?? 0} alumnos inscritos
      </p>
      <button className="group-manage-btn" onClick={onManage}>
        Administrar
      </button>
    </div>
  );
}
