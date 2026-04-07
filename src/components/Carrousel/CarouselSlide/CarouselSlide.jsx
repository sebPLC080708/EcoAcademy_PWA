import "./CarouselSlide.css";

export function CarouselSlide({ slideSource, placeholder }) {
  return (
    <div className="carrousel-slide">
      <img src={slideSource} alt="slide" className="slide" />
      <p>{placeholder}</p>
    </div>
  );
}
