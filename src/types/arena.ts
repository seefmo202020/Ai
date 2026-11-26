export type ArenaMode = 'battle' | 'side-by-side' | 'studio' | 'leaderboard';

export type MediaType = 'image' | 'video';

export type ReferenceMode = 'style' | 'structure' | 'color' | 'remix';

export type AspectRatioId = '1:1' | '16:9' | '9:16' | '4:3';

export interface AspectRatioConfig {
  id: AspectRatioId;
  labelAr: string;
  labelEn: string;
  width: number;
  height: number;
  iconRatio: string;
}

export interface AIModel {
  id: string;
  name: string;
  version: string;
  provider: string;
  elo: number;
  wins: number;
  losses: number;
  ties: number;
  totalVotes: number;
  avgSpeedSec: number;
  engineParam: string; // e.g., 'flux', 'flux-realism', 'flux-anime', 'flux-3d', 'turbo'
  styleModifierEn: string;
  descriptionAr: string;
  badgeAr: string;
  strengthsAr: string[];
  accentColor: string;
  supportsVideo: boolean;
  supportsReference: boolean;
  isFreeZeroApi: boolean;
  visualFilter?: {
    contrast: number;
    saturation: number;
    warmth: number;
    vignette: number;
    grain: number;
  };
}

export interface ReferenceImageData {
  id: string;
  url: string;
  name: string;
  dominantColors: string[];
  moodAr: string;
  visualTagsEn: string;
  strength: number; // 15 to 95
  mode: ReferenceMode;
}

export interface PresetReferenceItem {
  id: string;
  titleAr: string;
  categoryAr: string;
  url: string;
  dominantColors: string[];
  moodAr: string;
  visualTagsEn: string;
  suggestedPromptAr: string;
}

export type VideoMotionPreset = 'cinematic-pan' | 'depth-zoom' | 'cyber-particles' | 'dreamy-float';

export interface GeneratedMediaOutput {
  id: string;
  modelId: string;
  imageUrl: string;
  fallbackDataUrl?: string;
  seed: number;
  width: number;
  height: number;
  generationTimeSec: number;
  status: 'loading' | 'ready' | 'error';
  progress: number;
  mediaType: MediaType;
  motionPreset: VideoMotionPreset;
  promptUsedEn: string;
}

export type VoteChoice = 'A' | 'B' | 'tie' | 'both_bad';

export interface ArenaBattleRound {
  id: string;
  createdAt: string;
  mode: 'battle' | 'side-by-side' | 'studio';
  mediaType: MediaType;
  promptAr: string;
  enhancedPromptEn: string;
  aspectRatio: AspectRatioId;
  referenceImage: ReferenceImageData | null;
  outputA: GeneratedMediaOutput;
  outputB?: GeneratedMediaOutput;
  vote: VoteChoice | null;
  revealed: boolean;
  eloDeltaA?: number;
  eloDeltaB?: number;
}
