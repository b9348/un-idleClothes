'use client';

import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Check, RotateCcw, Search } from 'lucide-react';

export interface SelectOption {
  value: string;
  label: string;
  icon?: React.ReactNode;
}

export type CustomSelectMode = 'single' | 'multiple';

export interface CustomSelectProps {
  label?: string;
  icon?: React.ReactNode;
  options: (SelectOption | string)[];
  mode?: CustomSelectMode;
  value?: string | string[];
  onChange?: (value: any, event?: any) => void;
  placeholder?: string;
  className?: string;
  wrapperClassName?: string;
  disabled?: boolean;
  name?: string;
}

export const CustomSelect: React.FC<CustomSelectProps> = ({
  label,
  icon,
  options,
  mode = 'single',
  value,
  onChange,
  placeholder,
  className = '',
  wrapperClassName = '',
  disabled = false,
  name,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [popoverStyle, setPopoverStyle] = useState<React.CSSProperties>({});

  const triggerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Format options into standardized array
  const formattedOptions: SelectOption[] = options.map((opt) =>
    typeof opt === 'string' ? { value: opt, label: opt } : opt
  );

  // Filter options if search query typed
  const filteredOptions = formattedOptions.filter((opt) =>
    opt.label.toLowerCase().includes(searchQuery.toLowerCase().trim())
  );

  // Helper arrays for multi/single modes
  const selectedValues: string[] = Array.isArray(value)
    ? value
    : typeof value === 'string' && value
    ? [value]
    : [];

  const selectedOption = formattedOptions.find((opt) => opt.value === value);

  // Toggle dropdown open state and reset search
  const handleToggleOpen = () => {
    if (disabled) return;
    if (!isOpen) {
      setSearchQuery('');
    }
    setIsOpen(!isOpen);
  };

  // Calculate & update fixed portal position
  useEffect(() => {
    if (!isOpen) return;

    const updatePosition = () => {
      if (!triggerRef.current) return;
      const rect = triggerRef.current.getBoundingClientRect();
      const isMobile = window.innerWidth < 640;

      const minWidth = mode === 'multiple' ? 220 : 190;
      const popoverWidth = isMobile
        ? Math.min(window.innerWidth - 24, Math.max(rect.width, minWidth))
        : Math.max(rect.width, minWidth);

      let left = rect.left;
      if (isMobile) {
        left = Math.max(12, Math.min(rect.left, window.innerWidth - popoverWidth - 12));
      } else if (left + popoverWidth > window.innerWidth - 12) {
        left = Math.max(12, window.innerWidth - popoverWidth - 12);
      }

      const estimatedHeight = Math.min(formattedOptions.length * 36 + 70, 280);
      let top = rect.bottom + 6;

      // Flip above if popping off bottom of viewport
      if (top + estimatedHeight > window.innerHeight - 12 && rect.top - estimatedHeight - 6 > 12) {
        top = rect.top - estimatedHeight - 6;
      }

      setPopoverStyle({
        position: 'fixed',
        top: `${Math.max(12, top)}px`,
        left: `${Math.max(12, left)}px`,
        width: `${popoverWidth}px`,
        maxHeight: `min(320px, calc(100vh - ${Math.max(12, top) + 16}px))`,
        zIndex: 9999,
      });
    };

    updatePosition();

    if (searchInputRef.current) {
      setTimeout(() => searchInputRef.current?.focus(), 50);
    }

    const handleScrollOrResize = () => {
      updatePosition();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    window.addEventListener('resize', handleScrollOrResize);
    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, mode, formattedOptions.length]);

  // Option selection handler
  const handleSelectOption = (optValue: string, e: React.MouseEvent) => {
    e.stopPropagation();

    if (mode === 'single') {
      if (onChange) {
        const mockEvent = {
          target: { value: optValue, name },
          currentTarget: { value: optValue, name },
          value: optValue,
        };
        onChange(optValue, mockEvent);
      }
      setIsOpen(false);
    } else {
      // Multi-select mode
      const exists = selectedValues.includes(optValue);
      const updated = exists
        ? selectedValues.filter((v) => v !== optValue)
        : [...selectedValues, optValue];

      if (onChange) {
        const mockEvent = {
          target: { value: updated, name },
          currentTarget: { value: updated, name },
          value: updated,
        };
        onChange(updated, mockEvent);
      }
    }
  };

  // Reset multi-select options
  const handleResetMulti = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onChange) {
      const mockEvent = {
        target: { value: [], name },
        currentTarget: { value: [], name },
        value: [],
      };
      onChange([], mockEvent);
    }
  };

  // Display trigger label
  const renderTriggerContent = () => {
    if (mode === 'multiple') {
      if (selectedValues.length === 0) {
        return placeholder || (label ? `${label}: 全部` : '全部');
      }
      return `${label || '已选'} (${selectedValues.length})`;
    }

    if (selectedOption) {
      return selectedOption.label;
    }

    if (typeof value === 'string' && value) {
      return value;
    }

    return placeholder || '请选择...';
  };

  const isMultiActive = mode === 'multiple' && selectedValues.length > 0;
  const canRenderPortal = typeof window !== 'undefined';

  return (
    <div className={`relative w-full ${wrapperClassName}`}>
      {label && mode === 'single' && (
        <label className="block text-xs font-semibold text-stone-700 mb-1">
          {label}
        </label>
      )}

      {/* Trigger Button */}
      <div
        ref={triggerRef}
        onClick={handleToggleOpen}
        className={`w-full flex items-center justify-between px-3.5 py-2 text-xs rounded-xl border transition-all cursor-pointer select-none ${
          disabled ? 'opacity-50 cursor-not-allowed bg-stone-100' : ''
        } ${
          isMultiActive
            ? 'bg-rose-50 border-rose-300 text-rose-600 font-bold shadow-2xs'
            : isOpen
            ? 'bg-white border-rose-400 ring-2 ring-rose-100 text-stone-800 font-semibold'
            : 'bg-white border-rose-200/90 hover:border-rose-300 text-stone-800 font-semibold shadow-2xs'
        } ${className}`}
      >
        <div className="flex items-center gap-2 truncate pr-2">
          {icon && (
            <span className="text-stone-400 flex items-center justify-center flex-shrink-0">
              {icon}
            </span>
          )}
          <span className="truncate">{renderTriggerContent()}</span>
        </div>

        <ChevronDown
          className={`w-4 h-4 text-rose-400 flex-shrink-0 transition-transform duration-200 stroke-[2.5] ${
            isOpen ? 'rotate-180 text-rose-500' : ''
          }`}
        />
      </div>

      {/* Portalled Floating Dropdown Menu */}
      {canRenderPortal &&
        isOpen &&
        createPortal(
          <div className="fixed inset-0 z-[9998] pointer-events-auto">
            {/* Transparent backdrop for outside click */}
            <div
              className="fixed inset-0 bg-stone-900/10 backdrop-blur-[1px] transition-opacity"
              onClick={() => setIsOpen(false)}
            />

            {/* Popover Menu Container */}
            <div
              style={popoverStyle}
              onClick={(e) => e.stopPropagation()}
              className="bg-white border border-rose-100 rounded-2xl shadow-2xl p-2 flex flex-col gap-1.5 animate-fade-in overflow-hidden"
            >
              {/* Header for Multi-Select or Options Search */}
              <div className="flex items-center justify-between px-2 pt-1 pb-1 border-b border-stone-100 text-[11px]">
                <span className="font-bold text-stone-500">
                  {label ? `${label}选择` : mode === 'multiple' ? '多项选择' : '请选择选项'}
                </span>

                {mode === 'multiple' && selectedValues.length > 0 && (
                  <button
                    type="button"
                    onClick={handleResetMulti}
                    className="text-rose-500 hover:text-rose-700 font-bold flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <RotateCcw className="w-3 h-3" /> 重置
                  </button>
                )}
              </div>

              {/* Quick Search if options count > 6 */}
              {formattedOptions.length > 6 && (
                <div className="relative px-1">
                  <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-2" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="搜索选项..."
                    className="w-full pl-7 pr-2 py-1 text-[11px] bg-stone-50 rounded-lg border border-stone-200 focus:outline-none focus:border-rose-400 text-stone-700"
                  />
                </div>
              )}

              {/* Option List */}
              <div className="overflow-y-auto max-h-56 space-y-0.5 p-0.5 scrollbar-thin">
                {filteredOptions.length > 0 ? (
                  filteredOptions.map((opt) => {
                    const isSelected =
                      mode === 'multiple'
                        ? selectedValues.includes(opt.value)
                        : value === opt.value;

                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={(e) => handleSelectOption(opt.value, e)}
                        className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs flex items-center justify-between transition-colors cursor-pointer select-none ${
                          isSelected
                            ? 'bg-rose-50 text-rose-600 font-bold'
                            : 'hover:bg-stone-50 text-stone-700 font-medium'
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate pr-2">
                          {opt.icon && <span className="flex-shrink-0">{opt.icon}</span>}
                          <span className="truncate">{opt.label}</span>
                        </div>

                        {isSelected && (
                          <Check className="w-3.5 h-3.5 text-rose-500 stroke-[3] flex-shrink-0" />
                        )}
                      </button>
                    );
                  })
                ) : (
                  <div className="p-3 text-center text-stone-400 text-xs">
                    未找到相关选项
                  </div>
                )}
              </div>

              {/* Footer CTA for multi-select */}
              {mode === 'multiple' && (
                <div className="pt-1 border-t border-stone-100 flex items-center justify-between px-1">
                  <span className="text-[10px] text-stone-400">
                    已勾选 <strong className="text-rose-500">{selectedValues.length}</strong> 项
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="px-3 py-1 bg-rose-500 hover:bg-rose-600 text-white font-bold text-[11px] rounded-lg shadow-xs cursor-pointer transition-colors"
                  >
                    确定
                  </button>
                </div>
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
