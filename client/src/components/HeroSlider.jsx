import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ImageOff } from 'lucide-react';
import SafeImage from './SafeImage.jsx';

const AUTOPLAY_MS = 3000;

export default function HeroSlider({ slides = [] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const rootRef = useRef(null);
  const touchStartX = useRef(null);
  const count = slides.length;

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, [count]);

  useEffect(() => {
    if (index >= count && count > 0) setIndex(0);
  }, [count, index]);

  const goTo = useCallback(
    (next) => {
      if (count < 1) return;
      setIndex(((next % count) + count) % count);
    },
    [count],
  );

  useEffect(() => {
    if (paused || !inView || count <= 1) return undefined;
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % count), AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [paused, inView, count]);

  if (!count) {
    return (
      <div className="flex h-full min-h-[360px] flex-col items-center justify-center rounded-[26px] border border-dashed border-green-900/20 bg-green-50 px-6 text-center">
        <ImageOff size={30} className="text-green-700" strokeWidth={1.5} aria-hidden="true" />
        <p className="mt-4 font-display text-2xl font-semibold text-green-950">Sliding posters coming soon</p>
        <p className="mt-2 max-w-sm text-sm leading-6 text-ink-soft">
          Campaign posters will appear here when the admin uploads them.
        </p>
      </div>
    );
  }

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goTo(index - 1);
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      goTo(index + 1);
    }
  };

  const handleTouchStart = (event) => {
    touchStartX.current = event.touches[0].clientX;
  };

  const handleTouchEnd = (event) => {
    if (touchStartX.current === null) return;
    const delta = event.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 45) return;
    goTo(delta < 0 ? index + 1 : index - 1);
  };

  return (
    <div
      ref={rootRef}
      className={`group relative isolate h-full w-full overflow-hidden rounded-[26px] bg-green-950 shadow-soft focus-visible:outline-offset-4 ${
        paused ? '[&_img]:[animation-play-state:paused]' : ''
      }`}
      role="region"
      aria-roledescription="carousel"
      aria-label="Sliding posters"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false);
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {slides.map((slide, slideIndex) => {
        const active = slideIndex === index;
        const zoomIn = slideIndex % 2 === 0;
        return (
          <div
            key={slide.id}
            className={`absolute inset-0 overflow-hidden transition-opacity duration-700 ease-in-out ${
              active ? 'opacity-100' : 'pointer-events-none opacity-0'
            }`}
            role="group"
            aria-roledescription="slide"
            aria-label={`${slideIndex + 1} of ${count}: ${slide.title}`}
            aria-hidden={!active}
          >
            <SafeImage
              src={slide.imageUrl}
              alt={slide.imageAlt || slide.title}
              eager={slideIndex === 0 || active}
              className="absolute inset-0 h-full w-full"
              imgClassName={`h-full w-full origin-center object-cover ${
                active
                  ? zoomIn
                    ? 'animate-hero-zoom-in'
                    : 'animate-hero-zoom-out'
                  : zoomIn
                    ? 'scale-[1.12]'
                    : 'scale-100'
              }`}
              fallbackLabel="Poster unavailable"
            />
            {slide.caption && <span className="sr-only">{slide.caption}</span>}
          </div>
        );
      })}

      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-green-950/70 via-green-950/15 to-transparent"
        aria-hidden="true"
      />

      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 p-4 sm:p-5">
        <div
          className="flex items-center gap-1.5 rounded-full bg-green-950/50 px-3 py-2.5 backdrop-blur-md"
          role="tablist"
          aria-label="Choose a poster"
        >
          {slides.map((slide, slideIndex) => (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={slideIndex === index}
              aria-label={`Go to poster ${slideIndex + 1}: ${slide.title}`}
              onClick={() => goTo(slideIndex)}
              className={`h-1.5 rounded-full transition-all duration-500 ${
                slideIndex === index ? 'w-7 bg-cream-50' : 'w-2.5 bg-cream-50/45 hover:bg-cream-50/75'
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden rounded-full bg-green-950/50 px-3 py-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-cream-50 backdrop-blur-md sm:inline-flex">
            {String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
          </span>
          <button
            type="button"
            onClick={() => goTo(index - 1)}
            aria-label="Previous poster"
            disabled={count <= 1}
            className="grid h-10 w-10 place-items-center rounded-full border border-cream-50/35 bg-green-950/45 text-cream-50 backdrop-blur-md transition hover:border-cream-50 hover:bg-cream-50 hover:text-green-950 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-cream-50/35 disabled:hover:bg-green-950/45 disabled:hover:text-cream-50 sm:h-11 sm:w-11"
          >
            <ArrowLeft size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => goTo(index + 1)}
            aria-label="Next poster"
            disabled={count <= 1}
            className="grid h-10 w-10 place-items-center rounded-full border border-cream-50/35 bg-green-950/45 text-cream-50 backdrop-blur-md transition hover:border-cream-50 hover:bg-cream-50 hover:text-green-950 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-cream-50/35 disabled:hover:bg-green-950/45 disabled:hover:text-cream-50 sm:h-11 sm:w-11"
          >
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
