'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { Header } from '@/components/Header';
import { Sidebar } from '@/components/Sidebar';
import { ClothesGrid } from '@/components/ClothesGrid';
import { TodayOutfitView } from '@/components/TodayOutfitView';
import { HighFrequencyView } from '@/components/HighFrequencyView';
import { AddClothingModal } from '@/components/AddClothingModal';
import { ClothingDetailModal } from '@/components/ClothingDetailModal';
import { 
  ClothingItem, 
  Outfit, 
  ViewMode, 
  Season, 
  Category, 
  SEASONS, 
  CATEGORIES 
} from '@/lib/types';
import { 
  initDatabase, 
  getAllClothes, 
  getAllOutfits, 
  addClothingItem, 
  updateClothingItem, 
  saveOutfit, 
  deleteOutfit, 
  deleteClothingItem, 
  quickIncrementItemWear, 
  quickDecrementItemWear 
} from '@/lib/db';
import { Sparkles, Heart } from 'lucide-react';

export default function Home() {
  const [clothes, setClothes] = useState<ClothingItem[]>([]);
  const [outfits, setOutfits] = useState<Outfit[]>([]);
  const [draftItemIds, setDraftItemIds] = useState<string[]>([]);
  const [currentView, setCurrentView] = useState<ViewMode>({
    type: 'category',
    season: '春装',
    category: '上装',
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedDetailItem, setSelectedDetailItem] = useState<ClothingItem | null>(null);
  const [editItem, setEditItem] = useState<ClothingItem | null>(null);

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string>('');

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? '' : prev));
    }, 3000);
  }, []);

  // Load Data from IndexedDB
  const refreshData = useCallback(async () => {
    try {
      await initDatabase();
      const loadedClothes = await getAllClothes();
      const loadedOutfits = await getAllOutfits();
      setClothes(loadedClothes);
      setOutfits(loadedOutfits);
    } catch (err) {
      console.error('IndexedDB Load Error:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      try {
        await initDatabase();
        const loadedClothes = await getAllClothes();
        const loadedOutfits = await getAllOutfits();
        if (isMounted) {
          setClothes(loadedClothes);
          setOutfits(loadedOutfits);
        }
      } catch (err) {
        console.error('IndexedDB Load Error:', err);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }
    loadData();
    return () => {
      isMounted = false;
    };
  }, []);

  // All Items Map for fast lookup
  const allItemsMap = useMemo(() => {
    const map = new Map<string, ClothingItem>();
    clothes.forEach((item) => map.set(item.id, item));
    return map;
  }, [clothes]);

  // Counts by Season & Category
  const itemCountsBySeasonAndCategory = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const season of SEASONS) {
      for (const cat of CATEGORIES) {
        counts[`${season}_${cat}`] = 0;
      }
    }
    clothes.forEach((item) => {
      const key = `${item.season}_${item.category}`;
      counts[key] = (counts[key] || 0) + 1;
    });
    return counts;
  }, [clothes]);

  // Top 10 High-Frequency Items
  const top10HighFrequencyItems = useMemo(() => {
    return [...clothes].sort((a, b) => b.wearCount - a.wearCount).slice(0, 10);
  }, [clothes]);

  // Idle Items Count (wearCount === 0)
  const idleClothesCount = useMemo(() => {
    return clothes.filter((i) => i.wearCount === 0).length;
  }, [clothes]);

  // Draft items array
  const draftItems = useMemo(() => {
    return draftItemIds
      .map((id) => allItemsMap.get(id))
      .filter((item): item is ClothingItem => Boolean(item));
  }, [draftItemIds, allItemsMap]);

  // Handlers
  const handleAddToDraft = useCallback((item: ClothingItem) => {
    setDraftItemIds((prev) => {
      if (prev.includes(item.id)) return prev;
      return [...prev, item.id];
    });
    showToast(`✨ 已将【${item.name}】放入今日穿搭草稿箱！`);
  }, [showToast]);

  const handleRemoveFromDraft = useCallback((item: ClothingItem) => {
    setDraftItemIds((prev) => prev.filter((id) => id !== item.id));
    showToast(`已从草稿箱移出【${item.name}】`);
  }, [showToast]);

  const handleClearDraft = useCallback(() => {
    setDraftItemIds([]);
    showToast('已清空今日穿搭草稿');
  }, [showToast]);

  // Save Outfit
  const handleSaveOutfit = useCallback(
    async (outfitData: Omit<Outfit, 'id' | 'createdAt'>) => {
      await saveOutfit(outfitData);
      setDraftItemIds([]);
      await refreshData();
      // Switch view to today's outfit timeline
      setCurrentView({ type: 'today-outfit' });
    },
    [refreshData]
  );

  // Delete Outfit
  const handleDeleteOutfit = useCallback(
    async (outfitId: string) => {
      if (confirm('确定要删除这条每日穿搭记录吗？相关服饰的穿搭频次将相应扣减 1 次。')) {
        await deleteOutfit(outfitId);
        await refreshData();
        showToast('已成功删除每日穿搭记录');
      }
    },
    [refreshData, showToast]
  );

  // Add New Clothing Item
  const handleAddClothing = useCallback(
    async (itemData: Omit<ClothingItem, 'id' | 'createdAt'>) => {
      await addClothingItem(itemData);
      await refreshData();
      showToast(`🎉 已成功将【${itemData.name}】录入衣橱！`);
    },
    [refreshData, showToast]
  );

  // Update Existing Clothing Item
  const handleUpdateClothing = useCallback(
    async (item: ClothingItem) => {
      await updateClothingItem(item);
      // Also update the selected detail item if it's the one being edited
      setSelectedDetailItem((prev) => (prev?.id === item.id ? item : prev));
      await refreshData();
      showToast(`✅ 已成功修改【${item.name}】的信息！`);
    },
    [refreshData, showToast]
  );

  // Open edit modal with pre-filled data
  const handleOpenEdit = useCallback((item: ClothingItem) => {
    setSelectedDetailItem(null);
    setEditItem(item);
    setIsAddModalOpen(true);
  }, []);

  // Quick Frequency Increments
  const handleQuickIncrement = useCallback(
    async (item: ClothingItem) => {
      const newCount = await quickIncrementItemWear(item.id);
      setClothes((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, wearCount: newCount } : i))
      );
      if (selectedDetailItem?.id === item.id) {
        setSelectedDetailItem((prev) => (prev ? { ...prev, wearCount: newCount } : null));
      }
      showToast(`【${item.name}】穿搭频次 +1 (现为 ${newCount} 次)`);
    },
    [selectedDetailItem, showToast]
  );

  const handleQuickDecrement = useCallback(
    async (item: ClothingItem) => {
      const newCount = await quickDecrementItemWear(item.id);
      setClothes((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, wearCount: newCount } : i))
      );
      if (selectedDetailItem?.id === item.id) {
        setSelectedDetailItem((prev) => (prev ? { ...prev, wearCount: newCount } : null));
      }
      showToast(`【${item.name}】穿搭频次 -1 (现为 ${newCount} 次)`);
    },
    [selectedDetailItem, showToast]
  );

  // Delete Clothing
  const handleDeleteClothing = useCallback(
    async (id: string) => {
      await deleteClothingItem(id);
      setDraftItemIds((prev) => prev.filter((i) => i !== id));
      await refreshData();
      showToast('已从衣橱中删除服饰');
    },
    [refreshData, showToast]
  );

  return (
    <div className="min-h-screen bg-[#FFF9F6] text-stone-800 flex flex-col antialiased">
      {/* Toast Overlay */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-stone-900/90 backdrop-blur-md text-white px-4 py-2.5 rounded-2xl shadow-xl text-xs font-semibold flex items-center gap-2 border border-white/20 animate-fade-in">
          <Sparkles className="w-4 h-4 text-amber-300" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Header Navigation */}
      <Header
        totalCount={clothes.length}
        todayOutfitCount={draftItems.length}
        idleCount={idleClothesCount}
        onOpenAddModal={() => setIsAddModalOpen(true)}
        onOpenTodayOutfit={() => setCurrentView({ type: 'today-outfit' })}
        onOpenHighFrequency={() => setCurrentView({ type: 'high-frequency' })}
        onOpenSidebar={() => setIsSidebarOpen(true)}
      />

      {/* Main Container Layout: Left Sidebar + Right Execution Area */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 lg:p-8 flex flex-col lg:flex-row gap-6">
        {/* Left Sidebar Overlay Drawer (< lg) / Permanent Left Bar (>= lg) */}
        <Sidebar
          currentView={currentView}
          onSelectView={setCurrentView}
          draftOutfitCount={draftItems.length}
          itemCountsBySeasonAndCategory={itemCountsBySeasonAndCategory}
          totalClothesCount={clothes.length}
          highFrequencyCount={top10HighFrequencyItems.length}
          idleClothesCount={idleClothesCount}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        {/* Right Execution Platform (右边具体执行平台) */}
        <main className="flex-1 flex flex-col min-w-0">
          {isLoading ? (
            <div className="flex-1 flex flex-col items-center justify-center p-12 text-center gap-3">
              <div className="w-10 h-10 border-3 border-rose-200 border-t-rose-500 rounded-full animate-spin" />
              <p className="text-xs font-medium text-stone-500">正在从 IndexedDB 读取你的专属衣橱...</p>
            </div>
          ) : currentView.type === 'today-outfit' ? (
            /* 今日穿搭界面 */
            <TodayOutfitView
              draftItems={draftItems}
              savedOutfits={outfits}
              allItemsMap={allItemsMap}
              allClothes={clothes}
              onRemoveFromDraft={handleRemoveFromDraft}
              onClearDraft={handleClearDraft}
              onUpdateDraftItemIds={setDraftItemIds}
              onSaveOutfit={handleSaveOutfit}
              onDeleteOutfit={handleDeleteOutfit}
              onClickDetail={setSelectedDetailItem}
              onOpenCategoryView={() =>
                setCurrentView({ type: 'category', season: '春装', category: '上装' })
              }
            />
          ) : currentView.type === 'high-frequency' ? (
            /* 高频单品榜单界面 */
            <HighFrequencyView
              topItems={top10HighFrequencyItems}
              draftItemIds={draftItemIds}
              onAddToDraft={handleAddToDraft}
              onRemoveFromDraft={handleRemoveFromDraft}
              onClickDetail={setSelectedDetailItem}
            />
          ) : (
            /* 分类服饰/全部服饰界面 */
            <ClothesGrid
              items={clothes}
              currentView={currentView}
              draftItemIds={draftItemIds}
              onAddToDraft={handleAddToDraft}
              onRemoveFromDraft={handleRemoveFromDraft}
              onClickDetail={setSelectedDetailItem}
              onQuickIncrement={handleQuickIncrement}
              onQuickDecrement={handleQuickDecrement}
              onOpenAddModal={() => setIsAddModalOpen(true)}
            />
          )}
        </main>
      </div>

      {/* Add Clothing Modal */}
      <AddClothingModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditItem(null);
        }}
        onAdd={handleAddClothing}
        onUpdate={handleUpdateClothing}
        editItem={editItem}
        defaultSeason={
          currentView.type === 'category' ? currentView.season : '春装'
        }
        defaultCategory={
          currentView.type === 'category' ? currentView.category : '上装'
        }
      />

      {/* Clothing Detail Modal */}
      <ClothingDetailModal
        item={selectedDetailItem}
        isOpen={Boolean(selectedDetailItem)}
        isInDraft={selectedDetailItem ? draftItemIds.includes(selectedDetailItem.id) : false}
        onClose={() => setSelectedDetailItem(null)}
        onAddToDraft={handleAddToDraft}
        onRemoveFromDraft={handleRemoveFromDraft}
        onIncrementWear={handleQuickIncrement}
        onDecrementWear={handleQuickDecrement}
        onDelete={handleDeleteClothing}
        onEdit={handleOpenEdit}
      />
    </div>
  );
}
