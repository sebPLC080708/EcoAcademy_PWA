import { useState } from "react";
import "./ListEditor.css";

/**
 * Editor for a list of strings (objectives, requirements, etc).
 *
 * label       — section title shown above the list
 * placeholder — input placeholder
 * items       — current array of strings
 * onAdd(value)        — append a new item
 * onRemove(index)     — remove item at index
 */
export function ListEditor({ label, placeholder, items, onAdd, onRemove }) {
  const [draft, setDraft] = useState("");

  function handleAdd() {
    if (!draft.trim()) return;
    onAdd(draft);
    setDraft("");
  }

  function handleKey(e) {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAdd();
    }
  }

  return (
    <div className="le-wrapper">
      <label className="le-label">{label}</label>

      {items.length > 0 && (
        <ul className="le-items">
          {items.map((item, i) => (
            <li className="le-item" key={`${item}-${i}`}>
              <span className="le-item-text">{item}</span>
              <button
                type="button"
                className="le-item-remove"
                onClick={() => onRemove(i)}
                title="Quitar"
                aria-label={`Quitar "${item}"`}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="le-input-row">
        <input
          type="text"
          className="le-input"
          placeholder={placeholder}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKey}
        />
        <button
          type="button"
          className="le-add-btn"
          onClick={handleAdd}
          disabled={!draft.trim()}
        >
          +
        </button>
      </div>
    </div>
  );
}
