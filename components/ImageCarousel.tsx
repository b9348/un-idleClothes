'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface ImageCarouselProps {
  images: string[];
  alt: string;
  /** "thumbnail" for card/grid (no controls, no indicators, simpler) */
  variant?: 'thumbnail' | 'detail';
  className?: string;
  imageClassName?: string;
  /** Override auto-play interval in ms (default 3000) */
  interval?: number;
}

export const ImageCarousel: React.FC<ImageCarouselProps> = ({
  images,
  alt,
  variant = 'detail',
  className = '',
  imageClassName = '',
  interval = 3000,
}) => {
  const [current, setCurrent] = useState(0);
  const effectiveImages = images.length > 0 ? images : [''];
  const isSingle = effectiveImages.length <= 1;

  // Auto-play: advance every `interval` ms, loop
  useEffect(() => {
    if (isSingle) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % effectiveImages.length);
    }, interval);
    return () => clearInterval(timer);
  }, [isSingle, effectiveImages.length, interval]);

  const goTo = useCallback((index: number) => {
    setCurrent(index);
  }, []);

  const goPrev = useCallback(() => {
    setCurrent((prev) => (prev - 1 + effectiveImages.length) % effectiveImages.length);
  }, [effectiveImages.length]);

  const goNext = useCallback(() => {
    setCurrent((prev) => (prev + 1) % effectiveImages.length);
  }, [effectiveImages.length]);

  if (variant === 'thumbnail') {
    return (
      <div className={`relative w-full h-full overflow-hidden ${className}`}>
        {effectiveImages.map((src, i) => (
          <img
            key={i}
            src={src}
            alt={`${alt} ${i + 1}`}
            loading="lazy"
            className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-500 ${imageClassName} ${
              i === current ? 'opacity-100 z-10' : 'opacity-0 z-0'
            }`}
          />
        ))}
        {!isSingle && (
          <>
            {/* Dot indicators */}
            <div className="absolute bottom-1 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1">
              {effectiveImages.map((_, i) => (
                <span
                  key={i}
                  className={`block rounded-full transition-all ${
                    i === current
                      ? 'w-1.5 h-1.5 bg-white shadow-md'
                      : 'w-1 h-1 bg-white/50'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    );
  }

  // detail variant
  return (
    <div className={`relative w-full h-full overflow-hidden bg-rose-50/50 ${className}`}>
      {/* Images */}
      {effectiveImages.map((src, i) => (
        <img
          key={i}
          src={src}
          alt={`${alt} ${i + 1}`}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${imageClassName} ${
            i === current ? 'opacity-100 z-10' : 'opacity-0 z-0'
          }`}
        />
      ))}

      {/* Nav arrows (only when multiple images) */}
      {!isSingle && (
        <>
          <button
            type="button"
            onClick={goPrev}
            className="absolute left-2 top-1/2 -translate-y-1/2 z-20 w-7 h-7 rounded-full bg-white/80 hover:bg-white text-stone-700 flex items-center justify-center shadow-md transition-all cursor-pointer"
            aria-label="上一张"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={goNext}
            className="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-7 h-7 rounded-full bg-white/80 hover:bg-white text-stone-700 flex items-center justify-center shadow-md transition-all cursor-pointer"
            aria-label="下一张"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          {/* Dot indicators */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5">
            {effectiveImages.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                className={`block rounded-full transition-all cursor-pointer ${
                  i === current
                    ? 'w-2 h-2 bg-rose-500 shadow-md'
                    : 'w-1.5 h-1.5 bg-white/70 hover:bg-white'
                }`}
                aria-label={`第 ${i + 1} 张图片`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};
