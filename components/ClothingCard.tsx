'use client';

import React from 'react';
import { ClothingItem } from '@/lib/types';
import { Plus, Check, Eye, Trash2, RotateCcw, Sparkles } from 'lucide-react';

interface ClothingCardProps {
  item: ClothingItem;
  isInDraft?: boolean;
  onAddToDraft: (item: ClothingItem) => void;
  onRemoveFromDraft?: (item: ClothingItem) => void;
  onClickDetail: (item: ClothingItem) => void;
  onQuickIncrement?: (item: ClothingItem) => void;
  onQuickDecrement?: (item: ClothingItem) => void;
  onDelete?: (item: ClothingItem) => void;
}

export const ClothingCard: React.FC<ClothingCardProps> = ({
  item,
  isInDraft = false,
  onAddToDraft,
  onRemoveFromDraft,
  onClickDetail,
  onQuickIncrement,
  onQuickDecrement,
  onDelete,
}) => {
  const handlePlusClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isInDraft && onRemoveFromDraft) {
      onRemoveFromDraft(item);
    } else {
      onAddToDraft(item);
    }
  };

  return (
    <div
      onClick={() => onClickDetail(item)}
      className="group relative bg-white rounded-2xl border border-rose-100/80 shadow-xs hover:shadow-md hover:border-rose-300 transition-all duration-300 overflow-hidden flex flex-col cursor-pointer"
    >
      {/* Image Container with Badges */}
      <div className="relative w-full aspect-square bg-rose-50/40 overflow-hidden flex items-center justify-center">
        {/* Photo Image */}
        <img
          src={item.images?.[0] || ''}
          alt={item.name}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        {/* Hover overlay with detail icon */}
        <div className="absolute inset-0 bg-stone-900/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <span className="bg-white/90 text-stone-700 px-3 py-1.5 rounded-full text-xs font-medium shadow-md flex items-center gap-1.5 backdrop-blur-xs">
            <Eye className="w-3.5 h-3.5 text-rose-500" /> 查看详情
          </span>
        </div>

        {/* Top-Right Tags (Season & Category) */}
        <div className="absolute top-2.5 right-2.5 flex items-center gap-1">
          <span className="px-2 py-0.5 text-[11px] font-medium bg-white/90 text-stone-700 rounded-full shadow-2xs backdrop-blur-xs border border-white/40">
            {item.season}
          </span>
          <span className="px-2 py-0.5 text-[11px] font-medium bg-rose-500/90 text-white rounded-full shadow-2xs backdrop-blur-xs">
            {item.category}
          </span>
        </div>

        {/* BOTTOM-LEFT: Wear Count Number Badge (照片左下角数字记录服饰穿搭频次) */}
        <div 
          className="absolute bottom-2.5 left-2.5 flex items-center gap-1 px-2.5 py-1 rounded-full bg-stone-900/80 backdrop-blur-md text-white border border-white/20 shadow-sm"
          title={`该服饰已穿搭 ${item.wearCount} 次`}
        >
          <span className="text-[10px] text-rose-200 uppercase font-medium">频次</span>
          <span className="text-xs font-extrabold text-amber-300 leading-none">{item.wearCount}</span>
        </div>

        {/* BOTTOM-RIGHT: Plus Button (+) to generate / add to Today's Outfit (照片右下角加号) */}
        <button
          onClick={handlePlusClick}
          title={isInDraft ? "已加入今日穿搭 (点击可移除)" : "点击加号将服饰加入今日穿搭"}
          className={`absolute bottom-2.5 right-2.5 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 shadow-md cursor-pointer ${
            isInDraft
              ? 'bg-rose-600 text-white scale-110 ring-2 ring-rose-300 ring-offset-1'
              : 'bg-white/95 text-rose-600 hover:bg-rose-500 hover:text-white hover:scale-110 active:scale-95 border border-rose-200'
          }`}
        >
          {isInDraft ? (
            <Check className="w-5 h-5 stroke-[2.5]" />
          ) : (
            <Plus className="w-5 h-5 stroke-[2.5]" />
          )}
        </button>
      </div>

      {/* Card Info Details */}
      <div className="p-3.5 flex flex-col gap-1.5 flex-1 justify-between bg-white">
        <div>
          <h3 className="font-semibold text-sm text-stone-800 line-clamp-1 group-hover:text-rose-600 transition-colors">
            {item.name}
          </h3>
          <div className="flex items-center gap-2 text-xs text-stone-500 mt-0.5">
            {item.color && <span className="text-stone-600 bg-stone-100 px-1.5 py-0.2 rounded text-[11px]">{item.color}</span>}
            {item.brand && <span className="text-stone-500 truncate max-w-[100px]">{item.brand}</span>}
          </div>
        </div>

        {/* Quick frequency adjustment or notes preview */}
        <div className="pt-2 border-t border-rose-50/80 flex items-center justify-between text-xs text-stone-500">
          <span className="text-[11px] text-stone-400">
            {item.wearCount === 0 ? (
              <span className="text-purple-600 font-medium">✨ 尚未穿搭 (闲置中)</span>
            ) : (
              <span>已穿 <strong className="text-stone-700">{item.wearCount}</strong> 次</span>
            )}
          </span>

          <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
            {onQuickDecrement && item.wearCount > 0 && (
              <button
                onClick={() => onQuickDecrement(item)}
                title="手动扣减穿搭次数 (-1)"
                className="w-5 h-5 rounded bg-rose-50 hover:bg-rose-100 text-stone-600 flex items-center justify-center font-bold text-xs"
              >
                -
              </button>
            )}
            {onQuickIncrement && (
              <button
                onClick={() => onQuickIncrement(item)}
                title="手动增加穿搭次数 (+1)"
                className="w-5 h-5 rounded bg-rose-50 hover:bg-rose-100 text-rose-600 flex items-center justify-center font-bold text-xs"
              >
                +
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
