'use client';

import React from 'react';
import { Shirt, Plus, Sparkles, Award, Calendar, PackageCheck, Menu } from 'lucide-react';

interface HeaderProps {
  totalCount: number;
  todayOutfitCount: number;
  idleCount: number;
  onOpenAddModal: () => void;
  onOpenTodayOutfit: () => void;
  onOpenHighFrequency: () => void;
  onOpenSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  totalCount,
  todayOutfitCount,
  idleCount,
  onOpenAddModal,
  onOpenTodayOutfit,
  onOpenHighFrequency,
  onOpenSidebar,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-rose-100/60 px-4 lg:px-8 py-3 shadow-2xs transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        {/* Left: Sidebar Toggle Button & Brand Logo */}
        <div className="flex items-center gap-3">
          {/* Mobile/Desktop Sidebar Toggle Button */}
          <button
            onClick={onOpenSidebar}
            className="p-2 rounded-xl bg-rose-50/80 hover:bg-rose-100 text-stone-700 hover:text-rose-600 transition-colors flex items-center gap-1.5 cursor-pointer border border-rose-200/60 active:scale-95"
            title="打开分类与快捷导航侧边栏"
            aria-label="打开侧边栏"
          >
            <Menu className="w-5 h-5 text-rose-600" />
            <span className="text-xs font-semibold text-rose-700 hidden sm:inline">导航分类</span>
          </button>

          {/* Logo & Brand */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-rose-500 via-rose-400 to-amber-200 flex items-center justify-center text-white shadow-md shadow-rose-200/50">
              <Shirt className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-stone-800 tracking-tight leading-none">衣服不闲置</h1>
                <span className="hidden md:inline-flex px-2 py-0.5 text-[11px] font-medium bg-rose-50 text-rose-600 rounded-full border border-rose-200/60 items-center gap-1">
                  <Sparkles className="w-3 h-3 text-rose-500" /> 美丽衣橱
                </span>
              </div>
              <p className="text-[11px] text-stone-500 hidden sm:block">记录每日穿搭 · 激活高频衣橱</p>
            </div>
          </div>
        </div>

        {/* Quick Stats Bar */}
        <div className="hidden lg:flex items-center gap-2 sm:gap-4 bg-rose-50/50 p-1.5 rounded-2xl border border-rose-100/80 text-xs text-stone-600">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/90 shadow-2xs">
            <PackageCheck className="w-3.5 h-3.5 text-rose-500" />
            <span>总量: <strong className="text-stone-800 font-semibold">{totalCount}</strong> 件</span>
          </div>

          <button 
            onClick={onOpenTodayOutfit}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/90 hover:bg-rose-100/60 transition-colors shadow-2xs cursor-pointer"
          >
            <Calendar className="w-3.5 h-3.5 text-amber-500" />
            <span>今日拼搭: <strong className="text-rose-600 font-semibold">{todayOutfitCount}</strong> 件</span>
          </button>

          <button 
            onClick={onOpenHighFrequency}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/90 hover:bg-rose-100/60 transition-colors shadow-2xs cursor-pointer"
          >
            <Award className="w-3.5 h-3.5 text-rose-500" />
            <span>待激活闲置: <strong className="text-stone-700 font-semibold">{idleCount}</strong> 件</span>
          </button>
        </div>

        {/* CTA Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenAddModal}
            className="px-3.5 py-2 bg-gradient-to-r from-rose-500 to-rose-400 hover:from-rose-600 hover:to-rose-500 text-white font-medium text-xs sm:text-sm rounded-xl shadow-xs shadow-rose-200 hover:shadow-md transition-all flex items-center gap-1.5 active:scale-97 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>录入服饰</span>
          </button>
        </div>
      </div>
    </header>
  );
};

