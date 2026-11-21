import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { API_ORIGIN } from "../../services/api";

const resolveImage = (url) => (url && url.startsWith("/uploads") ? `${API_ORIGIN}${url}` : url);

// Full-width hero. `slides` are Gallery items from the "hero" album (already limited to 4).
// With 0 slides it shows a plain coffee-colored banner; with 1 it stays still; with 2+ it
// crossfades every 5 seconds, pauses on hover, and shows dots to jump between photos.
const HeroSlideshow = ({ slides, title, tagline, applyLabel, noticesLabel, fontClass }) => {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    setIndex(0);
  }, [slides.length]);

  useEffect(() => {
    if (slides.length < 2 || paused) return undefined;
    const timer = setInterval(() => setIndex((i) => (i + 1) % slides.length), 5000);
    return () => clearInterval(timer);
  }, [slides.length, paused]);

  return (
    <section
      className="relative w-full h-[55vh] min-h-[320px] max-h-[560px] overflow-hidden bg-primary dark:bg-primary-dark"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {slides.map((slide, i) => (
        <img
          key={slide._id}
          src={resolveImage(slide.imageUrl)}
          alt=""
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 motion-reduce:transition-none ${
            i === index ? "opacity-100" : "opacity-0"
          }`}
        />
      ))}

      {/* Solid dark tint so the text stays readable on any photo */}
      {slides.length > 0 && <div className="absolute inset-0 bg-black/40" />}

      <div className="relative z-10 h-full flex flex-col items-center justify-center text-center px-6 text-white">
        <h1 className={`text-h1 md:text-5xl mb-3 ${fontClass}`}>{title}</h1>
        {tagline && <p className={`text-body md:text-xl mb-8 max-w-2xl ${fontClass}`}>{tagline}</p>}

        <div className="flex flex-wrap justify-center gap-3">
          <Link
            to="/admission"
            className={`bg-accent text-text-light px-5 py-2 rounded font-medium hover:opacity-90 transition-opacity ${fontClass}`}
          >
            {applyLabel}
          </Link>
          <Link
            to="/notices"
            className={`border border-white text-white px-5 py-2 rounded hover:bg-white/10 transition-colors ${fontClass}`}
          >
            {noticesLabel}
          </Link>
        </div>
      </div>

      {slides.length > 1 && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex gap-2">
          {slides.map((slide, i) => (
            <button
              key={slide._id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Slide ${i + 1}`}
              className={`w-2.5 h-2.5 rounded-full transition-colors ${i === index ? "bg-white" : "bg-white/50"}`}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default HeroSlideshow;
