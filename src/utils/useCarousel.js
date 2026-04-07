import { useState } from "react";

export function useCarousel(totalSlides, setTrackStyle) {
  const [currentIndex, setCurrentIndex] = useState(0);

  function translateX(index) {
    const offset = index * -100;
    setTrackStyle((prev) => ({ ...prev, transform: `translateX(${offset}%)` }));
  }

  function handleNext() {
    setCurrentIndex((prev) => {
      const newIndex = (prev + 1) % totalSlides;
      translateX(newIndex);
      return newIndex;
    });
  }

  function handlePrev() {
    setCurrentIndex(currentIndex - 1);
    if (currentIndex > totalSlides) {
      setCurrentIndex(0);
    }
    if (currentIndex < 0) {
      setCurrentIndex(totalSlides - 1);
    }
    translateX(currentIndex);
  }

  return { handleNext, handlePrev };
}
