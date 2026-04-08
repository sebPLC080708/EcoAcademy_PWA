import "./VideoLesson.css";

export function VideoLesson({ url, title }) {
  return (
    <div className="lesson-video-wrapper">
      <iframe
        src={url}
        title={title}
        allowFullScreen
        className="lesson-video"
      />
    </div>
  );
}
