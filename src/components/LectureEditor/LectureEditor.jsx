import "./LectureEditor.css";
import { useLectureEditor } from "../../hooks/useLectureEditor";

const CHIP_LABELS = {
  paragraph: "Párrafo",
  heading: "Título",
  list: "Lista",
  callout: "Dato curioso",
};

const PLACEHOLDERS = {
  heading: "Escribe el título de la sección...",
  callout: "Escribe el dato curioso o información destacada...",
  paragraph: "Escribe el párrafo...",
};

export function LectureEditor({ blocks, onChange }) {
  const {
    handleAddBlock,
    handleDeleteBlock,
    handleBlockTextChange,
    handleListItemChange,
    handleAddListItem,
    handleDeleteListItem,
  } = useLectureEditor(blocks, onChange);

  return (
    <div className="lectureEditor">
      <div className="lectureEditor-blocks">
        {blocks.length === 0 && (
          <p className="lectureEditor-empty">
            Usa los botones de abajo para agregar bloques de contenido.
          </p>
        )}

        {blocks.map((block, index) => (
          <div
            key={index}
            className={`lectureEditor-block lectureEditor-block--${block.type}`}
          >
            <div className="lectureEditor-block-header">
              <span className="lectureEditor-block-chip">
                {CHIP_LABELS[block.type] ?? block.type}
              </span>
              <button
                type="button"
                className="lectureEditor-block-delete"
                onClick={() => handleDeleteBlock(index)}
                title="Eliminar bloque"
              >
                ✕
              </button>
            </div>

            {block.type === "list" ? (
              <div className="lectureEditor-list-items">
                {block.items.map((item, itemIndex) => (
                  <div key={itemIndex} className="lectureEditor-list-item">
                    <input
                      type="text"
                      className="lectureEditor-list-input"
                      value={item}
                      onChange={(e) =>
                        handleListItemChange(index, itemIndex, e.target.value)
                      }
                      placeholder={`Ítem ${itemIndex + 1}`}
                    />
                    <button
                      type="button"
                      className="lectureEditor-list-delete"
                      onClick={() => handleDeleteListItem(index, itemIndex)}
                      disabled={block.items.length === 1}
                      title="Eliminar ítem"
                    >
                      ✕
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  className="lectureEditor-list-add-btn"
                  onClick={() => handleAddListItem(index)}
                >
                  + Agregar ítem
                </button>
              </div>
            ) : (
              <textarea
                className="lectureEditor-textarea"
                value={block.text}
                onChange={(e) => handleBlockTextChange(index, e.target.value)}
                placeholder={PLACEHOLDERS[block.type] ?? "Escribe aquí..."}
                rows={block.type === "heading" ? 1 : 3}
              />
            )}
          </div>
        ))}
      </div>

      <div className="lectureEditor-toolbar">
        <button
          type="button"
          className="lectureEditor-tool-btn"
          onClick={() => handleAddBlock("paragraph")}
        >
          + Párrafo
        </button>
        <button
          type="button"
          className="lectureEditor-tool-btn"
          onClick={() => handleAddBlock("heading")}
        >
          + Título
        </button>
        <button
          type="button"
          className="lectureEditor-tool-btn"
          onClick={() => handleAddBlock("list")}
        >
          + Lista
        </button>
        <button
          type="button"
          className="lectureEditor-tool-btn lectureEditor-tool-btn--callout"
          onClick={() => handleAddBlock("callout")}
        >
          + Dato curioso
        </button>
      </div>
    </div>
  );
}
