import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { ClothingItem, Outfit, Season, Category } from './types';
import { INITIAL_CLOTHES, INITIAL_OUTFITS, getTodayDateString } from './sampleData';

interface WardrobeDB extends DBSchema {
  clothes: {
    key: string;
    value: ClothingItem;
    indexes: {
      'by-season': Season;
      'by-category': Category;
      'by-wearCount': number;
    };
  };
  outfits: {
    key: string;
    value: Outfit;
    indexes: {
      'by-date': string;
    };
  };
  tags: {
    key: string;
    value: { id: string; name: string; createdAt: string };
  };
}

const DB_NAME = 'WardrobeStorageDB';
const DB_VERSION = 2;

let dbPromise: Promise<IDBPDatabase<WardrobeDB>> | null = null;

export function getDB() {
  if (typeof window === 'undefined') {
    return null;
  }
  if (!dbPromise) {
    dbPromise = openDB<WardrobeDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        // Create clothes store
        if (!db.objectStoreNames.contains('clothes')) {
          const clothesStore = db.createObjectStore('clothes', { keyPath: 'id' });
          clothesStore.createIndex('by-season', 'season');
          clothesStore.createIndex('by-category', 'category');
          clothesStore.createIndex('by-wearCount', 'wearCount');
        }

        // Create outfits store
        if (!db.objectStoreNames.contains('outfits')) {
          const outfitsStore = db.createObjectStore('outfits', { keyPath: 'id' });
          outfitsStore.createIndex('by-date', 'date');
        }

        // Create tags store
        if (!db.objectStoreNames.contains('tags')) {
          db.createObjectStore('tags', { keyPath: 'id' });
        }
      },
    });
  }
  return dbPromise;
}

const DEFAULT_TAGS = ['通勤', '约会', '休闲', '度假', '运动', '聚会'];

export async function initDatabase(): Promise<void> {
  const db = await getDB();
  if (!db) return;

  const count = await db.count('clothes');
  if (count === 0) {
    // Populate seed clothes
    const tx = db.transaction(['clothes', 'outfits'], 'readwrite');
    for (const item of INITIAL_CLOTHES) {
      await tx.objectStore('clothes').put(item);
    }
    for (const outfit of INITIAL_OUTFITS) {
      await tx.objectStore('outfits').put(outfit);
    }
    await tx.done;
  }

  // Seed default tags if empty
  const tagCount = await db.count('tags');
  if (tagCount === 0) {
    const tx = db.transaction('tags', 'readwrite');
    for (const tagName of DEFAULT_TAGS) {
      await tx.store.put({
        id: `tag-${tagName}`,
        name: tagName,
        createdAt: new Date().toISOString(),
      });
    }
    await tx.done;
  }
}

export async function getAllClothes(): Promise<ClothingItem[]> {
  const db = await getDB();
  if (!db) return [];
  await initDatabase();
  const all = await db.getAll('clothes');

  // Migration: old items with single imageData → images array
  // Auto-repair any SVG images that had off-center y="200" coordinates
  let needsUpdate = false;
  const migratedList = all.map((item) => {
    // Step 1: migrate single imageData → images array
    const record = { ...item } as Record<string, unknown>;
    let images: string[];
    if (Array.isArray(item.images) && item.images.length > 0) {
      images = [...item.images];
    } else if (typeof (item as unknown as Record<string, unknown>).imageData === 'string') {
      images = [(item as unknown as Record<string, unknown>).imageData as string];
      needsUpdate = true;
    } else {
      images = [''];
    }

    // Step 2: repair off-center SVGs in each image
    let changed = false;
    const repaired = images.map((src) => {
      if (src.includes('cy%3D%22180%22') && src.includes('y%3D%22200%22')) {
        changed = true;
        return src.replace('y%3D%22200%22', 'y%3D%22180%22');
      }
      if (src.includes('cy="180"') && src.includes('y="200"')) {
        changed = true;
        return src.replace('y="200"', 'y="180"');
      }
      return src;
    });

    if (changed) {
      needsUpdate = true;
      db.put('clothes', { ...item, images: repaired });
      return { ...item, images: repaired };
    }

    if (images !== item.images) {
      // migration happened
      return { ...item, images };
    }

    return item;
  });

  return migratedList.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}


export async function getClothesByFilter(season?: Season, category?: Category): Promise<ClothingItem[]> {
  const all = await getAllClothes();
  return all.filter((item) => {
    if (season && item.season !== season) return false;
    if (category && item.category !== category) return false;
    return true;
  });
}

export async function getTopUsedClothes(limit = 10): Promise<ClothingItem[]> {
  const all = await getAllClothes();
  return all.sort((a, b) => b.wearCount - a.wearCount).slice(0, limit);
}

