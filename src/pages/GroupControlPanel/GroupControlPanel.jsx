import "./GroupControlPanel.css";
import { useLoaderData, useNavigate } from "react-router";
import { useGroupForm } from "../../hooks/useGroupForm";
import { MemberCard } from "../../components/MemberCard/MemberCard";

export function GroupControlPanel() {
  const { group, members } = useLoaderData();
  const {
    showUserForm,
    setShowUserForm,
    newEmail,
    setNewEmail,
    handleAddUser,
    formError,
    isLoading,
    handleKickUser,
  } = useGroupForm(group.id);
  const navigate = useNavigate();

  return (
    <>
      <section className="gcp-hero">
        <div className="gcp-hero-text">
          <button className="gcp-back-btn" onClick={() => navigate("/admin")}>
            ← Volver al panel
          </button>
          <span className="gcp-label">Administración de grupo</span>
          <h1 className="gcp-group-name">{group.name}</h1>
        </div>
        <div className="gcp-stats">
          <div className="gcp-stat-card">
            <span className="gcp-stat-number">{members.length}</span>
            <span className="gcp-stat-label">Alumnos</span>
          </div>
        </div>
      </section>

      <section className="gcp-members-section">
        <div className="gcp-section-header">
          <h2 className="gcp-section-title">
            {members.length !== 0
              ? `${members.length} alumnos en el grupo`
              : "No hay alumnos en este grupo"}
          </h2>
          <div className="gcp-control-btn-container">
            <button
              className="gcp-add-btn"
              onClick={() => setShowUserForm(!showUserForm)}
            >
              {!showUserForm ? "+ Agregar alumno" : "Cancelar"}
            </button>
            <button
              className="gcp-add-btn"
              onClick={() =>
                navigate(`/admin/groups/${group.id}/assign-course`)
              }
            >
              + Asignar curso
            </button>
            <button
              className="gcp-add-btn"
              onClick={() => navigate(`/teacher/groups/${group.id}`)}
            >
              Ver progreso
            </button>
          </div>
        </div>

        {showUserForm && (
          <form
            className="gcp-form"
            onSubmit={(e) => handleAddUser(e, () => navigate(0))}
          >
            <input
              className="gcp-form-input"
              type="text"
              placeholder="Correo electronico del usuario"
              value={newEmail}
              name="email"
              onChange={(e) => setNewEmail(e.target.value)}
            />
            {formError && <p className="gcp-form-error">{formError}</p>}
            <button type="submit" disabled={isLoading} className="gcp-add-btn">
              {isLoading ? "Agregando..." : "Agregar alumno"}
            </button>
          </form>
        )}

        {members.length !== 0 && (
          <div className="gcp-members-grid">
            {members.map((member) => (
              <MemberCard
                member={member}
                key={member.id}
                onClick={() =>
                  handleKickUser(() => navigate(0), group.id, member.id)
                }
              />
            ))}
          </div>
        )}

        {members.length === 0 && (
          <div className="gcp-empty">
            <p>Agrega alumnos para comenzar.</p>
          </div>
        )}
      </section>
    </>
  );
}
