import "./MemberCard.css";

export function MemberCard({ member, onClick }) {
  const initials = member.name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  return (
    <div className="member-card">
      <div className="member-avatar">
        {member.profile_img ? (
          <img
            src={member.profile_img}
            alt={member.name}
            className="member-avatar-img"
          />
        ) : (
          <span className="member-avatar-initials">{initials}</span>
        )}
      </div>
      <div className="member-info">
        <p className="member-name">{member.name}</p>
        <p className="member-username">@{member.username}</p>
        <p className="member-email">{member.email}</p>
      </div>
      <div className="btn-container">
        <button className="member-kick-btn" onClick={() => onClick()}>
          Expulsar usuario
        </button>
      </div>
    </div>
  );
}
