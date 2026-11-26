import { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowLeftRight,
  CheckCircle2,
  Compass,
  Download,
  Film,
  Flame,
  History,
  Image as ImageIcon,
  ImagePlus,
  Layers,
  Maximize2,
  RefreshCw,
  Rocket,
  ShieldCheck,
  Sparkles,
  Swords,
  ThumbsDown,
  Trophy,
  Wand2,
  X,
  Zap,
} from 'lucide-react';
import {
  AIModel,
  ArenaBattleRound,
  ArenaMode,
  AspectRatioId,
  GeneratedMediaOutput,
  MediaType,
  ReferenceImageData,
  VoteChoice,
} from './types/arena';
import {
  ASPECT_RATIOS,
  INITIAL_AI_MODELS,
  PRESET_REFERENCE_IMAGES,
  QUICK_ARABIC_PROMPTS,
} from './data/modelsAndPresets';
import {
  analyzeReferenceImageDataUrl,
  buildFullModelPrompt,
  buildZeroApiImageUrl,
  calculateEloDelta,
  getDimensionsForRatio,
  pickMotionPresetForModel,
  renderStudioProceduralArtwork,
  translateAndEnhanceArabicPrompt,
} from './utils/arenaEngine';
import { ArenaMediaCard } from './components/ArenaMediaCard';
import { ReferenceImageStudio } from './components/ReferenceImageStudio';
import { LeaderboardView } from './components/LeaderboardView';
import { DeployGuideModal } from './components/DeployGuideModal';

const STORAGE_MODELS_KEY = 'arena_ai_models_v1';
const STORAGE_HISTORY_KEY = 'arena_ai_history_v1';

