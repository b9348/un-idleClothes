export type Season = '春装' | '夏装' | '秋装' | '冬装';
export type Category = '上装' | '下装' | '裙装' | '鞋子' | '配饰';

export interface ClothingItem {
  id: string;
  name: string;
  season: Season;
  category: Category;
  images: string[]; // Base64 or Blob Data URLs (至少1张)
  wearCount: number; // 穿搭频次
  createdAt: string;
  color?: string;
  brand?: string;
  notes?: string;
  price?: number;
}

export interface Outfit {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  itemIds: string[];
  weather?: string;
  notes?: string;
  createdAt: string;
  tag?: string; // e.g. "通勤", "约会", "休闲", "度假"
}

export type ViewMode = 
  | { type: 'category'; season: Season; category: Category }
  | { type: 'today-outfit' }
  | { type: 'high-frequency' }
  | { type: 'all-clothes' }
  | { type: 'idle-clothes' }; // 闲置清单 (0次穿搭)

export const SEASONS: Season[] = ['春装', '夏装', '秋装', '冬装'];
export const CATEGORIES: Category[] = ['上装', '下装', '裙装', '鞋子', '配饰'];

export const SEASON_ICONS: Record<Season, string> = {
  '春装': '🌸',
  '夏装': '☀️',
  '秋装': '🍁',
  '冬装': '❄️',
};

export const CATEGORY_ICONS: Record<Category, string> = {
  '上装': '👔',
  '下装': '👖',
  '裙装': '👗',
  '鞋子': '👟',
  '配饰': '👜',
};
