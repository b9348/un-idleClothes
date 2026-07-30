'use client';

import React, { useState, useMemo } from 'react';
import { ClothingItem, ViewMode } from '@/lib/types';
import { ClothingCard } from './ClothingCard';
import { CustomSelect } from '@/components/CustomSelect';
import { Search, SlidersHorizontal, Plus, Sparkles, Filter, PackageOpen } from 'lucide-react';


interface ClothesGridProps {
  items: ClothingItem[];
  currentView: ViewMode;
  draftItemIds: string[];
  onAddToDraft: (item: ClothingItem) => void;
  onRemoveFromDraft: (item: ClothingItem) => void;
  onClickDetail: (item: ClothingItem) => void;
  onQuickIncrement: (item: ClothingItem) => void;
  onQuickDecrement: (item: ClothingItem) => void;
  onOpenAddModal: () => void;
}

export const ClothesGrid: React.FC<ClothesGridProps> = ({
  items,
  currentView,
  draftItemIds,
  onAddToDraft,
  onRemoveFromDraft,
  onClickDetail,
  onQuickIncrement,
  onQuickDecrement,
  onOpenAddModal,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'freq-desc' | 'freq-asc' | 'newest'>('freq-desc');

  // Title calculation
  const viewTitle = useMemo(() => {
    if (currentView.type === 'category') {
      return `${currentView.season} · ${currentView.category}`;
    }
    if (currentView.type === 'all-clothes') {
      return '🛍️ 全部服饰库';
    }
    if (currentView.type === 'idle-clothes') {
      return '🏷️ 闲置服饰清单 (未穿搭过)';
    }
    return '服饰展示';
  }, [currentView]);

  // Filtered and sorted items
  const processedItems = useMemo(() => {
    let result = [...items];

    // Filter by view
    if (currentView.type === 'category') {
      result = result.filter(
        (i) => i.season === currentView.season && i.category === currentView.category
      );
    } else if (currentView.type === 'idle-clothes') {
      result = result.filter((i) => i.wearCount === 0);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (i) =>
          i.name.toLowerCase().includes(q) ||
          (i.color && i.color.toLowerCase().includes(q)) ||
          (i.brand && i.brand.toLowerCase().includes(q)) ||
          (i.notes && i.notes.toLowerCase().includes(q))
      );
    }

    // Sort
    if (sortBy === 'freq-desc') {
      result.sort((a, b) => b.wearCount - a.wearCount);
    } else if (sortBy === 'freq-asc') {
      result.sort((a, b) => a.wearCount - b.wearCount);
    } else if (sortBy === 'newest') {
      result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    return result;
  }, [items, currentView, searchQuery, sortBy]);

  const draftSet = useMemo(() => new Set(draftItemIds), [draftItemIds]);

  return (
    <div className="flex-1 flex flex-col gap-5">
      {/* View Header Banner */}
      <div className="bg-gradient-to-r from-rose-50 via-white to-amber-50/40 p-5 rounded-2xl border border-rose-100/80 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-stone-800 leading-tight">
            {viewTitle}
          </h2>
          <div className="flex flex-wrap items-center gap-2 mt-1.5">
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700 font-semibold border border-rose-200/80 inline-flex items-center flex-shrink-0">
              共 {processedItems.length} 件
            </span>
            <p className="text-xs text-stone-500">
              点击照片右下角 <strong className="text-rose-600 font-semibold">+</strong> 加号可加入今日穿搭草稿，左下角数字代表穿搭频次
            </p>
          </div>
        </div>

        {/* Action button */}
        <button
          onClick={onOpenAddModal}
          className="px-4 py-2 bg-white text-rose-600 border border-rose-200 hover:bg-rose-50 font-medium text-xs rounded-xl shadow-2xs transition-all flex items-center gap-1.5 self-start md:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" /> 拍照/录入该分类服饰
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜索服饰名称、颜色、品牌..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-white rounded-xl border border-rose-100 focus:outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100 transition-all text-stone-700 placeholder-stone-400"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-stone-400 hover:text-stone-600"
            >
              ✕
            </button>
          )}
        </div>

        {/* Sort Selector */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end text-xs text-stone-600">
          <div className="w-56">
            <CustomSelect
              value={sortBy}
              onChange={(val) => setSortBy((typeof val === 'string' ? val : val?.target?.value) as any)}
              icon={<SlidersHorizontal className="w-3.5 h-3.5 text-rose-400" />}
              options={[
                { value: 'freq-desc', label: '🔥 穿搭频次最高' },
                { value: 'freq-asc', label: '🌱 穿搭频次最低 (优先激活)' },
                { value: 'newest', label: '🕒 最新录入时间' },
              ]}
            />
          </div>
        </div>

      </div>

      {/* Grid of Clothes */}
      {processedItems.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {processedItems.map((item) => (
            <ClothingCard
              key={item.id}
              item={item}
              isInDraft={draftSet.has(item.id)}
              onAddToDraft={onAddToDraft}
              onRemoveFromDraft={onRemoveFromDraft}
              onClickDetail={onClickDetail}
              onQuickIncrement={onQuickIncrement}
              onQuickDecrement={onQuickDecrement}
            />
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="bg-white/80 rounded-2xl border border-dashed border-rose-200 p-12 text-center flex flex-col items-center justify-center gap-3 my-8">
          <div className="w-16 h-16 rounded-full bg-rose-50 flex items-center justify-center text-rose-400">
            <PackageOpen className="w-8 h-8" />
          </div>
          <h3 className="text-base font-semibold text-stone-800">该分类下暂无服饰</h3>
          <p className="text-xs text-stone-500 max-w-sm">
            点击下方按钮将你的美衣拍照上传吧，录入后即可轻松搭配与统计频次！
          </p>
          <button
            onClick={onOpenAddModal}
            className="mt-2 px-5 py-2.5 bg-gradient-to-r from-rose-500 to-rose-400 text-white rounded-xl text-xs font-semibold shadow-sm hover:shadow transition-all flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> 拍照录入第一件服饰
          </button>
        </div>
      )}
    </div>
  );
};