export async function addClothingItem(
  item: Omit<ClothingItem, 'id' | 'createdAt' | 'wearCount'> & { id?: string; wearCount?: number }
): Promise<ClothingItem> {
  const db = await getDB();
  if (!db) throw new Error('IndexedDB unavailable');

  const newItem: ClothingItem = {
    ...item,
    id: item.id || `item-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    wearCount: item.wearCount ?? 0,
    createdAt: new Date().toISOString(),
  };

  await db.put('clothes', newItem);
  return newItem;
}

export async function updateClothingItem(item: ClothingItem): Promise<void> {
  const db = await getDB();
  if (!db) return;
  await db.put('clothes', item);
}

export async function deleteClothingItem(id: string): Promise<void> {
  const db = await getDB();
  if (!db) return;
  await db.delete('clothes', id);
}

export async function getAllOutfits(): Promise<Outfit[]> {
  const db = await getDB();
  if (!db) return [];
  await initDatabase();
  const all = await db.getAll('outfits');
  return all.sort((a, b) => {
    if (b.date !== a.date) return b.date.localeCompare(a.date);
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}

export async function getOutfitsByDate(date: string = getTodayDateString()): Promise<Outfit[]> {
  const db = await getDB();
  if (!db) return [];
  await initDatabase();
  const all = await db.getAllFromIndex('outfits', 'by-date', date);
  return all.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function saveOutfit(
  outfitData: Omit<Outfit, 'id' | 'createdAt'>
): Promise<Outfit> {
  const db = await getDB();
  if (!db) throw new Error('IndexedDB unavailable');

  const newOutfit: Outfit = {
    ...outfitData,
    id: `outfit-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    createdAt: new Date().toISOString(),
  };

  const tx = db.transaction(['outfits', 'clothes'], 'readwrite');
  await tx.objectStore('outfits').put(newOutfit);

  // Increment wear counts for all itemIds in this outfit
  for (const itemId of newOutfit.itemIds) {
    const item = await tx.objectStore('clothes').get(itemId);
    if (item) {
      item.wearCount = (item.wearCount || 0) + 1;
      await tx.objectStore('clothes').put(item);
    }
  }

  await tx.done;
  return newOutfit;
}

export async function deleteOutfit(id: string): Promise<void> {
  const db = await getDB();
  if (!db) return;

  const outfit = await db.get('outfits', id);
  if (!outfit) return;

  const tx = db.transaction(['outfits', 'clothes'], 'readwrite');
  await tx.objectStore('outfits').delete(id);

  // Decrement wear counts for itemIds
  for (const itemId of outfit.itemIds) {
    const item = await tx.objectStore('clothes').get(itemId);
    if (item && item.wearCount > 0) {
      item.wearCount -= 1;
      await tx.objectStore('clothes').put(item);
    }
  }

  await tx.done;
}

export async function quickIncrementItemWear(itemId: string): Promise<number> {
  const db = await getDB();
  if (!db) return 0;

  const item = await db.get('clothes', itemId);
  if (!item) return 0;

  item.wearCount += 1;
  await db.put('clothes', item);
  return item.wearCount;
}

export async function quickDecrementItemWear(itemId: string): Promise<number> {
  const db = await getDB();
  if (!db) return 0;

  const item = await db.get('clothes', itemId);
  if (!item) return 0;

  if (item.wearCount > 0) {
    item.wearCount -= 1;
    await db.put('clothes', item);
  }
  return item.wearCount;
}

/* Tag Management Functions */
export async function getAllStyleTags(): Promise<string[]> {
  const db = await getDB();
  if (!db) return DEFAULT_TAGS;
  await initDatabase();

  const all = await db.getAll('tags');
  if (all.length === 0) {
    return DEFAULT_TAGS;
  }

  return all.map((t) => t.name);
}

export async function addStyleTag(name: string): Promise<string[]> {
  const trimmed = name.trim();
  if (!trimmed) return getAllStyleTags();

  const db = await getDB();
  if (!db) return DEFAULT_TAGS;

  const existing = await db.getAll('tags');
  if (!existing.some((t) => t.name === trimmed)) {
    await db.put('tags', {
      id: `tag-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      name: trimmed,
      createdAt: new Date().toISOString(),
    });
  }

  return getAllStyleTags();
}

export async function deleteStyleTag(name: string): Promise<string[]> {
  const db = await getDB();
  if (!db) return DEFAULT_TAGS;

  const all = await db.getAll('tags');
  const target = all.find((t) => t.name === name);
  if (target) {
    await db.delete('tags', target.id);
  }

  return getAllStyleTags();
}

export async function resetStyleTags(): Promise<string[]> {
  const db = await getDB();
  if (!db) return DEFAULT_TAGS;

  await db.clear('tags');
  const tx = db.transaction('tags', 'readwrite');
  for (const tagName of DEFAULT_TAGS) {
    await tx.store.put({
      id: `tag-${tagName}`,
      name: tagName,
      createdAt: new Date().toISOString(),
    });
  }
  await tx.done;

  return DEFAULT_TAGS;
}
