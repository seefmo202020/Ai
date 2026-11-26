import React, { useRef, useState } from 'react';
import {
  Check,
  ImagePlus,
  Layers,
  Palette,
  Sliders,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
} from 'lucide-react';
import {
  PresetReferenceItem,
  ReferenceImageData,
  ReferenceMode,
} from '../types/arena';
import {
  PRESET_REFERENCE_IMAGES,
  REFERENCE_MODES,
} from '../data/modelsAndPresets';
import { analyzeReferenceImageDataUrl } from '../utils/arenaEngine';

interface ReferenceImageStudioProps {
  referenceImage: ReferenceImageData | null;
  onChangeReference: (ref: ReferenceImageData | null) => void;
  onApplySuggestedPrompt?: (promptAr: string) => void;
  isOpen: boolean;
  onToggleOpen: () => void;
}

export const ReferenceImageStudio: React.FC<ReferenceImageStudioProps> = ({
  referenceImage,
  onChangeReference,
  onApplySuggestedPrompt,
  isOpen,
  onToggleOpen,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleFileUpload = async (file: File) => {
    if (!file.type.startsWith('image/')) return;
    setIsAnalyzing(true);

    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = ev.target?.result as string;
      if (dataUrl) {
        const analyzed = await analyzeReferenceImageDataUrl(dataUrl, file.name);
        onChangeReference({
          ...analyzed,
          strength: referenceImage?.strength ?? 65,
          mode: referenceImage?.mode ?? 'style',
        });
      }
      setIsAnalyzing(false);
    };
    reader.readAsDataURL(file);
  };

  const handleSelectPreset = (preset: PresetReferenceItem, useSuggestedPrompt = false) => {
    onChangeReference({
      id: preset.id,
      url: preset.url,
      name: preset.titleAr,
      dominantColors: preset.dominantColors,
      moodAr: preset.moodAr,
      visualTagsEn: preset.visualTagsEn,
      strength: referenceImage?.strength ?? 70,
      mode: referenceImage?.mode ?? 'style',
    });
    if (useSuggestedPrompt && onApplySuggestedPrompt) {
      onApplySuggestedPrompt(preset.suggestedPromptAr);
    }
  };

  if (!isOpen && !referenceImage) return null;

  return (
    <div className="mb-3 rounded-2xl bg-[#14141B]/95 border border-violet-500/30 shadow-[0_10px_40px_-10px_rgba(139,92,246,0.25)] backdrop-blur-xl overflow-hidden transition-all">
      {/* Header Bar */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-l from-violet-950/40 via-zinc-900/60 to-zinc-900/60 border-b border-white/[0.07]">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-violet-500/20 border border-violet-500/40 flex items-center justify-center">
            <ImagePlus className="w-3.5 h-3.5 text-violet-300" />
          </div>
          <span className="text-xs sm:text-sm font-bold text-white">
            استوديو الصور المرجعية الذكي (Image Reference & Style Transfer)
          </span>
          <span className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
            <Sparkles className="w-3 h-3" />
            يعمل تلقائياً بدون API
          </span>
        </div>

        <div className="flex items-center gap-2">
          {referenceImage && (
            <button
              type="button"
              onClick={() => onChangeReference(null)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 text-xs font-medium transition cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>إزالة المرجع</span>
            </button>
          )}
          <button
            type="button"
            onClick={onToggleOpen}
            className="text-xs text-zinc-400 hover:text-white px-2 py-1 rounded-lg bg-zinc-800/70 hover:bg-zinc-800 transition cursor-pointer"
          >
            {isOpen ? 'طي اللوحة ▲' : 'تعديل المرجع ▼'}
          </button>
        </div>
      </div>

      {/* Compact Active Reference Strip when panel is collapsed */}
      {!isOpen && referenceImage && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-zinc-950/60">
          <div className="flex items-center gap-3">
            <img
              src={referenceImage.url}
              alt={referenceImage.name}
              className="w-11 h-11 rounded-xl object-cover border-2 border-violet-500/60 shadow-md"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-zinc-100">{referenceImage.name}</span>
                <span className="text-[11px] px-2 py-0.5 rounded-md bg-violet-500/20 text-violet-300 border border-violet-500/30 font-mono-tech">
                  قوة التأثير: {referenceImage.strength}%
                </span>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[11px] text-zinc-400">{referenceImage.moodAr}</span>
                <div className="flex items-center gap-1">
                  {referenceImage.dominantColors.map((hex, i) => (
                    <span
                      key={i}
                      className="w-3 h-3 rounded-full border border-white/20"
                      style={{ backgroundColor: hex }}
                      title={hex}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleOpen}
            className="px-3 py-1.5 rounded-lg bg-violet-600/20 hover:bg-violet-600/30 text-violet-200 border border-violet-500/30 text-xs font-medium transition cursor-pointer"
          >
            تغيير القوة أو النمط ⚙️
          </button>
        </div>
      )}

      {/* Expanded Reference Studio Body */}
      {isOpen && (
        <div className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left / Right Column 1: Upload Dropzone or Active Image Inspector */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileUpload(file);
              }}
              className="hidden"
            />

            {!referenceImage ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  const file = e.dataTransfer.files?.[0];
                  if (file) handleFileUpload(file);
                }}
                onClick={() => fileInputRef.current?.click()}
                className={`flex flex-col items-center justify-center p-5 rounded-xl border-2 border-dashed transition cursor-pointer text-center min-h-[168px] ${
                  isDragging
                    ? 'border-violet-400 bg-violet-500/15'
                    : 'border-zinc-700 hover:border-violet-500/60 bg-zinc-900/50 hover:bg-zinc-900/80'
                }`}
              >
                <div className="w-11 h-11 rounded-2xl bg-violet-500/15 border border-violet-500/30 flex items-center justify-center mb-2.5">
                  <Upload className="w-5 h-5 text-violet-400" />
                </div>
                <p className="text-xs sm:text-sm font-semibold text-zinc-100 mb-1">
                  {isAnalyzing
                    ? 'جاري تحليل ألوان وتكوين الصورة...'
                    : 'اضغط لرفع صورة مرجعية من جهازك أو اسحبها هنا'}
                </p>
                <p className="text-[11px] text-zinc-400">
                  يمكنك أيضاً لصق أي صورة مباشرة عبر <kbd className="px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-200 font-mono-tech">Ctrl+V</kbd> أو اختيار مرجع جاهز بالأسفل
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-3 p-3 rounded-xl bg-zinc-900/80 border border-white/10">
                <div className="flex items-start gap-3">
                  <div className="relative group shrink-0">
                    <img
                      src={referenceImage.url}
                      alt={referenceImage.name}
                      className="w-24 h-24 rounded-xl object-cover border-2 border-violet-500/60 shadow-lg"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="absolute inset-0 bg-black/65 opacity-0 group-hover:opacity-100 flex items-center justify-center rounded-xl text-[11px] font-semibold text-white transition cursor-pointer"
                    >
                      تغيير الصورة
                    </button>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-xs sm:text-sm font-bold text-white truncate">
                        {referenceImage.name}
                      </h4>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="text-[11px] text-violet-400 hover:text-violet-300 font-medium shrink-0 cursor-pointer"
                      >
                        رفع غيرها
                      </button>
                    </div>

                    <p className="text-[11px] text-zinc-400 mt-1 flex items-center gap-1">
                      <Palette className="w-3.5 h-3.5 text-violet-400 shrink-0" />
                      <span className="truncate">{referenceImage.moodAr}</span>
                    </p>

                    {/* Dominant Colors Extracted */}
                    <div className="mt-2.5">
                      <span className="text-[10px] text-zinc-500 block mb-1">
                        لوحة الألوان المستخرجة تلقائياً لتوجيه الذكاء الاصطناعي:
                      </span>
                      <div className="flex items-center gap-1.5">
                        {referenceImage.dominantColors.map((hex, idx) => (
                          <div
                            key={idx}
                            className="flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-zinc-950 border border-white/10"
                          >
                            <span
                              className="w-3 h-3 rounded-full border border-white/20"
                              style={{ backgroundColor: hex }}
                            />
                            <span className="text-[10px] font-mono-tech text-zinc-300">
                              {hex}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Quick Preset Reference Gallery */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-semibold text-zinc-300 flex items-center gap-1">
                  <Wand2 className="w-3.5 h-3.5 text-amber-400" />
                  مراجع بصرية جاهزة للتجربة السريعة (بنقرة واحدة):
                </span>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {PRESET_REFERENCE_IMAGES.map((preset) => {
                  const isSelected = referenceImage?.id === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectPreset(preset, false)}
                      className={`group relative rounded-lg overflow-hidden border transition cursor-pointer aspect-square ${
                        isSelected
                          ? 'border-violet-400 ring-2 ring-violet-500/50 scale-[1.02]'
                          : 'border-white/10 hover:border-white/30 opacity-85 hover:opacity-100'
                      }`}
                      title={preset.titleAr}
                    >
                      <img
                        src={preset.url}
                        alt={preset.titleAr}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-black/80 px-1 py-0.5 text-[9px] text-zinc-200 truncate text-center">
                        {preset.categoryAr}
                      </div>
                      {isSelected && (
                        <div className="absolute top-1 right-1 w-4 h-4 rounded-full bg-violet-600 text-white flex items-center justify-center shadow">
                          <Check className="w-2.5 h-2.5" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Column 2: Reference Conditioning Controls (Mode + Strength Slider) */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-3 bg-zinc-950/60 p-3.5 rounded-xl border border-white/[0.06]">
            {/* Reference Mode Selector */}
            <div>
              <label className="text-xs font-bold text-zinc-200 flex items-center gap-1.5 mb-2">
                <Layers className="w-3.5 h-3.5 text-violet-400" />
                كيف تريد من الذكاء الاصطناعي استخدام الصورة المرجعية؟
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {REFERENCE_MODES.map((m) => {
                  const currentMode: ReferenceMode = referenceImage?.mode || 'style';
                  const active = currentMode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        if (referenceImage) {
                          onChangeReference({ ...referenceImage, mode: m.id });
                        } else {
                          handleSelectPreset(PRESET_REFERENCE_IMAGES[0], false);
                        }
                      }}
                      className={`text-right p-2.5 rounded-xl border transition cursor-pointer ${
                        active
                          ? 'bg-violet-600/20 border-violet-500/60 text-white shadow-sm'
                          : 'bg-zinc-900/70 hover:bg-zinc-900 border-white/[0.07] text-zinc-300'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="text-xs font-bold">{m.shortAr}</span>
                        {active && (
                          <span className="w-2 h-2 rounded-full bg-violet-400 shadow-[0_0_8px_#8B5CF6]" />
                        )}
                      </div>
                      <p className="text-[11px] text-zinc-400 leading-relaxed">{m.descAr}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Reference Strength Slider */}
            <div className="pt-2 border-t border-white/[0.06]">
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-zinc-200 flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                  قوة تأثير الصورة المرجعية (Reference Weight):
                </label>
                <span className="font-mono-tech text-xs font-bold px-2 py-0.5 rounded-md bg-violet-500/20 text-violet-300 border border-violet-500/30">
                  {referenceImage?.strength ?? 65}%
                </span>
              </div>

              <input
                type="range"
                min={15}
                max={95}
                step={5}
                value={referenceImage?.strength ?? 65}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (referenceImage) {
                    onChangeReference({ ...referenceImage, strength: val });
                  }
                }}
                className="w-full accent-violet-500 cursor-pointer h-2 bg-zinc-800 rounded-lg"
              />

              <div className="flex justify-between text-[10px] text-zinc-500 mt-1">
                <span>20% (إلهام خفيف وحرية للنموذج)</span>
                <span>60% (توازن مثالي بين الوصف والمرجع)</span>
                <span>90% (التزام صارم بالصورة المرجعية)</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
