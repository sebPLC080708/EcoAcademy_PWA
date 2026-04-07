import { CarouselSlide } from "./CarouselSlide/CarouselSlide";
import { useState } from "react";
import "./Carousel.css";
import { useCarousel } from "../../hooks/useCarousel.js";

export function Carousel({ slidesArray }) {
  //slidesArray --> [{placeholder: 'X', source: 'Y'} ...]
  const [trackStyle, setTrackStyle] = useState({ transform: "" });
  const totalSlides = slidesArray.length;
  const { handleNext, handlePrev } = useCarousel(totalSlides, setTrackStyle);

  return (
    <div className="carrousel-container">
      <button className="carrousel-btn-prev" onClick={handlePrev}>
        ◀
      </button>
      <div className="carrousel-window">
        <div className="carrousel-track" style={trackStyle}>
          {slidesArray.map((slide, index) => (
            <CarouselSlide
              key={index}
              slideSource={slide.source}
              placeholder={slide.placeholder}
            />
          ))}
        </div>
      </div>
      <button className="carrousel-btn-next" onClick={handleNext}>
        ▶
      </button>
    </div>
  );
}
