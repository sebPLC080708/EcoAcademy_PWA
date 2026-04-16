import "./CarouselSlide.css";

export function CarouselSlide({ slideSource, placeholder }) {
  return (
    <div className="carrousel-slide">
      {slideSource ? (
        <img src={slideSource} alt={placeholder} className="slide" />
      ) : (
        <div className="slide-fallback">Cargando imagen...</div>
      )}
      <p>{placeholder}</p>
    </div>
  );
}
