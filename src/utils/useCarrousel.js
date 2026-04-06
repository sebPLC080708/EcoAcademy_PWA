export function carrousel() {
  document.addEventListener("DOMContentLoaded", () => {
    let currentIndex = 0;
    const track = document.querySelector(".carrousel-track");
    const prevButton = document.querySelector(".carrousel-btn-prev");
    const nextButton = document.querySelector(".carrousel-btn-next");
    const slides = document.querySelectorAll(".carrousel-slide");
    const totalSlides = slides.length;

    function translateX(index) {
      const offset = index * -100;
      track.style.transform = `translateX(${offset}%)`;
    }

    function next() {
      currentIndex++;
      if (currentIndex >= totalSlides) {
        currentIndex = 0;
      }
      if (currentIndex < 0) {
        currentIndex = totalSlides;
      }
      translateX(currentIndex);
    }

    function prev() {
      currentIndex--;
      if (currentIndex > totalSlides) {
        currentIndex = 0;
      }
      if (currentIndex < 0) {
        currentIndex = totalSlides - 1;
      }
      translateX(currentIndex);
    }

    nextButton.addEventListener("click", next);
    prevButton.addEventListener("click", prev);
  });
}
