'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ClothingItem, Season, Category, SEASONS, CATEGORIES } from '@/lib/types';
import { compressAndResizeImage, createClothingSvgPlaceholder } from '@/lib/imageUtils';
import { CustomSelect } from '@/components/CustomSelect';
import { Upload, Camera, X, Sparkles, Image as ImageIcon, RefreshCw, Trash2 } from 'lucide-react';
import { ImageCarousel } from '@/components/ImageCarousel';


interface AddClothingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (item: Omit<ClothingItem, 'id' | 'createdAt'>) => Promise<void>;
  onUpdate?: (item: ClothingItem) => Promise<void>;
  editItem?: ClothingItem | null;
  defaultSeason?: Season;
  defaultCategory?: Category;
}

export const AddClothingModal: React.FC<AddClothingModalProps> = ({
  isOpen,
  onClose,
  onAdd,
  onUpdate,
  editItem,
  defaultSeason = '春装',
  defaultCategory = '上装',
}) => {
  const isEditing = Boolean(editItem);
  const [name, setName] = useState(editItem?.name ?? '');
  const [season, setSeason] = useState<Season>(editItem?.season ?? defaultSeason);
  const [category, setCategory] = useState<Category>(editItem?.category ?? defaultCategory);
  const [color, setColor] = useState(editItem?.color ?? '');
  const [brand, setBrand] = useState(editItem?.brand ?? '');
  const [notes, setNotes] = useState(editItem?.notes ?? '');
  const [initialWearCount, setInitialWearCount] = useState(editItem?.wearCount ?? 0);
  const [images, setImages] = useState<string[]>(editItem?.images ?? []);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [useCamera, setUseCamera] = useState(false);

  // File input ref & Video camera ref
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Reset all form state every time the modal opens
  useEffect(() => {
    if (isOpen) {
      if (editItem) {
        setName(editItem.name);
        setSeason(editItem.season);
        setCategory(editItem.category);
        setColor(editItem.color ?? '');
        setBrand(editItem.brand ?? '');
        setNotes(editItem.notes ?? '');
        setInitialWearCount(editItem.wearCount);
        setImages(editItem.images ?? []);
      } else {
        setName('');
        setSeason(defaultSeason);
        setCategory(defaultCategory);
        setColor('');
        setBrand('');
        setNotes('');
        setInitialWearCount(0);
        setImages([]);
      }
      setIsSubmitting(false);
      setUseCamera(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  if (!isOpen) return null;

  // Handle File Upload
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    try {
      const compressed = await Promise.all(
        Array.from(files).map((file) => compressAndResizeImage(file))
      );
      setImages((prev) => [...prev, ...compressed]);
    } catch (err) {
      console.error(err);
      alert('图片处理失败，请更换图片');
    }
    // Reset input so the same files can be re-selected
    e.target.value = '';
  };

  // Remove a single image by index
  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  // Start Camera
  const startCamera = async () => {
    try {
      setUseCamera(true);
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error(err);
      alert('无法打开摄像头，请检查权限或使用文件上传');
      setUseCamera(false);
    }
  };

  // Capture Photo from Camera Stream
  const capturePhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 640;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      setImages((prev) => [...prev, dataUrl]);
      stopCamera();
    }
  };

  // Stop Camera Stream
  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
    }
    setUseCamera(false);
  };

  // Generate Quick SVG Placeholder if no image provided
  const generatePlaceholder = () => {
    const emojis: Record<Category, string> = {
      '上装': '👚',
      '下装': '👖',
      '裙装': '👗',
      '鞋子': '👠',
      '配饰': '👜',
    };
    const bg = '#FFF0F3';
    const fg = '#FFCCD5';
    const emoji = emojis[category] || '👗';
    const title = name || `${season}${category}`;
    return createClothingSvgPlaceholder(bg, fg, emoji, title);
  };


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('请填写服饰名称');
      return;
    }

    const finalImages = images.length > 0 ? images : [generatePlaceholder()];

    try {
      setIsSubmitting(true);

      if (isEditing && editItem && onUpdate) {
        await onUpdate({
          ...editItem,
          name: name.trim(),
          season,
          category,
          color: color.trim() || undefined,
          brand: brand.trim() || undefined,
          notes: notes.trim() || undefined,
          wearCount: Number(initialWearCount) || 0,
          images: finalImages,
        });
      } else {
        await onAdd({
          name: name.trim(),
          season,
          category,
          color: color.trim() || undefined,
          brand: brand.trim() || undefined,
          notes: notes.trim() || undefined,
          wearCount: Number(initialWearCount) || 0,
          images: finalImages,
        });
      }

      stopCamera();
      onClose();
    } catch (err) {
      console.error(err);
      alert('保存服饰失败，请重试');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      onClick={() => {
        stopCamera();
        onClose();
      }}
      className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-rose-100 overflow-hidden max-h-[85vh] sm:max-h-[90vh] flex flex-col my-auto"
      >
        {/* Header */}
        <div className="flex-shrink-0 px-5 py-3.5 bg-gradient-to-r from-rose-50 to-white border-b border-rose-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-rose-500 text-white flex items-center justify-center font-bold text-xs">
              <Sparkles className="w-4 h-4" />
            </span>
            <h3 className="font-bold text-stone-800 text-base">{isEditing ? '编辑服饰' : '拍照 / 录入新服饰'}</h3>
          </div>
          <button
            type="button"
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="text-stone-400 hover:text-stone-600 p-1.5 rounded-full hover:bg-stone-100 transition-colors cursor-pointer"
            aria-label="关闭"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {/* PHOTO UPLOAD / CAMERA PREVIEW SECTION */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-stone-700">
                服饰照片录入 <span className="text-rose-500">*</span>
              </label>

              {useCamera ? (
                <div className="relative rounded-2xl overflow-hidden bg-black aspect-square max-w-xs mx-auto flex flex-col items-center justify-center">
                  <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                  <div className="absolute bottom-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={capturePhoto}
                      className="px-4 py-2 bg-rose-500 text-white rounded-full font-bold text-xs shadow-lg hover:bg-rose-600 active:scale-95 flex items-center gap-1.5"
                    >
                      <Camera className="w-4 h-4" /> 拍照截取
                    </button>
                    <button
                      type="button"
                      onClick={stopCamera}
                      className="px-3.5 py-1.5 bg-white/80 text-stone-700 rounded-full font-medium text-xs shadow hover:bg-white"
                    >
                      取消
                    </button>
                  </div>
                </div>
              ) : images.length > 0 ? (
                <div className="space-y-3">
                  {/* Carousel preview */}
                  <div className="relative mx-auto w-full max-w-60 aspect-square rounded-2xl overflow-hidden border-2 border-rose-200">
                    <ImageCarousel
                      images={images}
                      alt="预览"
                      variant="detail"
                      interval={3000}
                      className="w-full h-full"
                    />
                    {/* Delete current image button */}
                    {images.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeImage(images.length - 1)}
                        className="absolute top-2 right-2 z-30 bg-stone-900/80 text-white p-1.5 rounded-full hover:bg-rose-600 transition-colors shadow"
                        title="删除当前显示的图片"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  {/* Image count + add more */}
                  <div className="flex items-center justify-center gap-2 text-xs text-stone-500">
                    <span>{images.length} 张照片</span>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="text-rose-500 hover:text-rose-600 font-medium underline underline-offset-2 cursor-pointer"
                    >
                      添加更多照片
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {/* Upload File */}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="p-4 sm:p-5 border-2 border-dashed border-rose-200 hover:border-rose-400 bg-rose-50/30 hover:bg-rose-50/80 rounded-2xl flex flex-col items-center justify-center gap-1.5 text-stone-600 transition-all cursor-pointer"
                  >
                    <Upload className="w-6 h-6 text-rose-500" />
                    <span className="text-xs font-medium">从相册上传图片</span>
                  </button>

                  {/* Open Camera */}
                  <button
                    type="button"
                    onClick={startCamera}
                    className="p-4 sm:p-5 border-2 border-dashed border-rose-200 hover:border-rose-400 bg-rose-50/30 hover:bg-rose-50/80 rounded-2xl flex flex-col items-center justify-center gap-1.5 text-stone-600 transition-all cursor-pointer"
                  >
                    <Camera className="w-6 h-6 text-amber-500" />
                    <span className="text-xs font-medium">直接拍照录入</span>
                  </button>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </div>
              )}
            </div>

            {/* 服饰名称 */}
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                服饰名称 <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="如：法式香风短款外套 / 纯棉白色T恤"
                className="w-full px-3.5 py-2 text-xs bg-stone-50/50 rounded-xl border border-rose-100 focus:outline-none focus:border-rose-400 text-stone-800"
              />
            </div>

            {/* 季节 & 分类 */}
            <div className="grid grid-cols-2 gap-3">
              <CustomSelect
                label="所属季节"
                value={season}
                onChange={(val) => setSeason((typeof val === 'string' ? val : val?.target?.value) as Season)}
                options={SEASONS}
              />

              <CustomSelect
                label="服饰细分类别"
                value={category}
                onChange={(val) => setCategory((typeof val === 'string' ? val : val?.target?.value) as Category)}
                options={CATEGORIES}
              />
            </div>


            {/* 颜色 & 品牌 */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  颜色 (可选)
                </label>
                <input
                  type="text"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  placeholder="如：珍珠白 / 燕麦灰"
                  className="w-full px-3.5 py-2 text-xs bg-stone-50/50 rounded-xl border border-rose-100 focus:outline-none focus:border-rose-400 text-stone-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  品牌 (可选)
                </label>
                <input
                  type="text"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder="如：Zara / Uniqlo"
                  className="w-full px-3.5 py-2 text-xs bg-stone-50/50 rounded-xl border border-rose-100 focus:outline-none focus:border-rose-400 text-stone-800"
                />
              </div>
            </div>

            {/* 初始穿搭频次 */}
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                初始穿搭频次 (默认为 0，旧衣可填历史次数)
              </label>
              <input
                type="number"
                min="0"
                value={initialWearCount}
                onChange={(e) => setInitialWearCount(parseInt(e.target.value) || 0)}
                className="w-full px-3.5 py-2 text-xs bg-stone-50/50 rounded-xl border border-rose-100 focus:outline-none focus:border-rose-400 text-stone-800"
              />
            </div>

            {/* 穿搭备注 */}
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                面料/搭法备注 (可选)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="写写搭配建议或衣服亮点..."
                className="w-full px-3.5 py-2 text-xs bg-stone-50/50 rounded-xl border border-rose-100 focus:outline-none focus:border-rose-400 text-stone-800"
              />
            </div>
          </div>

          {/* Footer Submit */}
          <div className="flex-shrink-0 p-4 border-t border-rose-100 bg-stone-50/50 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => {
                stopCamera();
                onClose();
              }}
              className="px-4 py-2 text-xs font-medium text-stone-600 hover:bg-stone-100 rounded-xl transition-colors cursor-pointer"
            >
              取消
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 bg-gradient-to-r from-rose-500 to-rose-400 text-white font-bold text-xs rounded-xl shadow-md hover:from-rose-600 hover:to-rose-500 transition-all cursor-pointer"
            >
              确认{isEditing ? '修改' : '保存在衣橱'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
