import { useState } from "react";

export function useCarousel(totalSlides, setTrackStyle) {
  const [, setCurrentIndex] = useState(0);

  function translateX(index) {
    setTrackStyle({ transform: `translateX(${index * -100}%)` });
  }

  function handleNext() {
    setCurrentIndex((prev) => {
      const next = (prev + 1) % totalSlides;
      translateX(next);
      return next;
    });
  }

  function handlePrev() {
    setCurrentIndex((prev) => {
      // (prev - 1 + totalSlides) % totalSlides wraps 0 → last slide cleanly
      const next = (prev - 1 + totalSlides) % totalSlides;
      translateX(next);
      return next;
    });
  }

  return { handleNext, handlePrev };
}
