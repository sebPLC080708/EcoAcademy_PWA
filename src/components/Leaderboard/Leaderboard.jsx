import "./Leaderboard.css";

function MedalIcon({ rank }) {
  if (rank > 3) return null;
  const colors = { 1: "#facc15", 2: "#cbd5e1", 3: "#d97706" };
  return (
    <svg
      className="lb-medal"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill={colors[rank]}
      aria-hidden="true"
    >
      <circle cx="12" cy="15" r="6" stroke={colors[rank]} strokeWidth="1" />
      <path d="M8 9 L5 3 L9 3 Z" stroke={colors[rank]} strokeWidth="1" />
      <path d="M16 9 L19 3 L15 3 Z" stroke={colors[rank]} strokeWidth="1" />
    </svg>
  );
}

/**
 * Leaderboard — top 10 del grupo del usuario.
 * Highlight de la fila del usuario actual.
 */
export function Leaderboard({ entries }) {
  if (!entries || entries.length === 0) {
    return (
      <p className="lb-empty">
        Únete a un grupo para ver el ranking de tus compañeros.
      </p>
    );
  }

  return (
    <ol className="lb-list">
      {entries.map((entry, i) => {
        const rank = i + 1;
        const initials = entry.name
          .split(" ")
          .slice(0, 2)
          .map((n) => n[0])
          .join("")
          .toUpperCase();

        return (
          <li
            key={entry.id}
            className={`lb-row ${entry.isMe ? "lb-row--me" : ""}`}
          >
            <span className="lb-rank">
              <MedalIcon rank={rank} />
              <span>#{rank}</span>
            </span>

            <div className="lb-avatar">
              {entry.profileImg ? (
                <img src={entry.profileImg} alt={entry.name} />
              ) : (
                <span className="lb-avatar-initials">{initials}</span>
              )}
            </div>

            <div className="lb-user">
              <p className="lb-name">{entry.name}</p>
              {entry.username && (
                <p className="lb-username">@{entry.username}</p>
              )}
            </div>

            <span className="lb-points">
              {entry.totalPoints.toLocaleString("es-MX")}
              <span className="lb-points-label"> pts</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
