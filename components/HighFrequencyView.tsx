'use client';

import React from 'react';
import { ClothingItem } from '@/lib/types';
import { ClothingThumbnail } from '@/components/ClothingThumbnail';
import { Award, Crown, Flame, Plus, Check, Sparkles, TrendingUp, Heart } from 'lucide-react';


interface HighFrequencyViewProps {
  topItems: ClothingItem[];
  draftItemIds: string[];
  onAddToDraft: (item: ClothingItem) => void;
  onRemoveFromDraft: (item: ClothingItem) => void;
  onClickDetail: (item: ClothingItem) => void;
}

export const HighFrequencyView: React.FC<HighFrequencyViewProps> = ({
  topItems,
  draftItemIds,
  onAddToDraft,
  onRemoveFromDraft,
  onClickDetail,
}) => {
  const draftSet = new Set(draftItemIds);
  const maxFreq = topItems.length > 0 ? topItems[0].wearCount : 1;

  const getRankBadge = (index: number) => {
    if (index === 0) {
      return (
        <span className="flex items-center gap-1 px-3 py-1 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-white font-extrabold text-xs shadow-sm">
          <Crown className="w-3.5 h-3.5 fill-white" /> Top 1 冠军
        </span>
      );
    }
    if (index === 1) {
      return (
        <span className="flex items-center gap-1 px-3 py-1 rounded-full bg-gradient-to-r from-slate-300 to-slate-400 text-white font-extrabold text-xs shadow-sm">
          🥈 Top 2 亚军
        </span>
      );
    }
    if (index === 2) {
      return (
        <span className="flex items-center gap-1 px-3 py-1 rounded-full bg-gradient-to-r from-amber-600 to-amber-700 text-white font-extrabold text-xs shadow-sm">
          🥉 Top 3 季军
        </span>
      );
    }
    return (
      <span className="px-2.5 py-1 rounded-full bg-rose-50 text-rose-600 border border-rose-200 font-bold text-xs">
        #{index + 1}
      </span>
    );
  };

  return (
    <div className="flex-1 flex flex-col gap-6 pb-12">
      {/* Banner */}
      <div className="bg-gradient-to-r from-amber-500 via-rose-400 to-rose-500 rounded-3xl p-6 text-white shadow-md relative overflow-hidden">
        <div className="absolute -right-6 -bottom-6 w-36 h-36 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10 space-y-2">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-white/20 rounded-2xl backdrop-blur-md flex items-center justify-center">
              <Flame className="w-6 h-6 text-amber-200 fill-amber-200" />
            </span>
            <h2 className="text-2xl font-extrabold tracking-tight">高频单品 Top 10 榜单</h2>
          </div>

          <p className="text-xs text-rose-100 max-w-xl">
            实时统计全衣橱中使用频次最高的 10 样单品，标注精确的使用频次。把钱花在刀刃上，拒绝衣橱闲置！
          </p>
        </div>
      </div>

      {/* Top Items List */}
      {topItems.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {topItems.map((item, index) => {
            const isInDraft = draftSet.has(item.id);

            return (
              <div
                key={item.id}
                onClick={() => onClickDetail(item)}
                className="bg-white rounded-2xl p-3 sm:p-3.5 border border-rose-100 shadow-2xs hover:shadow-md transition-all flex items-center gap-3.5 cursor-pointer group relative overflow-hidden"
              >
                {/* Image Container */}
                <ClothingThumbnail
                  item={item}
                  className="w-20 h-20 sm:w-22 sm:h-22 rounded-xl group-hover:scale-105 transition-transform duration-300"
                />


                {/* Details */}
                <div className="flex-1 min-w-0 flex flex-col justify-center gap-1">
                  {/* Row 1: Rank Badge */}
                  <div className="flex items-center gap-2">
                    {getRankBadge(index)}
                  </div>

                  {/* Row 2: Title */}
                  <h3 className="font-bold text-stone-800 text-sm truncate group-hover:text-rose-600 transition-colors">
                    {item.name}
                  </h3>

                  {/* Row 3: Secondary Tags in Multiple Lines/Flex Wrap */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                    <span className="text-[10px] font-medium text-stone-500 bg-stone-100 px-2 py-0.2 rounded-full">
                      {item.season}
                    </span>
                    <span className="text-[10px] font-medium text-rose-600 bg-rose-50 px-2 py-0.2 rounded-full border border-rose-100/80">
                      {item.category}
                    </span>
                    <span className="text-[10px] font-semibold text-amber-800 bg-amber-50/80 px-2 py-0.2 rounded-full border border-amber-200/60">
                      穿搭 <strong className="text-rose-600">{item.wearCount}</strong> 次
                    </span>
                  </div>
                </div>

                {/* Quick Plus (+) Button to Add to Today's Outfit */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (isInDraft) {
                      onRemoveFromDraft(item);
                    } else {
                      onAddToDraft(item);
                    }
                  }}
                  title={isInDraft ? '已加入今日穿搭' : '点击加入今日穿搭'}
                  className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-all cursor-pointer ${
                    isInDraft
                      ? 'bg-rose-500 text-white shadow-xs'
                      : 'bg-rose-50 text-rose-600 hover:bg-rose-500 hover:text-white border border-rose-200'
                  }`}
                >
                  {isInDraft ? <Check className="w-4 h-4 stroke-[2.5]" /> : <Plus className="w-4 h-4 stroke-[2.5]" />}
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-2xl p-12 text-center text-stone-400 border border-rose-100">
          暂无高频单品数据，录入服饰并记录日常穿搭后即可自动排名！
        </div>
      )}
    </div>
  );
};
