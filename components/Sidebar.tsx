'use client';

import React, { useState } from 'react';
import { 
  Season, 
  Category, 
  SEASONS, 
  CATEGORIES, 
  SEASON_ICONS, 
  CATEGORY_ICONS, 
  ViewMode 
} from '@/lib/types';
import { 
  ChevronDown, 
  ChevronRight, 
  Sparkles, 
  Award, 
  Calendar, 
  Grid, 
  Archive,
  Shirt,
  Heart,
  X
} from 'lucide-react';

interface SidebarProps {
  currentView: ViewMode;
  onSelectView: (view: ViewMode) => void;
  draftOutfitCount: number;
  itemCountsBySeasonAndCategory: Record<string, number>;
  totalClothesCount: number;
  highFrequencyCount: number;
  idleClothesCount: number;
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onSelectView,
  draftOutfitCount,
  itemCountsBySeasonAndCategory,
  totalClothesCount,
  highFrequencyCount,
  idleClothesCount,
  isOpen = false,
  onClose,
}) => {
  // Accordion state for seasons (default all expanded)
  const [expandedSeasons, setExpandedSeasons] = useState<Record<Season, boolean>>({
    '春装': true,
    '夏装': true,
    '秋装': true,
    '冬装': true,
  });

  const toggleSeason = (season: Season) => {
    setExpandedSeasons((prev) => ({ ...prev, [season]: !prev[season] }));
  };

  const handleSelectViewAndClose = (view: ViewMode) => {
    onSelectView(view);
    if (onClose) {
      onClose();
    }
  };

  const isCategorySelected = (season: Season, category: Category) => {
    return (
      currentView.type === 'category' &&
      currentView.season === season &&
      currentView.category === category
    );
  };

  return (
    <>
      {/* Mobile Backdrop Overlay (Clicking backdrop closes the overlay drawer) */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-stone-900/40 backdrop-blur-xs z-40 lg:hidden transition-opacity duration-200 animate-fade-in"
          aria-hidden="true"
        />
      )}

      {/* Sidebar Navigation Panel - Drawer on mobile (< lg), standard sticky left bar on desktop (>= lg) */}
      <aside
        className={`fixed top-0 left-0 bottom-0 z-50 w-72 sm:w-80 bg-white/98 shadow-2xl p-5 flex flex-col gap-5 overflow-y-auto transform transition-transform duration-300 ease-in-out border-r border-rose-100/70 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:static lg:translate-x-0 lg:z-auto lg:shadow-xs lg:w-64 lg:rounded-2xl lg:p-4 lg:bg-white/90 lg:flex-shrink-0`}
      >
        {/* Drawer Header for Mobile */}
        <div className="flex items-center justify-between pb-3 border-b border-rose-100/80 lg:hidden">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-rose-500 flex items-center justify-center text-white">
              <Shirt className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-stone-800 text-sm">衣橱导航分类</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-stone-100 hover:bg-rose-100 text-stone-500 hover:text-rose-600 transition-colors cursor-pointer"
            aria-label="关闭侧边栏"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Top Core Workbench Actions */}
        <div className="space-y-1.5">
          <div className="px-2 text-xs font-semibold uppercase tracking-wider text-stone-400 mb-1.5 flex items-center justify-between">
            <span>工作台快捷导航</span>
            <Sparkles className="w-3.5 h-3.5 text-rose-300" />
          </div>

          {/* 今日穿搭 */}
          <button
            onClick={() => handleSelectViewAndClose({ type: 'today-outfit' })}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all cursor-pointer ${
              currentView.type === 'today-outfit'
                ? 'bg-gradient-to-r from-rose-500 to-rose-400 text-white shadow-sm shadow-rose-200'
                : 'text-stone-700 hover:bg-rose-50/80 hover:text-rose-600'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Calendar className={`w-4 h-4 ${currentView.type === 'today-outfit' ? 'text-white' : 'text-rose-500'}`} />
              <span>今日穿搭</span>
            </div>
            {draftOutfitCount > 0 ? (
              <span
                className={`px-2 py-0.5 text-xs rounded-full font-semibold ${
                  currentView.type === 'today-outfit'
                    ? 'bg-white text-rose-600'
                    : 'bg-rose-500 text-white animate-pulse'
                }`}
              >
                {draftOutfitCount} 件待拼
              </span>
            ) : (
              <span className="text-xs opacity-70">记录</span>
            )}
          </button>

          {/* 高频单品 */}
          <button
            onClick={() => handleSelectViewAndClose({ type: 'high-frequency' })}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all cursor-pointer ${
              currentView.type === 'high-frequency'
                ? 'bg-gradient-to-r from-amber-500 to-amber-400 text-white shadow-sm shadow-amber-200'
                : 'text-stone-700 hover:bg-amber-50/80 hover:text-amber-700'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Award className={`w-4 h-4 ${currentView.type === 'high-frequency' ? 'text-white' : 'text-amber-500'}`} />
              <span>高频单品</span>
            </div>
            <span className={`px-2 py-0.5 text-xs rounded-full ${
              currentView.type === 'high-frequency' ? 'bg-white/30 text-white' : 'bg-amber-100 text-amber-700'
            }`}>
              Top 10
            </span>
          </button>

          {/* 全部服饰 */}
          <button
            onClick={() => handleSelectViewAndClose({ type: 'all-clothes' })}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all cursor-pointer ${
              currentView.type === 'all-clothes'
                ? 'bg-rose-100 text-rose-800 font-semibold border border-rose-200/80'
                : 'text-stone-700 hover:bg-rose-50/60'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Grid className="w-4 h-4 text-stone-500" />
              <span>全部服饰</span>
            </div>
            <span className="text-xs text-stone-400">{totalClothesCount}</span>
          </button>

          {/* 闲置清单 */}
          <button
            onClick={() => handleSelectViewAndClose({ type: 'idle-clothes' })}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all cursor-pointer ${
              currentView.type === 'idle-clothes'
                ? 'bg-purple-100 text-purple-800 font-semibold border border-purple-200/80'
                : 'text-stone-700 hover:bg-purple-50/50'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Archive className="w-4 h-4 text-purple-400" />
              <span>闲置待激活 (0次)</span>
            </div>
            <span className="px-2 py-0.5 text-xs bg-purple-50 text-purple-600 rounded-full font-medium">
              {idleClothesCount}
            </span>
          </button>
        </div>

        <hr className="border-rose-100/80" />

        {/* Season Accordions & Subcategories */}
        <div className="space-y-3">
          <div className="px-2 text-xs font-semibold uppercase tracking-wider text-stone-400 flex items-center justify-between">
            <span>季节分类细分</span>
          </div>

          <div className="space-y-2">
            {SEASONS.map((season) => {
              const isExpanded = expandedSeasons[season];
              
              // Calculate total items in this season
              const seasonTotal = CATEGORIES.reduce((acc, cat) => {
                return acc + (itemCountsBySeasonAndCategory[`${season}_${cat}`] || 0);
              }, 0);

              return (
                <div key={season} className="rounded-xl border border-rose-100/60 overflow-hidden bg-white/60">
                  {/* Season Header */}
                  <button
                    onClick={() => toggleSeason(season)}
                    className="w-full flex items-center justify-between px-3 py-2 text-stone-800 hover:bg-rose-50/50 text-sm font-semibold transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-base">{SEASON_ICONS[season]}</span>
                      <span>{season}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs px-2 py-0.5 rounded-full bg-rose-50 text-rose-500 font-normal">
                        {seasonTotal} 件
                      </span>
                      {isExpanded ? (
                        <ChevronDown className="w-4 h-4 text-stone-400" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-stone-400" />
                      )}
                    </div>
                  </button>

                  {/* Subcategory List */}
                  {isExpanded && (
                    <div className="bg-rose-50/20 py-1 px-1.5 space-y-0.5 border-t border-rose-100/40">
                      {CATEGORIES.map((cat) => {
                        const selected = isCategorySelected(season, cat);
                        const count = itemCountsBySeasonAndCategory[`${season}_${cat}`] || 0;

                        return (
                          <button
                            key={cat}
                            onClick={() =>
                              handleSelectViewAndClose({
                                type: 'category',
                                season,
                                category: cat,
                              })
                            }
                            className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                              selected
                                ? 'bg-rose-500 text-white shadow-2xs font-semibold'
                                : 'text-stone-600 hover:bg-rose-100/50 hover:text-rose-700'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <span>{CATEGORY_ICONS[cat]}</span>
                              <span>{cat}</span>
                            </div>
                            <span
                              className={`text-[11px] px-1.5 py-0.2 rounded-full ${
                                selected ? 'bg-white/30 text-white' : 'text-stone-400'
                              }`}
                            >
                              {count}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Small Wardrobe Tip Footer */}
        <div className="mt-auto pt-4 border-t border-rose-100/60 text-center text-xs text-stone-400 space-y-1">
          <p className="flex items-center justify-center gap-1 text-rose-400 font-medium">
            <Heart className="w-3 h-3 fill-rose-300 text-rose-400" /> 高频穿搭 拒绝闲置
          </p>
          <p className="text-[11px]">数据保存在您的本地私人衣橱</p>
        </div>
      </aside>
    </>
  );
};

