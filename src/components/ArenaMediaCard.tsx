import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Download,
  Film,
  Image as ImageIcon,
  Layers,
  Lock,
  Maximize2,
  Pin,
  Sparkles,
  Trophy,
} from 'lucide-react';
import {
  AIModel,
  AspectRatioId,
  GeneratedMediaOutput,
  ReferenceImageData,
} from '../types/arena';
import { CinematicVideoCanvas } from './CinematicVideoCanvas';

interface ArenaMediaCardProps {
  sideLabel: string; // e.g., 'النموذج أ (Model A)'
  sideCode: 'A' | 'B' | 'SINGLE';
  output: GeneratedMediaOutput;
  model: AIModel;
  isRevealed: boolean;
  isWinner: boolean;
  isTie: boolean;
  eloDelta?: number;
  aspectRatio: AspectRatioId;
  referenceImage: ReferenceImageData | null;
  onUseAsReference: (imageUrl: string, title: string) => void;
  onOpenLightbox: (imageUrl: string, modelName: string, promptAr: string) => void;
  promptAr: string;
  onSelectVote?: () => void;
  canVote?: boolean;
}

export const ArenaMediaCard: React.FC<ArenaMediaCardProps> = ({
  sideLabel,
  sideCode,
  output,
  model,
  isRevealed,
  isWinner,
  isTie,
  eloDelta,
  aspectRatio,
  referenceImage,
  onUseAsReference,
  onOpenLightbox,
  promptAr,
  onSelectVote,
  canVote = false,
}) => {
  const [imgLoaded, setImgLoaded] = useState(false);
  const [useFallback, setUseFallback] = useState(false);
  const [activeMediaMode, setActiveMediaMode] = useState<'image' | 'video'>(output.mediaType);
  const [showRefOverlay, setShowRefOverlay] = useState(false);
  const [simulatedProgress, setSimulatedProgress] = useState(14);

  useEffect(() => {
    setActiveMediaMode(output.mediaType);
  }, [output.mediaType]);

  useEffect(() => {
    setImgLoaded(false);
    setUseFallback(false);
    setSimulatedProgress(12);

    const interval = setInterval(() => {
      setSimulatedProgress((prev) => {
        if (prev >= 92) return prev;
        return prev + Math.floor(Math.random() * 14) + 5;
      });
    }, 350);

    // Safety timeout: if external keyless endpoint takes > 8.5 seconds, seamlessly reveal procedural studio artwork
    const timeout = setTimeout(() => {
      setImgLoaded((loaded) => {
        if (!loaded && output.fallbackDataUrl) {
          setUseFallback(true);
          return true;
        }
        return loaded;
      });
    }, 8500);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [output.imageUrl, output.fallbackDataUrl]);

  const effectiveImageUrl =
    useFallback && output.fallbackDataUrl ? output.fallbackDataUrl : output.imageUrl;

  const aspectClass =
    aspectRatio === '16:9'
      ? 'aspect-video'
      : aspectRatio === '9:16'
      ? 'aspect-[9/16] max-h-[520px]'
      : aspectRatio === '4:3'
      ? 'aspect-[4/3]'
      : 'aspect-square max-h-[500px]';

  const handleDownloadImage = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const response = await fetch(effectiveImageUrl);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = `arena-${isRevealed ? model.id : sideCode}-${output.seed}.jpg`;
      a.click();
      URL.revokeObjectURL(blobUrl);
    } catch {
      // Fallback download from canvas data URL
      if (output.fallbackDataUrl) {
        const a = document.createElement('a');
        a.href = output.fallbackDataUrl;
        a.download = `arena-${output.seed}.jpg`;
        a.click();
      } else {
        window.open(effectiveImageUrl, '_blank');
      }
    }
  };

  return (
    <div
      className={`group relative flex flex-col rounded-2xl bg-[#121216] border transition-all duration-300 overflow-hidden ${
        isWinner
          ? 'border-emerald-500/80 shadow-[0_0_35px_-5px_rgba(16,185,129,0.3)] ring-1 ring-emerald-400/50'
          : isTie
          ? 'border-violet-500/60 shadow-[0_0_25px_-5px_rgba(139,92,246,0.2)]'
          : 'border-white/10 hover:border-white/20'
      }`}
    >
      {/* Card Top Identity Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.07] bg-zinc-950/60 backdrop-blur-md">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold font-mono-tech shrink-0 ${
              sideCode === 'A'
                ? 'bg-violet-500/20 text-violet-300 border border-violet-500/40'
                : sideCode === 'B'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
            }`}
          >
            {sideCode === 'SINGLE' ? 'AI' : sideCode}
          </span>

          {!isRevealed ? (
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm text-zinc-100">{sideLabel}</span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-zinc-800/90 text-zinc-400 border border-white/5">
                <Lock className="w-3 h-3 text-amber-400" />
                <span>هوية مخفية للنزاهة</span>
              </span>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <span className="font-display font-bold text-sm sm:text-base text-white truncate">
                {model.name}
              </span>
              <span
                className="px-2 py-0.5 rounded-full text-[11px] font-medium border"
                style={{
                  backgroundColor: `${model.accentColor}20`,
                  borderColor: `${model.accentColor}50`,
                  color: '#FAFAFA',
                }}
              >
                {model.badgeAr}
              </span>
              <span className="font-mono-tech text-xs px-2 py-0.5 rounded-md bg-zinc-900 text-zinc-300 border border-white/10">
                ELO {model.elo}
              </span>
              {typeof eloDelta === 'number' && eloDelta !== 0 && (
                <span
                  className={`font-mono-tech text-xs font-bold px-2 py-0.5 rounded-md ${
                    eloDelta > 0
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                  }`}
                >
                  {eloDelta > 0 ? `+${eloDelta} ▲` : `${eloDelta} ▼`}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Generation Speed & Winner Pill */}
        <div className="flex items-center gap-2 shrink-0">
          {isWinner && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold">
              <Trophy className="w-3.5 h-3.5" />
              <span>الفائز</span>
            </span>
          )}
          <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-mono-tech text-zinc-400 bg-zinc-900/90 px-2 py-1 rounded-md border border-white/5">
            <Clock className="w-3 h-3 text-zinc-500" />
            {output.generationTimeSec.toFixed(1)}s
          </span>
        </div>
      </div>

      {/* Main Visual Viewport */}
      <div className={`relative w-full ${aspectClass} bg-zinc-950 flex items-center justify-center overflow-hidden mx-auto`}>
        {/* Hidden preloader image to detect when Pollinations stream finishes */}
        <img
          src={output.imageUrl}
          alt={promptAr}
          crossOrigin="anonymous"
          onLoad={() => setImgLoaded(true)}
          onError={() => {
            setUseFallback(true);
            setImgLoaded(true);
          }}
          className="hidden"
        />

        {/* Scanning Neural Skeleton Loader while generating */}
        {!imgLoaded && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-zinc-950/95 backdrop-blur-md p-6 text-center">
            <div className="w-full h-1 bg-gradient-to-r from-transparent via-violet-500 to-transparent absolute left-0 animate-scanline shadow-[0_0_20px_#8B5CF6]" />
            <div className="relative w-14 h-14 rounded-2xl bg-violet-500/10 border border-violet-500/30 flex items-center justify-center mb-3">
              <Sparkles className="w-7 h-7 text-violet-400 animate-spin" />
            </div>
            <p className="text-sm font-medium text-zinc-200 mb-1">
              جاري التوليد البصري عبر {isRevealed ? model.name : sideLabel}...
            </p>
            <p className="text-xs text-zinc-400 font-mono-tech mb-3">
              {referenceImage
                ? `تطبيق الصورة المرجعية بقوة ${referenceImage.strength}%...`
                : 'معالجة الإضاءة والتفاصيل الدقيقة...'}
            </p>
            <div className="w-48 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-all duration-300"
                style={{ width: `${simulatedProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Render either High-Res Image or 60fps AI Motion Video */}
        {activeMediaMode === 'video' && imgLoaded ? (
          <CinematicVideoCanvas
            imageUrl={effectiveImageUrl}
            fallbackUrl={output.fallbackDataUrl}
            motionPreset={output.motionPreset}
            accentColor={model.accentColor}
            referenceUrl={referenceImage?.url}
            referenceStrength={referenceImage?.strength}
          />
        ) : (
          <div
            onClick={() => {
              if (canVote && onSelectVote) {
                onSelectVote();
              } else {
                onOpenLightbox(
                  effectiveImageUrl,
                  isRevealed ? model.name : sideLabel,
                  promptAr
                );
              }
            }}
            className="relative w-full h-full cursor-pointer overflow-hidden"
          >
            <img
              src={effectiveImageUrl}
              alt={promptAr}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              style={
                model.visualFilter
                  ? {
                      filter: `contrast(${model.visualFilter.contrast}) saturate(${model.visualFilter.saturation})`,
                    }
                  : undefined
              }
            />

            {/* Optional Reference Image Split-Compare Overlay */}
            {showRefOverlay && referenceImage && (
              <div className="absolute inset-0 z-15 flex">
                <div className="w-1/2 h-full relative overflow-hidden border-l-2 border-violet-400 shadow-2xl">
                  <img
                    src={referenceImage.url}
                    alt="Reference"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-black/80 text-violet-300 text-xs font-semibold border border-violet-500/40">
                    الصورة المرجعية الأصلية ({referenceImage.strength}%)
                  </span>
                </div>
                <div className="w-1/2 h-full relative">
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-black/80 text-emerald-300 text-xs font-semibold border border-emerald-500/40">
                    النتيجة المولدة
                  </span>
                </div>
              </div>
            )}

            {/* Reference conditioning indicator pill */}
            {referenceImage && !showRefOverlay && (
              <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/75 backdrop-blur-md border border-white/15 text-[11px] text-zinc-200">
                <img
                  src={referenceImage.url}
                  alt="ref"
                  className="w-4 h-4 rounded-full object-cover border border-violet-400"
                />
                <span>مرجع مُفعّل ({referenceImage.strength}%)</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Card Footer Actions & Studio Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 bg-zinc-950/80 border-t border-white/[0.06]">
        <div className="flex items-center gap-1.5">
          {/* Toggle Image / AI Video Motion */}
          <button
            type="button"
            onClick={() =>
              setActiveMediaMode((prev) => (prev === 'image' ? 'video' : 'image'))
            }
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
              activeMediaMode === 'video'
                ? 'bg-violet-600/25 text-violet-200 border-violet-500/50'
                : 'bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border-white/10'
            }`}
            title="تحويل الصورة إلى فيديو سينمائي متحرك أو العكس"
          >
            {activeMediaMode === 'video' ? (
              <>
                <ImageIcon className="w-3.5 h-3.5 text-cyan-400" />
                <span>عرض كصورة ثابتة</span>
              </>
            ) : (
              <>
                <Film className="w-3.5 h-3.5 text-violet-400" />
                <span>تحريك إلى فيديو 🎬</span>
              </>
            )}
          </button>

          {/* Use generated output as new Reference Image! */}
          <button
            type="button"
            onClick={() =>
              onUseAsReference(
                effectiveImageUrl,
                `مرجع من ${isRevealed ? model.name : sideLabel}`
              )
            }
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-white/10 transition cursor-pointer"
            title="استخدم هذه الصورة كصورة مرجعية في الجولة القادمة"
          >
            <Pin className="w-3.5 h-3.5 text-amber-400" />
            <span>استخدمها كمرجع</span>
          </button>

          {/* Compare with Reference button if a reference image was used */}
          {referenceImage && activeMediaMode === 'image' && (
            <button
              type="button"
              onClick={() => setShowRefOverlay((p) => !p)}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
                showRefOverlay
                  ? 'bg-amber-500/20 text-amber-200 border-amber-500/40'
                  : 'bg-zinc-900 hover:bg-zinc-800 text-zinc-400 border-white/10'
              }`}
              title="مقارنة نصفية مع الصورة المرجعية"
            >
              <Layers className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">مقارنة بالمرجع</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {canVote && onSelectVote && (
            <button
              type="button"
              onClick={onSelectVote}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600/20 hover:bg-emerald-600/35 text-emerald-300 border border-emerald-500/30 transition cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>صوّت لـ {sideCode === 'A' ? 'أ' : 'ب'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() =>
              onOpenLightbox(
                effectiveImageUrl,
                isRevealed ? model.name : sideLabel,
                promptAr
              )
            }
            className="p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white border border-white/10 transition cursor-pointer"
            title="تكبير الشاشة الكاملة"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={handleDownloadImage}
            className="p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white border border-white/10 transition cursor-pointer"
            title="تحميل الصورة"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Model Details Drawer once revealed */}
      {isRevealed && (
        <div className="px-4 py-2.5 bg-zinc-900/50 border-t border-white/[0.05] flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-zinc-300 font-medium">{model.descriptionAr}</span>
          </div>
          <div className="flex items-center gap-1.5 font-mono-tech text-[11px] text-zinc-500">
            <span>SEED: #{output.seed}</span>
            <span>•</span>
            <span>
              {output.width}×{output.height}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
