'use client';

import React from 'react';
import { ClothingItem } from '@/lib/types';
import { ImageCarousel } from '@/components/ImageCarousel';

interface ClothingThumbnailProps {
  item: ClothingItem;
  className?: string;
  imageClassName?: string;
  showWearCount?: boolean;
}

/**
 * Reusable clothing thumbnail component ensuring consistent, decoupled rendering
 * with centered background imagery and wear count indicator.
 */
export const ClothingThumbnail: React.FC<ClothingThumbnailProps> = ({
  item,
  className = 'w-20 h-20 rounded-xl',
  imageClassName = 'w-full h-full object-cover object-center',
  showWearCount = true,
}) => {
  return (
    <div
      className={`relative bg-rose-50/60 overflow-hidden border border-rose-100 flex items-center justify-center flex-shrink-0 ${className}`}
    >
      <ImageCarousel
        images={item.images}
        alt={item.name}
        variant="thumbnail"
        interval={3000}
        className="w-full h-full"
        imageClassName={imageClassName}
      />
      {showWearCount && (
        <div className="absolute bottom-1 left-1 bg-stone-900/80 text-amber-300 text-[10px] px-1.5 py-0.5 rounded backdrop-blur-xs font-bold leading-none z-10 flex items-center justify-center">
          {item.wearCount} 次
        </div>
      )}
    </div>
  );
};
