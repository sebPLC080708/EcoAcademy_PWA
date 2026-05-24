import "./MemberCardV2.css";

export function MemberCardV2({ member, onClick }) {
  const initials = member.name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  return (
    <div className="member-card-v2" onClick={() => onClick(member.id)}>
      <div className="member-v2-avatar">
        {member.profileImg ? (
          <img
            src={member.profileImg}
            alt={member.name}
            className="member-v2-avatar-img"
          />
        ) : (
          <span className="member-v2-avatar-initials">{initials}</span>
        )}
      </div>
      <div className="member-v2-info">
        <p className="member-v2-name">{member.name}</p>
        <p className="member-v2-username">@{member.username}</p>
      </div>
      <span className="member-v2-chevron" aria-hidden="true">›</span>
    </div>
  );
}
