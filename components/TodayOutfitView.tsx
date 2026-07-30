'use client';

import React, { useState, useEffect } from 'react';
import { ClothingItem, Outfit } from '@/lib/types';
import { getTodayDateString } from '@/lib/sampleData';
import { CustomSelect } from '@/components/CustomSelect';
import { ClothingThumbnail } from '@/components/ClothingThumbnail';
import { SelectClothesModal } from '@/components/SelectClothesModal';
import { TagManagerModal } from '@/components/TagManagerModal';
import { getAllStyleTags } from '@/lib/db';
import confetti from 'canvas-confetti';

import { 
  Calendar, 
  Sparkles, 
  Trash2, 
  Check, 
  Plus, 
  X, 
  Sun, 
  Cloud, 
  Umbrella, 
  Tag, 
  Clock, 
  ShoppingBag,
  ArrowRight,
  Shirt,
  CheckCircle2,
  Settings
} from 'lucide-react';

interface TodayOutfitViewProps {
  draftItems: ClothingItem[];
  savedOutfits: Outfit[];
  allItemsMap: Map<string, ClothingItem>;
  allClothes: ClothingItem[];
  onRemoveFromDraft: (item: ClothingItem) => void;
  onClearDraft: () => void;
  onUpdateDraftItemIds: (ids: string[]) => void;
  onSaveOutfit: (outfitData: Omit<Outfit, 'id' | 'createdAt'>) => Promise<void>;
  onDeleteOutfit: (outfitId: string) => Promise<void>;
  onOpenCategoryView: () => void;
  onClickDetail?: (item: ClothingItem) => void;
}

