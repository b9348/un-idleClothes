'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { X, Tag, Plus, Trash2, RotateCcw, Check, Sparkles } from 'lucide-react';
import { getAllStyleTags, addStyleTag, deleteStyleTag, resetStyleTags } from '@/lib/db';

interface TagManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTagsUpdated: (tags: string[]) => void;
}

export const TagManagerModal: React.FC<TagManagerModalProps> = ({
  isOpen,
  onClose,
  onTagsUpdated,
}) => {
  const [tags, setTags] = useState<string[]>([]);
  const [newTagInput, setNewTagInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');

  useEffect(() => {
    let isMounted = true;
    if (isOpen) {
      getAllStyleTags()
        .then((loaded) => {
          if (isMounted) {
            setTags(loaded);
            onTagsUpdated(loaded);
          }
        })
        .catch((err) => console.error('Failed to load style tags from IndexedDB:', err));
    }
    return () => {
      isMounted = false;
    };
  }, [isOpen, onTagsUpdated]);

  if (!isOpen) return null;

  const handleAddTag = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = newTagInput.trim();
    if (!trimmed) return;

    if (tags.includes(trimmed)) {
      setFeedbackMsg(`标签「${trimmed}」已存在`);
      setTimeout(() => setFeedbackMsg(''), 2500);
      return;
    }

    try {
      setIsSubmitting(true);
      const updated = await addStyleTag(trimmed);
      setTags(updated);
      onTagsUpdated(updated);
      setNewTagInput('');
      setFeedbackMsg(`已添加新标签「${trimmed}」`);
      setTimeout(() => setFeedbackMsg(''), 2500);
    } catch (err) {
      console.error('Failed to add tag:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteTag = async (tagToDelete: string) => {
    if (tags.length <= 1) {
      setFeedbackMsg('请至少保留一个风格标签');
      setTimeout(() => setFeedbackMsg(''), 2500);
      return;
    }

    try {
      const updated = await deleteStyleTag(tagToDelete);
      setTags(updated);
      onTagsUpdated(updated);
      setFeedbackMsg(`已删除标签「${tagToDelete}」`);
      setTimeout(() => setFeedbackMsg(''), 2500);
    } catch (err) {
      console.error('Failed to delete tag:', err);
    }
  };

  const handleReset = async () => {
    if (confirm('确定要恢复默认风格标签列表吗？')) {
      try {
        const updated = await resetStyleTags();
        setTags(updated);
        onTagsUpdated(updated);
        setFeedbackMsg('已重置为默认风格标签');
        setTimeout(() => setFeedbackMsg(''), 2500);
      } catch (err) {
        console.error('Failed to reset tags:', err);
      }
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-rose-100 overflow-hidden flex flex-col"
      >
        {/* Modal Header */}
        <div className="flex-shrink-0 px-5 py-4 bg-gradient-to-r from-rose-50 via-white to-amber-50/40 border-b border-rose-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-rose-500 text-white flex items-center justify-center font-bold text-xs shadow-2xs">
              <Tag className="w-4 h-4" />
            </span>
            <div>
              <h3 className="font-bold text-stone-800 text-base leading-tight">管理穿搭风格标签</h3>
              <p className="text-[11px] text-stone-400">标签修改后将自动保存至 IndexedDB 数据库</p>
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

        {/* Modal Body */}
        <div className="p-5 space-y-5 flex-1 overflow-y-auto">
          {/* Toast / Feedback msg */}
          {feedbackMsg && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs px-3 py-2 rounded-xl flex items-center gap-1.5 animate-fade-in">
              <Sparkles className="w-3.5 h-3.5 text-rose-500 flex-shrink-0" />
              <span>{feedbackMsg}</span>
            </div>
          )}

          {/* Add New Tag Input */}
          <form onSubmit={handleAddTag} className="space-y-1.5">
            <label className="block text-xs font-semibold text-stone-700">
              添加新标签
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newTagInput}
                onChange={(e) => setNewTagInput(e.target.value)}
                placeholder="例如：复古、派对、轻奢..."
                maxLength={10}
                className="flex-1 px-3.5 py-2 text-xs bg-stone-50 rounded-xl border border-rose-200 focus:outline-none focus:border-rose-400 text-stone-800 font-medium"
              />
              <button
                type="submit"
                disabled={isSubmitting || !newTagInput.trim()}
                className={`px-4 py-2 rounded-xl font-semibold text-xs text-white transition-all flex items-center gap-1 cursor-pointer ${
                  !newTagInput.trim()
                    ? 'bg-stone-300 cursor-not-allowed'
                    : 'bg-rose-500 hover:bg-rose-600 active:scale-95 shadow-xs'
                }`}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>添加</span>
              </button>
            </div>
          </form>

          {/* Existing Tags Grid */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-stone-700">
                当前可用风格标签 ({tags.length})
              </span>
              <button
                type="button"
                onClick={handleReset}
                className="text-[11px] text-stone-400 hover:text-rose-600 flex items-center gap-1 transition-colors cursor-pointer"
                title="重置恢复默认初始标签"
              >
                <RotateCcw className="w-3 h-3" />
                <span>恢复默认</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-2 pt-1 max-h-48 overflow-y-auto p-1 border border-stone-100 rounded-2xl bg-stone-50/50">
              {tags.map((tag) => (
                <div
                  key={tag}
                  className="bg-white border border-rose-200/80 hover:border-rose-300 text-stone-800 text-xs font-medium px-3 py-1.5 rounded-xl flex items-center gap-2 shadow-2xs group transition-all"
                >
                  <span>#{tag}</span>
                  <button
                    type="button"
                    onClick={() => handleDeleteTag(tag)}
                    className="text-stone-300 group-hover:text-rose-500 hover:bg-rose-50 rounded-full p-0.5 transition-colors cursor-pointer"
                    title={`删除【${tag}】标签`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex-shrink-0 p-4 border-t border-rose-100 bg-stone-50/50 flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            <span>完成</span>
          </button>
        </div>
      </div>
    </div>
  );
};
