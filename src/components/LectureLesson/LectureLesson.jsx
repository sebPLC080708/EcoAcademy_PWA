import "./LectureLesson.css";

function renderBlock(block, index) {
  switch (block.type) {
    case "heading":
      return (
        <h3 key={index} className="lecture-heading">
          {block.text}
        </h3>
      );
    case "list":
      return (
        <ul key={index} className="lecture-list">
          {block.items.map((item, i) => (
            <li key={i} className="lecture-list-item">
              {item}
            </li>
          ))}
        </ul>
      );
    case "callout":
      return (
        <div key={index} className="lecture-callout">
          <span className="lecture-callout-icon">💡</span>
          <p className="lecture-callout-text">{block.text}</p>
        </div>
      );
    default: // "paragraph"
      return (
        <p key={index} className="lecture-paragraph">
          {block.text}
        </p>
      );
  }
}

export function LectureLesson({ rawContent }) {
  // Backwards compat: if rawContent is a plain string, render as a single paragraph
  if (typeof rawContent === "string") {
    return (
      <div className="lecture-content">
        <p className="lecture-paragraph">{rawContent}</p>
      </div>
    );
  }

  // Array of content blocks
  return (
    <div className="lecture-content">
      {rawContent.map((block, i) => renderBlock(block, i))}
    </div>
  );
}
