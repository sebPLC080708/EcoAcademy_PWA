import "./AdminPanel.css";
import { useLoaderData, useNavigate } from "react-router";
import { GroupCard } from "../../components/GroupCard/GroupCard";
import { useAdminForm } from "../../hooks/useAdminForm";

export function AdminPanel() {
  const data = useLoaderData();
  const navigate = useNavigate();

  const myOrg = data?.myOrg;
  const groups = data?.groups || [];

  const { showForm, groupName, handleCreateGroup, setShowForm, setGroupName } =
    useAdminForm(myOrg?.id);

  if (!data) {
    return (
      <div className="admin-empty">
        <p>No hay una organización vinculada a tu cuenta.</p>
      </div>
    );
  }

  return (
    <>
      <section className="admin-hero">
        <div className="admin-hero-text">
          <span className="admin-label">Panel de administración</span>
          <h1 className="admin-org-name">{myOrg.name}</h1>
          <div className="admin-code-row">
            <span className="admin-code-label">Código de acceso:</span>
            <span className="admin-code">{myOrg.code}</span>
          </div>
        </div>
        <div className="admin-stats">
          <div className="stat-card">
            <span className="stat-number">{groups.length}</span>
            <span className="stat-label">Grupos</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">
              {groups.reduce((acc, g) => acc + (g.total_members ?? 0), 0)}
            </span>
            <span className="stat-label">Alumnos</span>
          </div>
        </div>
      </section>

      <section className="admin-groups-section">
        <div className="admin-groups-header">
          <h2 className="admin-groups-title">Grupos</h2>
          <button
            className="admin-create-btn"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? "Cancelar" : "+ Nuevo grupo"}
          </button>
        </div>

        {showForm && (
          <form className="admin-group-form" onSubmit={handleCreateGroup}>
            <input
              className="admin-group-input"
              type="text"
              placeholder="Nombre del grupo (ej: 6°A Ciencias Ambientales)"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
            />
            <button className="admin-form-submit" type="submit">
              Crear grupo
            </button>
          </form>
        )}

        <div className="admin-groups-grid">
          {groups.map((group) => (
            <GroupCard
              key={group.id}
              group={group}
              onManage={() => navigate(`/admin/groups/${group.id}`)}
            />
          ))}
        </div>
      </section>
    </>
  );
}
