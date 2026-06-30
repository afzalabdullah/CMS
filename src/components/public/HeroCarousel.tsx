'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';

export interface HeroSlide {
  id?: string;
  mediaType: 'image' | 'video';
  src: string;
  title: string;
  subtitle?: string;
  description?: string;
  buttonText?: string;
  buttonLink?: string;
  overlay?: 'light' | 'medium' | 'dark';
}

interface HeroCarouselProps {
  slides: HeroSlide[];
}

function isVideo(src: string, mediaType: HeroSlide['mediaType']) {
  return mediaType === 'video' || /\.(mp4|webm|ogg)$/i.test(src);
}

export default function HeroCarousel({ slides }: HeroCarouselProps) {
  const safeSlides = useMemo(() => slides.filter((slide) => slide.src || slide.title), [slides]);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing || safeSlides.length <= 1) return;

    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % safeSlides.length);
    }, 6500);

    return () => window.clearInterval(timer);
  }, [playing, safeSlides.length]);

  if (safeSlides.length === 0) return null;

  const current = safeSlides[active] || safeSlides[0];
  const overlayOpacity = current.overlay === 'light' ? '0.42' : current.overlay === 'dark' ? '0.74' : '0.58';

  const goTo = (index: number) => {
    setActive((index + safeSlides.length) % safeSlides.length);
  };

  return (
    <section className="relative min-h-[calc(100vh-4rem)] overflow-hidden bg-[var(--pub-bg)]">
      <div className="absolute inset-0">
        {safeSlides.map((slide, index) => {
          const activeSlide = index === active;
          return (
            <div
              key={slide.id || `${slide.src}-${index}`}
              className={`absolute inset-0 transition-opacity duration-700 ${activeSlide ? 'opacity-100' : 'opacity-0'}`}
              aria-hidden={!activeSlide}
            >
              {slide.src ? (
                isVideo(slide.src, slide.mediaType) ? (
                  <video
                    className="h-full w-full object-cover"
                    src={slide.src}
                    autoPlay={activeSlide}
                    muted
                    loop
                    playsInline
                    preload="metadata"
                  />
                ) : (
                  <img src={slide.src} alt={slide.title || 'Homepage hero'} className="h-full w-full object-cover" />
                )
              ) : (
                <div className="h-full w-full bg-[linear-gradient(135deg,var(--pub-primary),var(--pub-secondary))]" />
              )}
            </div>
          );
        })}
      </div>

      <div className="absolute inset-0" style={{ background: `linear-gradient(90deg, rgba(2,6,23,${overlayOpacity}) 0%, rgba(2,6,23,0.42) 48%, rgba(2,6,23,0.24) 100%)` }} />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.12),transparent_32%)]" />

      <div className="relative z-10 mx-auto flex min-h-[calc(100vh-4rem)] max-w-7xl items-center px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-3xl space-y-6 text-white">
          {current.subtitle && (
            <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-black uppercase tracking-[0.18em] backdrop-blur">
              {current.subtitle}
            </span>
          )}
          <h1 className="text-4xl font-black leading-tight tracking-tight sm:text-6xl lg:text-7xl">
            {current.title}
          </h1>
          {current.description && (
            <p className="max-w-2xl text-base font-medium leading-8 text-white/78 sm:text-lg">
              {current.description}
            </p>
          )}
          {current.buttonText && current.buttonLink && (
            <div className="pt-2">
              <Link
                href={current.buttonLink}
                className="inline-flex min-h-12 items-center justify-center rounded-lg bg-[var(--pub-primary)] px-6 py-3 text-sm font-black text-white shadow-lg transition hover:opacity-90"
              >
                {current.buttonText}
              </Link>
            </div>
          )}
        </div>
      </div>

      {safeSlides.length > 1 && (
        <div className="absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 items-center gap-3 rounded-full border border-white/15 bg-black/30 px-3 py-2 text-white shadow-2xl backdrop-blur">
          <button onClick={() => goTo(active - 1)} className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/10" type="button" aria-label="Previous hero slide">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-2">
            {safeSlides.map((slide, index) => (
              <button
                key={slide.id || index}
                onClick={() => goTo(index)}
                className={`h-2.5 rounded-full transition-all ${index === active ? 'w-8 bg-white' : 'w-2.5 bg-white/45 hover:bg-white/70'}`}
                type="button"
                aria-label={`Go to hero slide ${index + 1}`}
              />
            ))}
          </div>
          <button onClick={() => setPlaying((value) => !value)} className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/10" type="button" aria-label={playing ? 'Pause carousel' : 'Play carousel'}>
            {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
          <button onClick={() => goTo(active + 1)} className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/10" type="button" aria-label="Next hero slide">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </section>
  );
}