export const TodayOutfitView: React.FC<TodayOutfitViewProps> = ({
  draftItems,
  savedOutfits,
  allItemsMap,
  allClothes,
  onRemoveFromDraft,
  onClearDraft,
  onUpdateDraftItemIds,
  onSaveOutfit,
  onDeleteOutfit,
  onOpenCategoryView,
  onClickDetail,
}) => {
  const [outfitDate, setOutfitDate] = useState(getTodayDateString());
  const [outfitTitle, setOutfitTitle] = useState('今日精选穿搭');
  const [selectedWeather, setSelectedWeather] = useState('☀️ 晴朗 22℃');
  const [selectedTag, setSelectedTag] = useState('通勤');
  const [tagOptions, setTagOptions] = useState<string[]>(['通勤', '约会', '休闲', '度假', '运动', '聚会']);
  const [notes, setNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState('');

  // Modals state
  const [isSelectClothesModalOpen, setIsSelectClothesModalOpen] = useState(false);
  const [isTagManagerOpen, setIsTagManagerOpen] = useState(false);

  useEffect(() => {
    // Load style tags from IndexedDB
    getAllStyleTags()
      .then((tags) => {
        if (tags && tags.length > 0) {
          setTagOptions(tags);
          setSelectedTag((prev) => (tags.includes(prev) ? prev : tags[0]));
        }
      })
      .catch((err) => console.error('Error loading tags:', err));
  }, []);

  const handleTagsUpdated = (newTags: string[]) => {
    setTagOptions(newTags);
    if (!newTags.includes(selectedTag)) {
      setSelectedTag(newTags[0] || '');
    }
  };

  const weatherOptions = [
    '☀️ 晴朗 22℃',
    '⛅ 多云 20℃',
    '🌧️ 阵雨 18℃',
    '🍃 凉爽 15℃',
    '❄️ 寒冷 5℃',
  ];

  const handleSave = async () => {
    if (draftItems.length === 0) {
      alert('请先在服饰列表中点击【+】加号，选入至少 1 件服饰生成今日穿搭！');
      return;
    }

    try {
      setIsSaving(true);
      await onSaveOutfit({
        date: outfitDate,
        title: outfitTitle || '今日穿搭',
        itemIds: draftItems.map((i) => i.id),
        weather: selectedWeather,
        tag: selectedTag,
        notes: notes.trim(),
      });

      // Confetti celebration
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#E85D75', '#FFB7B2', '#FFDAC1', '#E2F0CB', '#B5EAD7'],
      });

      setSaveSuccessMsg(`已成功保存【${outfitDate}】每日穿搭！已为 ${draftItems.length} 件服饰穿搭频次 +1`);
      setTimeout(() => setSaveSuccessMsg(''), 5000);

      // Reset form
      setOutfitTitle('今日精选穿搭');
      setNotes('');
    } catch (err) {
      console.error(err);
      alert('保存失败，请重试');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col gap-8 pb-12">
      {/* SUCCESS TOAST MESSAGE */}
      {saveSuccessMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-2xl shadow-sm flex items-center justify-between animate-bounce">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            <span>{saveSuccessMsg}</span>
          </div>
          <button onClick={() => setSaveSuccessMsg('')} className="text-emerald-500 hover:text-emerald-700 text-xs font-bold">
            ✕
          </button>
        </div>
      )}

      {/* SECTION 1: TODAY'S OUTFIT DRAFT BUILDER */}
      <div className="bg-gradient-to-br from-rose-50/90 via-white to-amber-50/30 rounded-3xl p-6 border border-rose-200/80 shadow-xs relative">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-rose-100">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-rose-500 text-white flex items-center justify-center shadow-xs flex-shrink-0">
                <Calendar className="w-4 h-4" />
              </span>
              <h2 className="text-lg sm:text-xl font-bold text-stone-800 leading-tight">今日穿搭生成与保存</h2>
            </div>
            
            {/* Secondary Row: Date Badge & Description */}
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-700 border border-rose-200/80 inline-flex items-center gap-1">
                <Clock className="w-3 h-3 text-rose-500" /> 穿搭日期: {outfitDate}
              </span>
              <p className="text-xs text-stone-500">
                在右侧或分类服饰卡片右下角点击 <strong className="text-rose-600 font-semibold">+</strong> 加号，将服饰放入今日选搭清单
              </p>
            </div>
          </div>

          {/* Quick Date Picker */}
          <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-rose-200/80 shadow-2xs">
            <label className="text-xs font-medium text-stone-600 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-rose-400" /> 选择日期:
            </label>
            <input
              type="date"
              value={outfitDate}
              onChange={(e) => setOutfitDate(e.target.value)}
              className="text-xs text-stone-800 font-semibold focus:outline-none cursor-pointer bg-transparent"
            />
          </div>
        </div>

        {/* Form Details (Title, Tag, Weather, Notes) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-5">
          {/* Outfit Title */}
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              穿搭主题名称
            </label>
            <input
              type="text"
              value={outfitTitle}
              onChange={(e) => setOutfitTitle(e.target.value)}
              placeholder="例如：春日轻便通勤风 / 周末约会"
              className="w-full px-3.5 py-2 text-xs bg-white rounded-xl border border-rose-200 focus:outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100 text-stone-800 font-medium"
            />
          </div>

          {/* Style Tag */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-stone-700">
                穿搭风格标签
              </label>
              <button
                type="button"
                onClick={() => setIsTagManagerOpen(true)}
                className="text-xs text-rose-600 hover:text-rose-700 font-medium flex items-center gap-1 hover:bg-rose-50 px-2 py-0.5 rounded-lg transition-colors cursor-pointer"
              >
                <Tag className="w-3.5 h-3.5" />
                <span>管理标签</span>
              </button>
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {tagOptions.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTag(tag)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                    selectedTag === tag
                      ? 'bg-rose-500 text-white shadow-2xs'
                      : 'bg-white text-stone-600 border border-rose-100 hover:bg-rose-50'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Weather Tag */}
          <div>
            <CustomSelect
              label="今日天气环境"
              value={selectedWeather}
              onChange={(val) => setSelectedWeather(typeof val === 'string' ? val : val?.target?.value)}
              options={weatherOptions}
            />
          </div>

        </div>

        {/* DRAFT ITEMS SELECTION GRID */}
        <div className="my-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
            <div>
              <h3 className="text-sm font-bold text-stone-800 flex items-center gap-2">
                <Shirt className="w-4 h-4 text-rose-500" />
                <span>今日已选搭服饰 ({draftItems.length} 件)</span>
              </h3>
              {draftItems.length > 0 && (
                <p className="text-xs text-rose-600 font-normal mt-1 pl-6">
                  (保存后，这 {draftItems.length} 件服饰的频次将各 +1)
                </p>
              )}
            </div>

            {draftItems.length > 0 && (
              <button
                onClick={onClearDraft}
                className="text-xs text-stone-400 hover:text-rose-600 flex items-center gap-1 transition-colors cursor-pointer self-start sm:self-auto"
              >
                <X className="w-3.5 h-3.5" /> 清空已选
              </button>
            )}
          </div>

          {draftItems.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {draftItems.map((item) => (
                <div
                  key={item.id}
                  onClick={() => onClickDetail?.(item)}
                  className="relative group bg-white rounded-2xl p-2 border border-rose-200 hover:border-rose-300 shadow-2xs hover:shadow-sm flex flex-col items-center text-center cursor-pointer transition-all"
                  title={`点击查看【${item.name}】详情`}
                >
                  {/* Remove Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveFromDraft(item);
                    }}
                    className="absolute -top-1.5 -right-1.5 w-6 h-6 bg-rose-500 text-white rounded-full flex items-center justify-center text-xs shadow hover:bg-rose-600 transition-transform active:scale-90 cursor-pointer z-10"
                    title="移除"
                  >
                    ✕
                  </button>

                  <ClothingThumbnail item={item} className="w-full aspect-square rounded-xl mb-2" />

                  <p className="text-[11px] font-semibold text-stone-800 line-clamp-2 leading-tight w-full break-words px-0.5">
                    {item.name}
                  </p>
                  <p className="text-[10px] text-stone-400 mt-0.5">
                    {item.season} · {item.category}
                  </p>
                </div>
              ))}

              {/* Add More Button */}
              <button
                type="button"
                onClick={() => setIsSelectClothesModalOpen(true)}
                className="aspect-square bg-white/80 rounded-2xl border-2 border-dashed border-rose-200 hover:border-rose-400 flex flex-col items-center justify-center gap-1 text-rose-500 hover:text-rose-600 hover:bg-rose-50/40 transition-all cursor-pointer p-2"
              >
                <Plus className="w-6 h-6" />
                <span className="text-xs font-medium">添加更多服饰</span>
              </button>
            </div>
          ) : (
            <div className="bg-white/90 rounded-2xl border border-dashed border-rose-200 p-8 text-center flex flex-col items-center justify-center gap-2">
              <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-400 flex items-center justify-center">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <p className="text-xs font-medium text-stone-700">今日穿搭草稿箱为空</p>
              <p className="text-[11px] text-stone-400 max-w-xs">
                点击下方按钮开启多选，将喜欢的服饰加入今日穿搭！
              </p>
              <button
                type="button"
                onClick={() => setIsSelectClothesModalOpen(true)}
                className="mt-2 px-4 py-2 bg-rose-50 text-rose-600 border border-rose-200 rounded-xl text-xs font-semibold hover:bg-rose-100 transition-colors cursor-pointer flex items-center gap-1"
              >
                浏览和选择服饰 <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Notes Textarea */}
        <div className="mb-5">
          <label className="block text-xs font-semibold text-stone-700 mb-1">
            穿搭心得 / 搭配笔记 (可选)
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="记下今天穿这套衣服的舒适度、场合或配饰小妙招..."
            className="w-full px-3.5 py-2 text-xs bg-white rounded-xl border border-rose-200 focus:outline-none focus:border-rose-400 text-stone-800"
          />
        </div>

        {/* Save CTA */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-rose-100">
          <button
            onClick={handleSave}
            disabled={isSaving || draftItems.length === 0}
            className={`px-6 py-3 rounded-xl font-bold text-sm text-white shadow-md transition-all flex items-center gap-2 cursor-pointer ${
              draftItems.length === 0
                ? 'bg-stone-300 shadow-none cursor-not-allowed'
                : 'bg-gradient-to-r from-rose-500 via-rose-400 to-amber-400 hover:from-rose-600 hover:to-amber-500 active:scale-98 shadow-rose-200'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>保存今日穿搭 ({outfitDate})</span>
          </button>
        </div>
      </div>

      {/* SECTION 2: RETAINED SAVED OUTFITS HISTORY */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-stone-800 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-rose-500" />
              <span>保留的每日穿搭记录</span>
            </h3>
            <p className="text-xs text-stone-500">已保存 {savedOutfits.length} 组历史穿搭组合</p>
          </div>
        </div>

        {savedOutfits.length > 0 ? (
          <div className="space-y-4">
            {savedOutfits.map((outfit) => {
              return (
                <div
                  key={outfit.id}
                  className="bg-white rounded-2xl border border-rose-100 p-5 shadow-2xs hover:shadow-md transition-shadow flex flex-col md:flex-row gap-5 items-start justify-between min-w-0 w-full overflow-hidden"
                >
                  <div className="flex-1 min-w-0 w-full space-y-2.5 overflow-hidden">
                    {/* Title Row (Main Title) */}
                    <h4 className="font-bold text-stone-800 text-base leading-snug">{outfit.title}</h4>

                    {/* Secondary Row 1: Date & Temperature / Weather on the same line */}
                    <div className="flex items-center gap-2 text-xs flex-wrap">
                      <span className="px-2.5 py-0.5 bg-rose-500 text-white rounded-lg text-xs font-bold tracking-wide shadow-2xs inline-flex items-center gap-1">
                        📅 {outfit.date}
                      </span>
                      {outfit.weather && (
                        <span className="text-xs font-medium text-stone-700 bg-amber-50/90 border border-amber-200/80 px-2.5 py-0.5 rounded-lg inline-flex items-center gap-1">
                          {outfit.weather}
                        </span>
                      )}
                    </div>

                    {/* Secondary Row 2: Tag on its own secondary line */}
                    {outfit.tag && (
                      <div className="flex items-center gap-2 text-xs">
                        <span className="px-2.5 py-0.5 bg-rose-50 text-rose-600 border border-rose-200/80 rounded-full text-xs font-medium">
                          #{outfit.tag}
                        </span>
                      </div>
                    )}

                    {/* Notes with word wrap / multi-line constraint */}
                    {outfit.notes && (
                      <p className="text-xs text-stone-600 bg-amber-50/60 p-2.5 rounded-xl border border-amber-100/70 italic break-words whitespace-normal leading-relaxed w-full max-w-full">
                        “{outfit.notes}”
                      </p>
                    )}

                    {/* Clothing Items Container with overflow-x-auto & overflow-hidden */}
                    <div className="w-full min-w-0 max-w-full overflow-x-auto flex items-center gap-3 py-1.5 scrollbar-thin">
                      {outfit.itemIds.map((id) => {
                        const item = allItemsMap.get(id);
                        if (!item) return null;

                        return (
                          <div
                            key={id}
                            onClick={() => onClickDetail?.(item)}
                            className="flex flex-col items-center gap-1.5 w-20 flex-shrink-0 group relative cursor-pointer hover:opacity-90 transition-opacity"
                            title={`点击查看【${item.name}】服饰详情`}
                          >
                            <ClothingThumbnail item={item} className="w-20 h-20 rounded-xl group-hover:border-rose-300 transition-colors" />
                            <span className="text-[11px] font-medium text-stone-700 leading-tight text-center break-words line-clamp-2 w-full px-0.5">
                              {item.name}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Outfit Action */}
                  <div className="flex items-center gap-2 self-end md:self-start flex-shrink-0">
                    <button
                      onClick={() => onDeleteOutfit(outfit.id)}
                      className="p-2 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                      title="删除此穿搭记录（相关服饰频次将对应 -1）"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

              );
            })}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-rose-100 p-8 text-center text-xs text-stone-400">
            暂无历史每日穿搭记录，快在上方保存你的第一套穿搭吧！
          </div>
        )}
      </div>

      {/* Select Clothes Popup Modal */}
      <SelectClothesModal
        isOpen={isSelectClothesModalOpen}
        onClose={() => setIsSelectClothesModalOpen(false)}
        allItems={allClothes}
        alreadySelectedIds={draftItems.map((item) => item.id)}
        onConfirmSelection={(selectedIds) => {
          onUpdateDraftItemIds(selectedIds);
        }}
        onClickDetail={onClickDetail}
      />

      {/* Tag Manager Popup Modal */}
      <TagManagerModal
        isOpen={isTagManagerOpen}
        onClose={() => setIsTagManagerOpen(false)}
        onTagsUpdated={handleTagsUpdated}
      />
    </div>
  );
};
