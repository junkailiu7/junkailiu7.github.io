import { useEffect, useRef, useState } from "react";
import "../css/PublicationSlideshow.css";

const MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function RotatingFigures({ slides, name }) {
  const container = useRef(null);
  const [index, setIndex] = useState(0);
  const [inView, setInView] = useState(() => typeof IntersectionObserver === "undefined");
  const [pageVisible, setPageVisible] = useState(() => typeof document === "undefined" || document.visibilityState !== "hidden");
  const [reducedMotion, setReducedMotion] = useState(() => globalThis.matchMedia?.(MOTION_QUERY).matches ?? false);
  const activeIndex = index % slides.length;
  const playing = !reducedMotion && inView && pageVisible;

  useEffect(() => {
    const query = globalThis.matchMedia?.(MOTION_QUERY);
    if (!query) return;
    const updateMotion = event => setReducedMotion(event.matches);
    query.addEventListener("change", updateMotion);
    return () => query.removeEventListener("change", updateMotion);
  }, []);

  useEffect(() => {
    const updateVisibility = () => setPageVisible(document.visibilityState !== "hidden");
    document.addEventListener("visibilitychange", updateVisibility);
    return () => document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(entries => {
      const entry = entries[0];
      setInView(Boolean(entry?.isIntersecting && entry.intersectionRatio >= 0.25));
    }, { threshold: [0, 0.25] });
    if (container.current) observer.observe(container.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    const interval = window.setInterval(() => setIndex(current => (current + 1) % slides.length), 4000);
    return () => window.clearInterval(interval);
  }, [playing, slides.length]);

  return <div className="publication-slideshow" ref={container} role="region" aria-roledescription="carousel"
    aria-label={`${name} figures`} aria-live="off" data-playing={playing ? "true" : "false"}>
    <div className="publication-slideshow-frame">
      {slides.map((slide, slideIndex) => <div className={`publication-slide${slideIndex === activeIndex ? " is-active" : ""}`}
        key={`${slide.src}-${slideIndex}`} role="group" aria-roledescription="slide"
        aria-label={`${slideIndex + 1} of ${slides.length}${slide.label ? `: ${slide.label}` : ""}`}
        aria-hidden={slideIndex !== activeIndex}>
        <img src={slide.src} alt={slide.alt || `${name} figure ${slideIndex + 1}`} loading="lazy" decoding="async" draggable={false} />
      </div>)}
    </div>
  </div>;
}

export default function PublicationSlideshow({ slides, image, name }) {
  const figures = Array.isArray(slides) ? slides.filter(slide => typeof slide?.src === "string" && slide.src.trim()) : [];
  if (figures.length > 1) return <RotatingFigures slides={figures} name={name} />;
  const figure = figures[0] || (image ? { src: image, alt: `${name} overview` } : null);
  if (!figure) return <div className="publication-image publication-image-empty" aria-hidden="true" />;
  return <div className="publication-slideshow-frame publication-slideshow-static">
    <img src={figure.src} alt={figure.alt || `${name} overview`} loading="lazy" decoding="async" draggable={false} />
  </div>;
}
