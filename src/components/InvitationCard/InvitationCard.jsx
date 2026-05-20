import "./InvitationCard.css";

export function InvitationCard({ id, groupName, sender, dateSent, onAccept, onReject }) {
  const formattedDate = dateSent
    ? new Date(dateSent).toLocaleDateString("es-MX", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : null;

  const initial = groupName?.charAt(0).toUpperCase() ?? "G";

  return (
    <div className="ic-card">
      <div className="ic-initial" aria-hidden="true">
        {initial}
      </div>

      <div className="ic-info">
        <p className="ic-group-name">{groupName}</p>
        <p className="ic-meta">
          Enviada por <strong>{sender}</strong>
          {formattedDate && (
            <span className="ic-date"> &middot; {formattedDate}</span>
          )}
        </p>
      </div>

      <div className="ic-actions">
        <button
          className="ic-btn ic-btn--reject"
          onClick={() => onReject(id)}
        >
          Rechazar
        </button>
        <button
          className="ic-btn ic-btn--accept"
          onClick={() => onAccept(id)}
        >
          Aceptar
        </button>
      </div>
    </div>
  );
}
