'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { ClothingItem, Season, Category, SEASONS, CATEGORIES } from '@/lib/types';
import { ClothingThumbnail } from '@/components/ClothingThumbnail';
import { CustomSelect } from '@/components/CustomSelect';
import { 
  X, 
  Search, 
  Check, 
  Plus, 
  Shirt, 
  Filter, 
  Sparkles,
} from 'lucide-react';

interface SelectClothesModalProps {
  isOpen: boolean;
  onClose: () => void;
  allItems: ClothingItem[];
  alreadySelectedIds: string[];
  onConfirmSelection: (selectedIds: string[]) => void;
  onClickDetail?: (item: ClothingItem) => void;
}

export const SelectClothesModal: React.FC<SelectClothesModalProps> = ({
  isOpen,
  onClose,
  allItems,
  alreadySelectedIds,
  onConfirmSelection,
  onClickDetail,
}) => {
  const [selectedIds, setSelectedIds] = useState<string[]>(alreadySelectedIds);
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  const [selectedSeasons, setSelectedSeasons] = useState<Season[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<Category[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  // Sync selection state when modal opens
  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (isOpen) {
      setSelectedIds(alreadySelectedIds);
    }
  }

  // Filter items
  const filteredItems = useMemo(() => {
    return allItems.filter((item) => {
      if (selectedSeasons.length > 0 && !selectedSeasons.includes(item.season)) {
        return false;
      }
      if (selectedCategories.length > 0 && !selectedCategories.includes(item.category)) {
        return false;
      }
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const nameMatch = item.name.toLowerCase().includes(query);
        const brandMatch = item.brand?.toLowerCase().includes(query);
        const colorMatch = item.color?.toLowerCase().includes(query);
        if (!nameMatch && !brandMatch && !colorMatch) return false;
      }
      return true;
    });
  }, [allItems, selectedSeasons, selectedCategories, searchQuery]);

  if (!isOpen) return null;

  const toggleItemSelection = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleClearAll = () => {
    setSelectedIds([]);
  };

  const handleConfirm = () => {
    onConfirmSelection(selectedIds);
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl border border-rose-100 overflow-hidden max-h-[90vh] flex flex-col my-auto"
      >
        {/* Modal Header */}
        <div className="flex-shrink-0 px-6 py-4 bg-gradient-to-r from-rose-50 via-white to-amber-50/30 border-b border-rose-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-rose-500 text-white flex items-center justify-center font-bold text-xs shadow-2xs">
              <Shirt className="w-4.5 h-4.5" />
            </span>
            <div>
              <h3 className="font-bold text-stone-800 text-base leading-tight">选择服饰加入今日穿搭</h3>
              <p className="text-[11px] text-stone-500">勾选你想搭配的服饰，确认后将自动选入草稿箱</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-stone-400 hover:text-stone-600 p-1.5 rounded-full hover:bg-stone-100 transition-colors cursor-pointer"
            aria-label="关闭"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filters & Search Toolbar (Single Row) */}
        <div className="flex-shrink-0 p-3.5 bg-stone-50/60 border-b border-stone-100">
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Search Bar */}
            <div className="relative flex-1 min-w-[150px]">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索服饰名称、品牌、颜色..."
                className="w-full pl-9 pr-7 py-1.5 text-xs bg-white rounded-xl border border-rose-200/80 focus:outline-none focus:border-rose-400 text-stone-800"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-2 text-stone-400 hover:text-stone-600 text-xs cursor-pointer"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Season Multi-Select Dropdown */}
            <div className="w-auto min-w-[130px]">
              <CustomSelect
                mode="multiple"
                label="季节"
                placeholder="季节: 全部"
                options={SEASONS}
                value={selectedSeasons}
                onChange={(newSeasons: string[]) => setSelectedSeasons(newSeasons as Season[])}
                icon={<Filter className="w-3.5 h-3.5 text-rose-500" />}
              />
            </div>

            {/* Category Multi-Select Dropdown */}
            <div className="w-auto min-w-[130px]">
              <CustomSelect
                mode="multiple"
                label="分类"
                placeholder="分类: 全部"
                options={CATEGORIES}
                value={selectedCategories}
                onChange={(newCategories: string[]) => setSelectedCategories(newCategories as Category[])}
                icon={<span className="text-xs">🏷️</span>}
              />
            </div>

            {/* Clear Selection Button */}
            {selectedIds.length > 0 && (
              <button
                type="button"
                onClick={handleClearAll}
                className="px-3 py-1.5 bg-white border border-stone-200 text-stone-500 hover:text-stone-700 hover:bg-stone-50 rounded-xl text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                清空已选
              </button>
            )}
          </div>
        </div>

        {/* Clothes Selection Grid */}
        <div className="flex-1 overflow-y-auto p-5 min-h-[300px]">
          {filteredItems.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
              {filteredItems.map((item) => {
                const isSelected = selectedIds.includes(item.id);

                return (
                  <div
                    key={item.id}
                    onClick={() => toggleItemSelection(item.id)}
                    className={`relative rounded-2xl p-2.5 border transition-all cursor-pointer flex flex-col items-center select-none group ${
                      isSelected
                        ? 'bg-rose-50/80 border-rose-400 shadow-sm ring-2 ring-rose-200'
                        : 'bg-white border-stone-200 hover:border-rose-300 shadow-2xs hover:shadow-xs'
                    }`}
                  >
                    {/* Checkbox Badge */}
                    <div
                      className={`absolute top-2 right-2 z-10 w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                        isSelected
                          ? 'bg-rose-500 text-white shadow-md scale-105'
                          : 'bg-white/80 border border-stone-300 text-stone-400 group-hover:border-rose-400'
                      }`}
                    >
                      {isSelected ? (
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      ) : (
                        <Plus className="w-3.5 h-3.5" />
                      )}
                    </div>

                    {/* Clothing Thumbnail */}
                    <ClothingThumbnail
                      item={item}
                      className="w-full aspect-square rounded-xl mb-2"
                    />

                    {/* Item Details */}
                    <div className="w-full text-center px-1">
                      <p className="text-xs font-bold text-stone-800 line-clamp-1 leading-snug">
                        {item.name}
                      </p>
                      <div className="flex items-center justify-center gap-1.5 mt-1 text-[10px]">
                        <span className="px-1.5 py-0.5 bg-stone-100 text-stone-600 rounded">
                          {item.season}
                        </span>
                        <span className="px-1.5 py-0.5 bg-stone-100 text-stone-600 rounded">
                          {item.category}
                        </span>
                      </div>
                      <p className="text-[10px] text-stone-400 mt-1">
                        穿搭频次: <span className="font-semibold text-rose-500">{item.wearCount}</span> 次
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 text-stone-400 gap-2">
              <Shirt className="w-10 h-10 text-stone-300" />
              <p className="text-xs font-medium">没有找到符合条件的服饰</p>
              <p className="text-[11px] text-stone-400">可以尝试清空搜索条件或调整筛选条件</p>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex-shrink-0 px-6 py-4 border-t border-rose-100 bg-stone-50/80 flex items-center justify-between gap-4">
          <div className="text-xs text-stone-600">
            已勾选 <strong className="text-rose-600 font-bold text-sm">{selectedIds.length}</strong> 件服饰
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-stone-600 hover:bg-stone-200/60 rounded-xl transition-colors cursor-pointer"
            >
              取消
            </button>

            <button
              type="button"
              onClick={handleConfirm}
              className="px-6 py-2.5 bg-gradient-to-r from-rose-500 to-rose-400 hover:from-rose-600 hover:to-rose-500 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Sparkles className="w-4 h-4" />
              <span>确认选择 ({selectedIds.length} 件)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