export function App() {
  // Arena Mode State
  const [arenaMode, setArenaMode] = useState<ArenaMode>('battle');
  const [mediaType, setMediaType] = useState<MediaType>('image');
  const [aspectRatio, setAspectRatio] = useState<AspectRatioId>('1:1');

  // Models & Elo Leaderboard State (persisted in localStorage)
  const [models, setModels] = useState<AIModel[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_MODELS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_AI_MODELS;
  });

  // Selected Models for Side-by-Side & Single Studio
  const [selectedModelAId, setSelectedModelAId] = useState<string>('flux-1-pro');
  const [selectedModelBId, setSelectedModelBId] = useState<string>('midjourney-v6-style');
  const [studioModelId, setStudioModelId] = useState<string>('flux-1-pro');

  // Prompt & Reference Image State
  const [promptAr, setPromptAr] = useState<string>(
    QUICK_ARABIC_PROMPTS[0].promptAr
  );
  const [referenceImage, setReferenceImage] = useState<ReferenceImageData | null>(null);
  const [isRefStudioOpen, setIsRefStudioOpen] = useState<boolean>(false);

  // Rounds & Active Round
  const [roundsHistory, setRoundsHistory] = useState<ArenaBattleRound[]>([]);
  const [activeRoundId, setActiveRoundId] = useState<string | null>(null);
  const [totalUserVotes, setTotalUserVotes] = useState<number>(0);

  // UI Modals & Notifications
  const [isDeployModalOpen, setIsDeployModalOpen] = useState<boolean>(false);
  const [lightboxData, setLightboxData] = useState<{
    url: string;
    modelName: string;
    promptAr: string;
  } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  // Save models to localStorage when updated
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MODELS_KEY, JSON.stringify(models));
    } catch {
      // ignore
    }
  }, [models]);

  // Global Ctrl+V Paste listener for instant Reference Image pasting!
  useEffect(() => {
    const handlePaste = async (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith('image/')) {
          const file = items[i].getAsFile();
          if (file) {
            const reader = new FileReader();
            reader.onload = async (ev) => {
              const dataUrl = ev.target?.result as string;
              if (dataUrl) {
                const analyzed = await analyzeReferenceImageDataUrl(
                  dataUrl,
                  'صورة ملصقة من الحافظة'
                );
                setReferenceImage({
                  ...analyzed,
                  strength: 70,
                  mode: 'style',
                });
                setIsRefStudioOpen(true);
                showToast('✨ تم لصق الصورة المرجعية واستخراج ألوانها تلقائياً!');
              }
            };
            reader.readAsDataURL(file);
          }
          break;
        }
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, []);

  // Helper to create a single model output object
  const createModelOutput = (
    model: AIModel,
    rawPrompt: string,
    ratio: AspectRatioId,
    refImg: ReferenceImageData | null,
    mType: MediaType,
    seedOverride?: number
  ): GeneratedMediaOutput => {
    const { width, height } = getDimensionsForRatio(ratio);
    const seed = seedOverride ?? Math.floor(100000 + Math.random() * 899999);
    const fullPromptEn = buildFullModelPrompt(rawPrompt, model, refImg);
    const liveUrl = buildZeroApiImageUrl(fullPromptEn, model, width, height, seed);
    const fallbackDataUrl = renderStudioProceduralArtwork(
      rawPrompt,
      model,
      width,
      height,
      seed,
      refImg
    );

    const speedJitter = (Math.random() - 0.5) * 0.6;
    const generationTimeSec = Math.max(1.4, model.avgSpeedSec + speedJitter);

    return {
      id: `out-${model.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      modelId: model.id,
      imageUrl: liveUrl,
      fallbackDataUrl,
      seed,
      width,
      height,
      generationTimeSec,
      status: 'ready',
      progress: 100,
      mediaType: mType,
      motionPreset: pickMotionPresetForModel(model.id, seed),
      promptUsedEn: fullPromptEn,
    };
  };

  // Pick 2 distinct random models for Blind Battle Mode
  const pickTwoRandomModels = (): [AIModel, AIModel] => {
    const shuffled = [...models].sort(() => Math.random() - 0.5);
    return [shuffled[0], shuffled[1] || shuffled[0]];
  };

  // Generate an initial showcase battle round on first mount so the canvas is immediately alive
  useEffect(() => {
    if (roundsHistory.length === 0) {
      const [mA, mB] = [INITIAL_AI_MODELS[0], INITIAL_AI_MODELS[1]];
      const defaultPrompt = QUICK_ARABIC_PROMPTS[0].promptAr;
      const baseSeed = 749201;
      const outA = createModelOutput(mA, defaultPrompt, '1:1', null, 'image', baseSeed);
      const outB = createModelOutput(mB, defaultPrompt, '1:1', null, 'image', baseSeed + 7);

      const initialRound: ArenaBattleRound = {
        id: `round-initial`,
        createdAt: new Date().toLocaleTimeString('ar-EG', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        mode: 'battle',
        mediaType: 'image',
        promptAr: defaultPrompt,
        enhancedPromptEn: translateAndEnhanceArabicPrompt(defaultPrompt),
        aspectRatio: '1:1',
        referenceImage: null,
        outputA: outA,
        outputB: outB,
        vote: null,
        revealed: false,
      };
      setRoundsHistory([initialRound]);
      setActiveRoundId(initialRound.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeRound =
    roundsHistory.find((r) => r.id === activeRoundId) || roundsHistory[0] || null;

  // Handle triggering a new Arena Generation!
  const handleGenerateArena = (customPrompt?: string, customMode?: ArenaMode) => {
    const targetPrompt = (customPrompt ?? promptAr).trim();
    if (!targetPrompt) {
      showToast('⚠️ يرجى كتابة وصف للصورة أو الفيديو أولاً');
      return;
    }

    const effectiveMode = customMode ?? arenaMode;
    const targetMode: 'battle' | 'side-by-side' | 'studio' =
      effectiveMode === 'leaderboard' ? 'battle' : effectiveMode;

    if (effectiveMode === 'leaderboard') {
      setArenaMode('battle');
    }

    const baseSeed = Math.floor(100000 + Math.random() * 890000);

    if (targetMode === 'studio') {
      const chosenModel =
        models.find((m) => m.id === studioModelId) || models[0];
      const outA = createModelOutput(
        chosenModel,
        targetPrompt,
        aspectRatio,
        referenceImage,
        mediaType,
        baseSeed
      );

      const newRound: ArenaBattleRound = {
        id: `round-${Date.now()}`,
        createdAt: new Date().toLocaleTimeString('ar-EG', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        mode: 'studio',
        mediaType,
        promptAr: targetPrompt,
        enhancedPromptEn: translateAndEnhanceArabicPrompt(targetPrompt),
        aspectRatio,
        referenceImage: referenceImage ? { ...referenceImage } : null,
        outputA: outA,
        vote: 'A',
        revealed: true,
      };

      setRoundsHistory((prev) => [newRound, ...prev.slice(0, 19)]);
      setActiveRoundId(newRound.id);
      return;
    }

    // Battle or Side-by-Side mode (2 models head-to-head)
    let modelA: AIModel;
    let modelB: AIModel;

    if (targetMode === 'battle') {
      [modelA, modelB] = pickTwoRandomModels();
    } else {
      modelA = models.find((m) => m.id === selectedModelAId) || models[0];
      modelB = models.find((m) => m.id === selectedModelBId) || models[1];
    }

    const outA = createModelOutput(
      modelA,
      targetPrompt,
      aspectRatio,
      referenceImage,
      mediaType,
      baseSeed
    );
    const outB = createModelOutput(
      modelB,
      targetPrompt,
      aspectRatio,
      referenceImage,
      mediaType,
      baseSeed + 19
    );

    const newRound: ArenaBattleRound = {
      id: `round-${Date.now()}`,
      createdAt: new Date().toLocaleTimeString('ar-EG', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      mode: targetMode,
      mediaType,
      promptAr: targetPrompt,
      enhancedPromptEn: translateAndEnhanceArabicPrompt(targetPrompt),
      aspectRatio,
      referenceImage: referenceImage ? { ...referenceImage } : null,
      outputA: outA,
      outputB: outB,
      vote: null,
      revealed: targetMode === 'side-by-side', // In side-by-side, models are visible; in blind battle, hidden until vote!
    };

    setRoundsHistory((prev) => [newRound, ...prev.slice(0, 19)]);
    setActiveRoundId(newRound.id);
    try {
      localStorage.setItem(
        STORAGE_HISTORY_KEY,
        JSON.stringify([newRound, ...roundsHistory.slice(0, 9)])
      );
    } catch {
      // ignore
    }
  };

  // Handle Voting in Battle or Side-by-Side Mode
  const handleVote = (choice: VoteChoice) => {
    if (!activeRound || !activeRound.outputB || activeRound.vote !== null) return;

    const modelA =
      models.find((m) => m.id === activeRound.outputA.modelId) || models[0];
    const modelB =
      models.find((m) => m.id === activeRound.outputB!.modelId) || models[1];

    const { deltaA, deltaB } = calculateEloDelta(modelA.elo, modelB.elo, choice);

    // Update Models ELO & Stats
    setModels((prevModels) =>
      prevModels.map((m) => {
        if (m.id === modelA.id) {
          return {
            ...m,
            elo: m.elo + deltaA,
            wins: choice === 'A' ? m.wins + 1 : m.wins,
            losses: choice === 'B' ? m.losses + 1 : m.losses,
            ties: choice === 'tie' ? m.ties + 1 : m.ties,
            totalVotes: m.totalVotes + 1,
          };
        }
        if (m.id === modelB.id) {
          return {
            ...m,
            elo: m.elo + deltaB,
            wins: choice === 'B' ? m.wins + 1 : m.wins,
            losses: choice === 'A' ? m.losses + 1 : m.losses,
            ties: choice === 'tie' ? m.ties + 1 : m.ties,
            totalVotes: m.totalVotes + 1,
          };
        }
        return m;
      })
    );

    // Update Round state to revealed + store vote
    setRoundsHistory((prev) =>
      prev.map((r) =>
        r.id === activeRound.id
          ? {
              ...r,
              vote: choice,
              revealed: true,
              eloDeltaA: deltaA,
              eloDeltaB: deltaB,
            }
          : r
      )
    );

    setTotalUserVotes((v) => v + 1);

    if (choice === 'A' || choice === 'B' || choice === 'tie') {
      try {
        confetti({
          particleCount: 45,
          spread: 60,
          origin: { y: 0.75 },
        });
      } catch {
        // ignore if confetti fails
      }
    }

    const winnerAnnouncement =
      choice === 'A'
        ? `🏆 فوز ${modelA.name} (+${deltaA} نقطة ELO)!`
        : choice === 'B'
        ? `🏆 فوز ${modelB.name} (+${deltaB} نقطة ELO)!`
        : choice === 'tie'
        ? `🤝 تعادل بين ${modelA.name} و ${modelB.name}!`
        : `تم تسجيل الملاحظة وكشف هوية النموذجين`;

    showToast(winnerAnnouncement);
  };

  // Pin any generated output as the new Reference Image!
  const handleUseOutputAsReference = async (imageUrl: string, title: string) => {
    const analyzed = await analyzeReferenceImageDataUrl(imageUrl, title);
    setReferenceImage({
      ...analyzed,
      strength: 70,
      mode: 'remix',
    });
    setIsRefStudioOpen(true);
    showToast('📌 تم تعيين الصورة كمرجع بصري للجولة القادمة!');
  };

  const getModelById = (id: string): AIModel => {
    return models.find((m) => m.id === id) || models[0];
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#09090B] bg-arena-grid text-[#FAFAFA] relative selection:bg-violet-500/30">
      {/* Subtle Ambient Top Spotlight */}
      <div className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-[750px] h-[260px] bg-violet-600/10 blur-[130px] rounded-full z-0" />

      {/* Toast Notification Pill */}
      {toastMessage && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-zinc-900/95 border border-violet-500/50 text-white text-xs sm:text-sm font-semibold shadow-2xl backdrop-blur-xl flex items-center gap-2 animate-bounce">
          <Sparkles className="w-4 h-4 text-violet-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* TOP NAVIGATION HEADER (56px-64px compact studio bar) */}
      <header className="sticky top-0 z-40 h-16 border-b border-white/[0.08] bg-[#09090B]/85 backdrop-blur-xl px-4 lg:px-8 flex items-center justify-between gap-3">
        {/* Brand Identity */}
        <div className="flex items-center gap-3">
          <div
            onClick={() => setArenaMode('battle')}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center shadow-[0_0_20px_rgba(139,92,246,0.4)] group-hover:scale-105 transition">
              <Swords className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display font-bold text-base sm:text-lg tracking-tight text-white">
                  ARENA<span className="text-violet-400">.AI</span>
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  بدون API • مجاني
                </span>
              </div>
              <p className="text-[10px] text-zinc-400 hidden sm:block">
                ساحة الذكاء الاصطناعي لتوليد الصور والفيديو مع الصور المرجعية
              </p>
            </div>
          </div>
        </div>

        {/* Center Segmented Mode Switcher */}
        <nav className="flex items-center p-1 rounded-xl bg-zinc-900/90 border border-white/[0.08] overflow-x-auto max-w-full">
          <button
            type="button"
            onClick={() => setArenaMode('battle')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
              arenaMode === 'battle'
                ? 'bg-violet-600 text-white shadow-md'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Swords className="w-3.5 h-3.5" />
            <span>المواجهة العمياء (Arena)</span>
          </button>

          <button
            type="button"
            onClick={() => setArenaMode('side-by-side')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
              arenaMode === 'side-by-side'
                ? 'bg-violet-600 text-white shadow-md'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            <span>مقارنة موديلات</span>
          </button>

          <button
            type="button"
            onClick={() => setArenaMode('studio')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
              arenaMode === 'studio'
                ? 'bg-violet-600 text-white shadow-md'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>الاستوديو الحر</span>
          </button>

          <button
            type="button"
            onClick={() => setArenaMode('leaderboard')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
              arenaMode === 'leaderboard'
                ? 'bg-violet-600 text-white shadow-md'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Trophy className="w-3.5 h-3.5 text-amber-400" />
            <span>التصنيف ({models.length})</span>
          </button>
        </nav>

        {/* Right Actions: GitHub / Vercel Guide */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsDeployModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-white/10 text-xs font-semibold transition cursor-pointer"
            title="خطوات الرفع على GitHub و Vercel بدون API"
          >
            <Rocket className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden md:inline">نشر GitHub & Vercel</span>
          </button>
        </div>
      </header>

      {/* MAIN WORKSPACE CONTENT */}
      {arenaMode === 'leaderboard' ? (
        <main className="flex-1 pb-28 relative z-10">
          <LeaderboardView
            models={models}
            totalUserVotes={totalUserVotes}
            onSelectModelForStudio={(modelId) => {
              setStudioModelId(modelId);
              setArenaMode('studio');
              showToast(`تم اختيار ${getModelById(modelId).name} في الاستوديو الحر`);
            }}
            onSelectModelForComparison={(modelId) => {
              setSelectedModelAId(modelId);
              const second = models.find((m) => m.id !== modelId) || models[0];
              setSelectedModelBId(second.id);
              setArenaMode('side-by-side');
              showToast(`تم تجهيز ${getModelById(modelId).name} للمقارنة المباشرة`);
            }}
            onResetLeaderboard={() => {
              setModels(INITIAL_AI_MODELS);
              setTotalUserVotes(0);
              localStorage.removeItem(STORAGE_MODELS_KEY);
              showToast('تمت إعادة ضبط نقاط التصنيف إلى الوضع الافتراضي');
            }}
          />
        </main>
      ) : (
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 pt-4 pb-12 flex flex-col justify-between gap-5 relative z-10">
          {/* Sub-Header Controls: Model Pickers for Side-by-Side or Studio Mode + Quick Inspiration Strip */}
          <div className="flex flex-col gap-3">
            {/* Mode Contextual Banner & Model Selector */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-[#121216]/90 border border-white/[0.08]">
              {arenaMode === 'battle' && (
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-violet-500/20 text-violet-300 border border-violet-500/30 font-bold">
                    <Swords className="w-3.5 h-3.5" />
                    وضع المواجهة العمياء (Blind Arena)
                  </span>
                  <span className="text-zinc-300">
                    يتم اختيار نموذجين عشوائياً وتوليد النتيجة بنفس الوصف والصورة المرجعية. صوّت للأفضل لكشف هويتهما!
                  </span>
                </div>
              )}

              {arenaMode === 'side-by-side' && (
                <div className="flex flex-wrap items-center gap-3 w-full justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-violet-300">النموذج أ:</span>
                    <select
                      value={selectedModelAId}
                      onChange={(e) => setSelectedModelAId(e.target.value)}
                      className="bg-zinc-900 text-white text-xs font-semibold px-3 py-1.5 rounded-xl border border-violet-500/40 focus:outline-none cursor-pointer"
                    >
                      {models.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name} (ELO {m.elo})
                        </option>
                      ))}
                    </select>
                  </div>

                  <span className="text-xs font-mono-tech font-bold text-zinc-500">VS</span>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-cyan-300">النموذج ب:</span>
                    <select
                      value={selectedModelBId}
                      onChange={(e) => setSelectedModelBId(e.target.value)}
                      className="bg-zinc-900 text-white text-xs font-semibold px-3 py-1.5 rounded-xl border border-cyan-500/40 focus:outline-none cursor-pointer"
                    >
                      {models.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name} (ELO {m.elo})
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleGenerateArena( undefined, 'side-by-side')}
                    className="px-3 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition cursor-pointer"
                  >
                    بدء المقارنة المباشرة ⚡
                  </button>
                </div>
              )}

              {arenaMode === 'studio' && (
                <div className="flex flex-wrap items-center justify-between gap-3 w-full">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-emerald-300">
                      اختر نموذج التوليد في الاستوديو:
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {models.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setStudioModelId(m.id)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                            studioModelId === m.id
                              ? 'bg-violet-600 text-white border-violet-400 shadow-sm'
                              : 'bg-zinc-900/90 text-zinc-400 hover:text-white border-white/10'
                          }`}
                        >
                          {m.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Quick status pills */}
              <div className="hidden xl:flex items-center gap-2 text-[11px] text-zinc-400">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-zinc-900 border border-white/5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  Zero-API Engine
                </span>
              </div>
            </div>

            {/* Quick Arabic Inspiration Prompts Bar */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              <span className="text-[11px] font-semibold text-zinc-400 shrink-0 flex items-center gap-1">
                <Compass className="w-3.5 h-3.5 text-violet-400" />
                أمثلة جاهزة:
              </span>
              {QUICK_ARABIC_PROMPTS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setPromptAr(item.promptAr);
                    setMediaType(item.recommendedMedia);
                    handleGenerateArena(item.promptAr);
                  }}
                  className="px-3 py-1 rounded-full bg-zinc-900/90 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-white/[0.08] hover:border-violet-500/40 text-xs whitespace-nowrap transition cursor-pointer flex items-center gap-1.5"
                >
                  <span>{item.labelAr}</span>
                  {item.recommendedMedia === 'video' && (
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-violet-500/20 text-violet-300">
                      فيديو
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* CENTER ARENA BATTLE STAGE */}
          {activeRound && (
            <div className="space-y-4">
              {/* Active Round Prompt & Reference Info Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-xl bg-zinc-900/60 border border-white/[0.06]">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <span className="px-2 py-0.5 rounded-md bg-violet-500/15 border border-violet-500/30 text-violet-300 text-[11px] font-semibold shrink-0">
                    الوصف الحالي
                  </span>
                  <p className="text-xs sm:text-sm text-zinc-100 font-medium truncate">
                    "{activeRound.promptAr}"
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {activeRound.referenceImage && (
                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-violet-950/60 border border-violet-500/40 text-xs text-violet-200">
                      <img
                        src={activeRound.referenceImage.url}
                        alt="ref"
                        className="w-4 h-4 rounded object-cover"
                      />
                      <span>مرجع ({activeRound.referenceImage.strength}%)</span>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => handleGenerateArena(activeRound.promptAr)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium transition cursor-pointer"
                    title="إعادة التوليد ببذرة عشوائية جديدة (New Seed)"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-cyan-400" />
                    <span>جولة جديدة</span>
                  </button>
                </div>
              </div>

              {/* Dual Battle Grid OR Single Studio Card */}
              {activeRound.mode === 'studio' || !activeRound.outputB ? (
                <div className="max-w-2xl mx-auto w-full">
                  <ArenaMediaCard
                    sideLabel={getModelById(activeRound.outputA.modelId).name}
                    sideCode="SINGLE"
                    output={activeRound.outputA}
                    model={getModelById(activeRound.outputA.modelId)}
                    isRevealed={true}
                    isWinner={false}
                    isTie={false}
                    aspectRatio={activeRound.aspectRatio}
                    referenceImage={activeRound.referenceImage}
                    onUseAsReference={handleUseOutputAsReference}
                    onOpenLightbox={(url, modelName, prompt) =>
                      setLightboxData({ url, modelName, promptAr: prompt })
                    }
                    promptAr={activeRound.promptAr}
                  />
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-5 items-start">
                  <ArenaMediaCard
                    sideLabel="النموذج أ (Model A)"
                    sideCode="A"
                    output={activeRound.outputA}
                    model={getModelById(activeRound.outputA.modelId)}
                    isRevealed={activeRound.revealed}
                    isWinner={activeRound.vote === 'A'}
                    isTie={activeRound.vote === 'tie'}
                    eloDelta={activeRound.eloDeltaA}
                    aspectRatio={activeRound.aspectRatio}
                    referenceImage={activeRound.referenceImage}
                    onUseAsReference={handleUseOutputAsReference}
                    onOpenLightbox={(url, modelName, prompt) =>
                      setLightboxData({ url, modelName, promptAr: prompt })
                    }
                    promptAr={activeRound.promptAr}
                    canVote={activeRound.vote === null}
                    onSelectVote={() => handleVote('A')}
                  />

                  <ArenaMediaCard
                    sideLabel="النموذج ب (Model B)"
                    sideCode="B"
                    output={activeRound.outputB}
                    model={getModelById(activeRound.outputB.modelId)}
                    isRevealed={activeRound.revealed}
                    isWinner={activeRound.vote === 'B'}
                    isTie={activeRound.vote === 'tie'}
                    eloDelta={activeRound.eloDeltaB}
                    aspectRatio={activeRound.aspectRatio}
                    referenceImage={activeRound.referenceImage}
                    onUseAsReference={handleUseOutputAsReference}
                    onOpenLightbox={(url, modelName, prompt) =>
                      setLightboxData({ url, modelName, promptAr: prompt })
                    }
                    promptAr={activeRound.promptAr}
                    canVote={activeRound.vote === null}
                    onSelectVote={() => handleVote('B')}
                  />
                </div>
              )}

              {/* TACTILE VOTING ACTION BAR (For Battle & Side-by-Side Rounds) */}
              {activeRound.outputB && (
                <div className="rounded-2xl bg-[#121216]/95 border border-white/10 p-3.5 sm:p-4 shadow-xl backdrop-blur-xl">
                  {activeRound.vote === null ? (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-zinc-200">
                        <Flame className="w-4 h-4 text-amber-400 shrink-0" />
                        <span>
                          أي النتيجتين أفضل في تمثيل الوصف{activeRound.referenceImage ? ' والصورة المرجعية' : ''}؟ صوّت لكشف الموديلات:
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:flex items-center gap-2 w-full sm:w-auto">
                        <button
                          type="button"
                          onClick={() => handleVote('A')}
                          className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs sm:text-sm font-bold shadow-lg shadow-violet-600/25 transition cursor-pointer"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>النموذج (أ) أفضل</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleVote('tie')}
                          className="flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-white/10 text-xs sm:text-sm font-semibold transition cursor-pointer"
                        >
                          <span>🤝 تعادل</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleVote('both_bad')}
                          className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-zinc-900 hover:bg-rose-950/60 text-zinc-400 hover:text-rose-300 border border-white/10 text-xs font-medium transition cursor-pointer"
                        >
                          <ThumbsDown className="w-3.5 h-3.5" />
                          <span>الاثنان سيئان</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleVote('B')}
                          className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs sm:text-sm font-bold shadow-lg shadow-cyan-600/25 transition cursor-pointer"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>النموذج (ب) أفضل</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold">
                          <Trophy className="w-3.5 h-3.5" />
                          تم كشف الهوية وتحديث التصنيف العالمي
                        </span>
                        <span className="text-zinc-300">
                          <strong>أ:</strong> {getModelById(activeRound.outputA.modelId).name} vs{' '}
                          <strong>ب:</strong> {getModelById(activeRound.outputB.modelId).name}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setArenaMode('leaderboard')}
                          className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold transition cursor-pointer"
                        >
                          عرض جدول الترتيب 🏆
                        </button>
                        <button
                          type="button"
                          onClick={() => handleGenerateArena()}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold shadow-lg transition cursor-pointer"
                        >
                          <Swords className="w-3.5 h-3.5" />
                          <span>مواجهة جديدة الآن ⚡</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* FLOATING PROMPT & REFERENCE IMAGE COMPOSER DOCK */}
          <div className="mt-2">
            {/* Expandable Reference Image Studio Drawer */}
            <ReferenceImageStudio
              referenceImage={referenceImage}
              onChangeReference={(ref) => setReferenceImage(ref)}
              onApplySuggestedPrompt={(suggested) => setPromptAr(suggested)}
              isOpen={isRefStudioOpen}
              onToggleOpen={() => setIsRefStudioOpen((o) => !o)}
            />

            {/* Main Unified Prompt Bar */}
            <div className="rounded-2xl bg-[#1A1A22]/90 border border-white/15 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.85)] backdrop-blur-2xl p-3 sm:p-4">
              {/* Top Controls Row inside Composer: Media Type (Image/Video), Reference Image Button, Aspect Ratio */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-white/[0.07]">
                <div className="flex flex-wrap items-center gap-2">
                  {/* Image vs Video Generator Toggle */}
                  <div className="inline-flex p-0.5 rounded-xl bg-zinc-950 border border-white/10">
                    <button
                      type="button"
                      onClick={() => setMediaType('image')}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                        mediaType === 'image'
                          ? 'bg-violet-600 text-white shadow'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>توليد صور</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setMediaType('video')}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                        mediaType === 'video'
                          ? 'bg-gradient-to-l from-violet-600 to-pink-600 text-white shadow'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      <Film className="w-3.5 h-3.5" />
                      <span>توليد فيديو سينمائي 🎬</span>
                    </button>
                  </div>

                  {/* Reference Image Studio Trigger Button */}
                  <button
                    type="button"
                    onClick={() => setIsRefStudioOpen((prev) => !prev)}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                      referenceImage
                        ? 'bg-violet-500/20 text-violet-200 border-violet-500/50 shadow-[0_0_15px_rgba(139,92,246,0.25)]'
                        : isRefStudioOpen
                        ? 'bg-zinc-800 text-white border-white/20'
                        : 'bg-zinc-900/90 hover:bg-zinc-800 text-zinc-200 border-white/10'
                    }`}
                  >
                    <ImagePlus className="w-4 h-4 text-violet-400" />
                    <span>
                      {referenceImage
                        ? `صورة مرجعية مفعلة (${referenceImage.strength}%)`
                        : 'إضافة صورة مرجعية (Reference Image)'}
                    </span>
                    {!referenceImage && (
                      <span className="px-1.5 py-0.2 rounded bg-violet-500/20 text-violet-300 text-[10px]">
                        سهل وسريع
                      </span>
                    )}
                  </button>

                  {/* Quick 1-click Reference Preset button if no reference is selected yet */}
                  {!referenceImage && !isRefStudioOpen && (
                    <button
                      type="button"
                      onClick={() => {
                        const preset = PRESET_REFERENCE_IMAGES[0];
                        setReferenceImage({
                          id: preset.id,
                          url: preset.url,
                          name: preset.titleAr,
                          dominantColors: preset.dominantColors,
                          moodAr: preset.moodAr,
                          visualTagsEn: preset.visualTagsEn,
                          strength: 70,
                          mode: 'style',
                        });
                        setIsRefStudioOpen(true);
                        showToast('✨ تم تفعيل صورة مرجعية جاهزة! يمكنك تغييرها أو رفع صورتك.');
                      }}
                      className="hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-zinc-900/60 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 border border-white/5 text-[11px] transition cursor-pointer"
                    >
                      <Layers className="w-3.5 h-3.5 text-amber-400" />
                      <span>تجربة مرجع جاهز</span>
                    </button>
                  )}
                </div>

                {/* Aspect Ratio Selector */}
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] text-zinc-400 hidden sm:inline ml-1">
                    الأبعاد:
                  </span>
                  {ASPECT_RATIOS.map((ar) => (
                    <button
                      key={ar.id}
                      type="button"
                      onClick={() => setAspectRatio(ar.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-mono-tech font-semibold border transition cursor-pointer ${
                        aspectRatio === ar.id
                          ? 'bg-zinc-800 text-white border-violet-500/60'
                          : 'bg-zinc-950/60 text-zinc-400 hover:text-zinc-200 border-white/5'
                      }`}
                      title={ar.labelAr}
                    >
                      {ar.id}
                    </button>
                  ))}
                </div>
              </div>

              {/* Prompt Input + Generate CTA */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <div className="relative flex-1">
                  <textarea
                    rows={2}
                    value={promptAr}
                    onChange={(e) => setPromptAr(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleGenerateArena();
                      }
                    }}
                    placeholder="اكتب وصف الصورة أو الفيديو بالعربية أو الإنجليزية... (مثال: رائد فضاء في مدينة مستقبلية مضيئة بألوان النيون)"
                    className="w-full rounded-xl bg-zinc-950/90 border border-white/10 focus:border-violet-500/70 focus:outline-none px-4 py-3 text-xs sm:text-sm text-white placeholder-zinc-500 resize-none leading-relaxed"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => handleGenerateArena()}
                  className="sm:w-48 py-3.5 px-5 rounded-xl bg-gradient-to-l from-violet-600 via-violet-500 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold text-sm shadow-[0_0_30px_rgba(139,92,246,0.4)] hover:shadow-[0_0_40px_rgba(139,92,246,0.65)] transition flex items-center justify-center gap-2 cursor-pointer shrink-0"
                >
                  <Zap className="w-4 h-4 fill-current" />
                  <span>
                    {arenaMode === 'battle'
                      ? 'بدء المواجهة ⚡'
                      : arenaMode === 'side-by-side'
                      ? 'مقارنة الموديلين ⚡'
                      : mediaType === 'video'
                      ? 'توليد الفيديو 🎬'
                      : 'توليد الصورة ✨'}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* RECENT ARENA ROUNDS HISTORY STRIP */}
          {roundsHistory.length > 1 && (
            <div className="pt-2 border-t border-white/[0.06]">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-bold text-zinc-400 flex items-center gap-1.5">
                  <History className="w-3.5 h-3.5 text-violet-400" />
                  سجل جولاتك السابقة في الأرينا ({roundsHistory.length}):
                </span>
              </div>
              <div className="flex items-center gap-2.5 overflow-x-auto pb-2">
                {roundsHistory.map((item) => {
                  const isCurrent = item.id === activeRound?.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveRoundId(item.id)}
                      className={`group flex items-center gap-2.5 p-2 rounded-xl border text-right transition shrink-0 cursor-pointer max-w-[240px] ${
                        isCurrent
                          ? 'bg-violet-600/15 border-violet-500/50 text-white'
                          : 'bg-[#121216] hover:bg-zinc-900 border-white/10 text-zinc-400'
                      }`}
                    >
                      <img
                        src={item.outputA.fallbackDataUrl || item.outputA.imageUrl}
                        alt={item.promptAr}
                        className="w-10 h-10 rounded-lg object-cover shrink-0 border border-white/10"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-zinc-200 truncate">
                          {item.promptAr}
                        </p>
                        <div className="flex items-center gap-1.5 text-[10px] text-zinc-500 mt-0.5">
                          <span>{item.createdAt}</span>
                          <span>•</span>
                          <span>
                            {item.mode === 'battle'
                              ? 'مواجهة'
                              : item.mode === 'side-by-side'
                              ? 'مقارنة'
                              : 'استوديو'}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </main>
      )}

      {/* FULLSCREEN IMAGE LIGHTBOX MODAL */}
      {lightboxData && (
        <div
          onClick={() => setLightboxData(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full rounded-2xl bg-[#121216] border border-white/15 overflow-hidden shadow-2xl"
          >
            <div className="flex items-center justify-between px-5 py-3.5 bg-zinc-950 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Maximize2 className="w-4 h-4 text-violet-400" />
                <span className="font-display font-bold text-sm text-white">
                  {lightboxData.modelName}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={lightboxData.url}
                  download={`arena-ai-${Date.now()}.jpg`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>تحميل بالحجم الكامل</span>
                </a>
                <button
                  type="button"
                  onClick={() => setLightboxData(null)}
                  className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="max-h-[75vh] flex items-center justify-center bg-black p-2">
              <img
                src={lightboxData.url}
                alt={lightboxData.promptAr}
                className="max-h-[72vh] w-auto object-contain rounded-lg"
              />
            </div>
            <div className="px-5 py-3 bg-zinc-950 border-t border-white/10 text-xs text-zinc-300">
              {lightboxData.promptAr}
            </div>
          </div>
        </div>
      )}

      {/* GITHUB & VERCEL ZERO-API DEPLOYMENT MODAL */}
      <DeployGuideModal
        isOpen={isDeployModalOpen}
        onClose={() => setIsDeployModalOpen(false)}
      />
    </div>
  );
}
export default App;
