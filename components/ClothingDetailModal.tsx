'use client';

import React from 'react';
import { ClothingItem } from '@/lib/types';
import { X, Trash2, Plus, Minus, Calendar, Sparkles, Check, Tag, ShieldAlert, Pencil } from 'lucide-react';
import { ImageCarousel } from '@/components/ImageCarousel';

interface ClothingDetailModalProps {
  item: ClothingItem | null;
  isOpen: boolean;
  isInDraft?: boolean;
  onClose: () => void;
  onAddToDraft: (item: ClothingItem) => void;
  onRemoveFromDraft: (item: ClothingItem) => void;
  onIncrementWear: (item: ClothingItem) => void;
  onDecrementWear: (item: ClothingItem) => void;
  onDelete: (id: string) => Promise<void>;
  onEdit?: (item: ClothingItem) => void;
}

export const ClothingDetailModal: React.FC<ClothingDetailModalProps> = ({
  item,
  isOpen,
  isInDraft = false,
  onClose,
  onAddToDraft,
  onRemoveFromDraft,
  onIncrementWear,
  onDecrementWear,
  onDelete,
  onEdit,
}) => {
  if (!isOpen || !item) return null;

  const handleDelete = async () => {
    if (confirm(`确定要从衣橱中删除【${item.name}】吗？删除后不可恢复。`)) {
      await onDelete(item.id);
      onClose();
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full max-w-xl rounded-3xl shadow-2xl border border-rose-100 overflow-hidden max-h-[85vh] sm:max-h-[90vh] flex flex-col my-auto relative"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-20 w-8 h-8 bg-white/90 hover:bg-white text-stone-600 rounded-full flex items-center justify-center shadow-md transition-all cursor-pointer"
          aria-label="关闭"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex-1 overflow-y-auto flex flex-col md:flex-row min-h-0">
          {/* Photo Side */}
          <div className="w-full md:w-1/2 bg-rose-50/50 relative aspect-square md:aspect-auto flex items-center justify-center overflow-hidden flex-shrink-0">
            <ImageCarousel
              images={item.images}
              alt={item.name}
              variant="detail"
              interval={3000}
              className="w-full h-full"
            />
            {/* Wear Count Overlay Badge */}
            <div className="absolute bottom-3 left-3 bg-stone-900/80 backdrop-blur-md text-amber-300 px-3 py-1 rounded-full text-xs font-bold border border-white/20 shadow-sm">
              已穿搭 <span className="text-sm font-extrabold text-white">{item.wearCount}</span> 次
            </div>
          </div>

          {/* Details Side */}
          <div className="w-full md:w-1/2 p-5 sm:p-6 flex flex-col justify-between gap-4 bg-white">
            <div className="space-y-4">
              <div>
                <div className="flex items-center gap-1.5 mb-2">
                  <span className="px-2.5 py-0.5 text-xs font-medium bg-rose-50 text-rose-600 border border-rose-200 rounded-full">
                    {item.season}
                  </span>
                  <span className="px-2.5 py-0.5 text-xs font-medium bg-rose-500 text-white rounded-full">
                    {item.category}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-stone-800">{item.name}</h3>
              </div>

              {/* Attributes */}
              <div className="space-y-2 text-xs text-stone-600 border-t border-b border-rose-100 py-3">
                {item.color && (
                  <div className="flex items-center justify-between">
                    <span className="text-stone-400">颜色款式</span>
                    <span className="font-semibold text-stone-700">{item.color}</span>
                  </div>
                )}
                {item.brand && (
                  <div className="flex items-center justify-between">
                    <span className="text-stone-400">品牌来源</span>
                    <span className="font-semibold text-stone-700">{item.brand}</span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-stone-400">录入时间</span>
                  <span className="text-stone-500">{new Date(item.createdAt).toLocaleDateString()}</span>
                </div>
              </div>

              {/* Frequency Adjustment */}
              <div className="bg-rose-50/50 p-3.5 rounded-2xl border border-rose-100/80 space-y-2">
                <span className="text-xs font-bold text-stone-700 block">穿搭频次管理</span>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-stone-500">
                    当前记录: <strong className="text-rose-600 font-extrabold text-sm">{item.wearCount}</strong> 次
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onDecrementWear(item)}
                      disabled={item.wearCount <= 0}
                      className="w-7 h-7 rounded-lg bg-white border border-rose-200 text-stone-600 flex items-center justify-center font-bold hover:bg-rose-100 disabled:opacity-40 transition-colors cursor-pointer"
                      title="扣减次数 (-1)"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onIncrementWear(item)}
                      className="w-7 h-7 rounded-lg bg-rose-500 text-white flex items-center justify-center font-bold hover:bg-rose-600 transition-colors cursor-pointer"
                      title="增加次数 (+1)"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {item.notes && (
                <div className="text-xs text-stone-600 bg-amber-50/60 p-3 rounded-xl border border-amber-100 italic">
                  “{item.notes}”
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="space-y-2 pt-2 border-t border-rose-100">
              <button
                onClick={() => {
                  if (isInDraft) {
                    onRemoveFromDraft(item);
                  } else {
                    onAddToDraft(item);
                  }
                }}
                className={`w-full py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer ${
                  isInDraft
                    ? 'bg-rose-600 text-white shadow-rose-200'
                    : 'bg-gradient-to-r from-rose-500 to-rose-400 text-white hover:from-rose-600 hover:to-rose-500'
                }`}
              >
                {isInDraft ? (
                  <>
                    <Check className="w-4 h-4" /> 已在今日穿搭草稿箱中 (点击移除)
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" /> 加入今日穿搭 (+1 频次预备)
                  </>
                )}
              </button>

              {/* Edit & Delete — side by side */}
              <div className="flex items-center gap-2">
                {onEdit && (
                  <button
                    onClick={() => onEdit(item)}
                    className="flex-1 py-2 text-stone-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" /> 编辑此服饰
                  </button>
                )}
                <button
                  onClick={handleDelete}
                  className="flex-1 py-2 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> 删除
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
