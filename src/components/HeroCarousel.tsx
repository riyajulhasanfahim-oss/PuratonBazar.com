import { useEffect, useRef, useState, type TouchEvent } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { HERO_SLIDES } from '../data/seedData';
import type { CategoryId } from '../types/marketplace';

interface HeroCarouselProps {
  onSelectCategory: (category: CategoryId) => void;
}

export function HeroCarousel({ onSelectCategory }: HeroCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  const handleTouchStart = (e: TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
    setIsPaused(true);
  };

  const handleTouchEnd = (e: TouchEvent) => {
    const startX = touchStartX.current;
    const endX = e.changedTouches[0]?.clientX ?? null;
    if (startX !== null && endX !== null) {
      const delta = endX - startX;
      if (Math.abs(delta) > 40) {
        if (delta < 0) {
          setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
        } else {
          setActiveIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
        }
      }
    }
    touchStartX.current = null;
    setIsPaused(false);
  };

  const activeSlide = HERO_SLIDES[activeIndex];

  return (
    <section
      aria-label="পুরাতন বাজার প্রধান ব্যানার"
      className="relative rounded-xl sm:rounded-2xl overflow-hidden border border-emerald-100 shadow-xs bg-gradient-to-r from-[#dff5e6] via-[#f4fbff] to-[#dff5e6] group"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Pre-rendered stacked layers for instant zero-flash GPU opacity crossfade */}
      <button
        type="button"
        onClick={() => onSelectCategory(activeSlide.ctaCategory)}
        className="relative block w-full aspect-[8/3] md:aspect-auto md:h-[275px] overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0b8000]"
        aria-label={activeSlide.alt}
      >
        {HERO_SLIDES.map((slide, idx) => {
          const isActive = idx === activeIndex;
          return (
            <img
              key={slide.id}
              src={slide.image}
              alt={slide.alt}
              width={1200}
              height={450}
              decoding="async"
              fetchPriority={idx === 0 ? 'high' : 'low'}
              loading="eager"
              referrerPolicy="no-referrer"
              aria-hidden={!isActive}
              className={`absolute inset-0 w-full h-full object-cover md:object-contain object-center select-none transition-opacity duration-500 ease-out will-change-[opacity] ${
                isActive ? 'opacity-100 z-[1]' : 'opacity-0 z-0 pointer-events-none'
              }`}
            />
          );
        })}
      </button>

      {/* Subtle desktop arrows */}
      <button
        type="button"
        onClick={() =>
          setActiveIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
        }
        aria-label="আগের ব্যানার"
        className="hidden sm:flex absolute left-2 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-gray-800 items-center justify-center shadow-sm opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button
        type="button"
        onClick={() => setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length)}
        aria-label="পরের ব্যানার"
        className="hidden sm:flex absolute right-2 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-gray-800 items-center justify-center shadow-sm opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Compact bottom-center pagination dots */}
      <div
        className="absolute bottom-1.5 sm:bottom-2.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 bg-black/35 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full"
        role="tablist"
        aria-label="ব্যানার স্লাইড নির্বাচন"
      >
        {HERO_SLIDES.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={idx === activeIndex}
            aria-label={`ব্যানার ${idx + 1}`}
            onClick={() => setActiveIndex(idx)}
            className={`h-1.5 sm:h-2 rounded-full transition-all duration-300 cursor-pointer ${
              idx === activeIndex
                ? 'w-4 sm:w-5 bg-[#ffe928]'
                : 'w-1.5 sm:w-2 bg-white/75 hover:bg-white'
            }`}
          />
        ))}
      </div>
    </section>
  );
}
