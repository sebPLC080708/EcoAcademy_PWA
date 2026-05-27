import "./ChallengeList.css";
import { ChallengeCard } from "../ChallengeCard/ChallengeCard";

/**
 * ChallengeList — lista responsiva de ChallengeCard.
 * Si no hay retos activos, muestra un mensaje vacío.
 */
export function ChallengeList({ challenges, emptyMessage }) {
  if (!challenges || challenges.length === 0) {
    return (
      <p className="cl-empty">
        {emptyMessage ?? "No hay retos activos por ahora."}
      </p>
    );
  }

  return (
    <div className="cl-grid">
      {challenges.map((ch) => (
        <ChallengeCard key={ch.id} challenge={ch} />
      ))}
    </div>
  );
}
