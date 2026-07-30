import { ClothingItem, Outfit } from './types';
import { createClothingSvgPlaceholder } from './imageUtils';

function createSvgDataUrl(bg: string, fg: string, emoji: string, title: string): string {
  return createClothingSvgPlaceholder(bg, fg, emoji, title);
}


export const INITIAL_CLOTHES: ClothingItem[] = [
  {
    id: 'seed-1',
    name: '法式香风短款外套',
    season: '春装',
    category: '上装',
    images: [createSvgDataUrl('#FFF0F3', '#FFCCD5', '🧥', '法式香风短款外套')],
    wearCount: 8,
    color: '珍珠白',
    brand: 'Sandro',
    notes: '经典百搭，气质温柔',
    createdAt: new Date('2026-03-01').toISOString(),
  },
];

export function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const INITIAL_OUTFITS: Outfit[] = [
  {
    id: 'outfit-seed-1',
    date: getTodayDateString(),
    title: '春日通勤优雅风',
    itemIds: ['seed-1'],
    weather: '晴 21℃',
    notes: '法式香风外套，干练又不失柔美',
    createdAt: new Date().toISOString(),
    tag: '通勤'
  },
];
