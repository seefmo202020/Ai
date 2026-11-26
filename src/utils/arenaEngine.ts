import {
  AIModel,
  AspectRatioId,
  ReferenceImageData,
  VideoMotionPreset,
  VoteChoice,
} from '../types/arena';
import { ASPECT_RATIOS, REFERENCE_MODES } from '../data/modelsAndPresets';

// Comprehensive Arabic-to-English visual dictionary for accurate zero-API Arabic prompt translation
const ARABIC_VISUAL_DICTIONARY: Array<{ keywords: string[]; en: string }> = [
  { keywords: ['مدينة', 'مدينه', 'القاهرة', 'دبي', 'الرياض', 'شارع'], en: 'futuristic metropolis cityscape architectural boulevard' },
  { keywords: ['عربي', 'عربية', 'إسلامي', 'زخارف', 'شرقي'], en: 'intricate Neo-Arabian geometric architectural arches and ornate patterns' },
  { keywords: ['مستقبل', 'مستقبلية', '2090', 'خيال علمي', 'سايبربانك'], en: 'futuristic sci-fi cyberpunk 2090 high-tech neon atmosphere' },
  { keywords: ['غروب', 'شروق', 'شمس', 'ذهبي', 'ذهبية'], en: 'breathtaking golden hour sunset warm sunbeams dramatic sky' },
  { keywords: ['ليل', 'ليلاً', 'ليلي', 'ظلام', 'نجوم', 'قمر'], en: 'cinematic night scene starry sky glowing moonlight deep shadows' },
  { keywords: ['مطر', 'ماطر', 'تحت المطر', 'مبلل', 'انعكاس'], en: 'rainy night wet asphalt mirror reflections glowing neon puddles' },
  { keywords: ['أسد', 'اسد', 'ملك الغابة'], en: 'majestic regal lion with detailed mane and intense glowing eyes' },
  { keywords: ['قط', 'قطة', 'هره', 'قطط'], en: 'adorable detailed cat with expressive eyes and soft fur' },
  { keywords: ['حصان', 'خيل', 'فرس'], en: 'noble Arabian stallion horse galloping with flowing mane' },
  { keywords: ['صقر', 'نسر', 'طيور', 'طائر'], en: 'majestic falcon bird in mid-flight detailed feathers' },
  { keywords: ['ذهب', 'ذهبي', 'الذهب', 'مذهب'], en: 'molten liquid gold and metallic ornate gold accents' },
  { keywords: ['كريستال', 'ألماس', 'زجاج', 'شفاف'], en: 'translucent black crystal refractive glass and diamond facets' },
  { keywords: ['قهوة', 'إسبريسو', 'فنجان', 'كوب', 'بن'], en: 'artisan luxury espresso coffee cup with rising aromatic steam and roasted coffee beans' },
  { keywords: ['عطر', 'زجاجة عطر', 'فاخر', 'ملكي'], en: 'luxury haute-couture glass perfume bottle on dark marble podium with water droplets' },
  { keywords: ['رائد فضاء', 'فضاء', 'كوكب', 'مجرة'], en: 'futuristic astronaut in detailed spacesuit with reflective visor in cosmic environment' },
  { keywords: ['غابة', 'أشجار', 'نباتات', 'طبيعة'], en: 'lush mystical forest with bioluminescent glowing flora and volumetric mist' },
  { keywords: ['سيارة', 'سياره', 'رياضية', 'خارقة', 'سباق'], en: 'sleek matte-black hypercar sports car with aerodynamic carbon fiber body and LED taillights' },
  { keywords: ['قلعة', 'قصر', 'حصن'], en: 'grand majestic fantasy castle palace with soaring towers' },
  { keywords: ['سحاب', 'غيوم', 'سماء'], en: 'sea of fluffy illuminated clouds and dramatic sky horizon' },
  { keywords: ['شلال', 'ماء', 'بحر', 'محيط', 'أمواج'], en: 'crystal clear cascading waterfalls and turquoise ocean waves' },
  { keywords: ['أنمي', 'انمي', 'كرتون', 'مانجا'], en: 'high-budget Japanese anime movie aesthetic Makoto Shinkai style' },
  { keywords: ['ساموراي', 'محارب', 'فارس', 'سيف'], en: 'armored samurai warrior holding a glowing katana sword on mountain peak' },
  { keywords: ['بورتريه', 'وجه', 'شخص', 'رجل', 'امرأة', 'فتاة'], en: 'expressive close-up studio portrait with intricate eye details and cinematic rim lighting' },
  { keywords: ['غرفة', 'مكتب', 'مبرمج', 'تصميم', 'داخلي'], en: 'cozy modern designer & developer studio room interior with glowing monitors and warm ambient LED lighting' },
  { keywords: ['ثلاثي الأبعاد', '3d', 'مجسم', 'مصغر'], en: '3D isometric miniature render Octane Cinema4D style soft materials' },
  { keywords: ['صحراء', 'رمال', 'كثبان'], en: 'vast sweeping Arabian desert sand dunes under warm horizon' },
  { keywords: ['نار', 'لهب', 'بركان', 'دخان'], en: 'dynamic glowing fire embers and volumetric smoke swirls' },
  { keywords: ['ثلج', 'جليد', 'شتاء'], en: 'frosty winter wonderland with sparkling snow crystals and icy blue light' },
  { keywords: ['روبوت', 'آلي', 'ذكاء اصطناعي'], en: 'sleek humanoid futuristic AI android robot with glowing optical sensors' },
];

export function translateAndEnhanceArabicPrompt(promptText: string): string {
  const trimmed = promptText.trim();
  if (!trimmed) {
    return 'futuristic cinematic digital artwork, studio lighting, 8k resolution';
  }

  // Check if prompt contains Arabic characters
  const hasArabic = /[\u0600-\u06FF]/.test(trimmed);
  if (!hasArabic) {
    return trimmed;
  }

  const matchedPhrases: string[] = [];
  for (const entry of ARABIC_VISUAL_DICTIONARY) {
    if (entry.keywords.some((kw) => trimmed.includes(kw))) {
      matchedPhrases.push(entry.en);
    }
  }

  // Keep any English words/numbers that were in the Arabic prompt
  const englishTokens = trimmed.match(/[a-zA-Z0-9]+/g)?.join(' ') || '';

  if (matchedPhrases.length > 0) {
    return `${matchedPhrases.join(', ')}${englishTokens ? `, ${englishTokens}` : ''}`;
  }

  // Fallback general artistic translation when custom Arabic words are used
  return `high-concept visual art of (${trimmed}), breathtaking composition, dramatic lighting, ultra-detailed 8k studio masterpiece`;
}

export function buildFullModelPrompt(
  rawPrompt: string,
  model: AIModel,
  referenceImage: ReferenceImageData | null
): string {
  const baseVisualEn = translateAndEnhanceArabicPrompt(rawPrompt);

  let refConditioning = '';
  if (referenceImage) {
    const modeObj =
      REFERENCE_MODES.find((m) => m.id === referenceImage.mode) || REFERENCE_MODES[0];
    const weightDescriptor =
      referenceImage.strength >= 75
        ? 'heavily guided by reference image (high fidelity 85% weight):'
        : referenceImage.strength >= 45
        ? 'balanced reference conditioning (60% weight):'
        : 'subtle inspiration from reference image (30% weight):';

    const colorHexList = referenceImage.dominantColors.slice(0, 4).join(', ');
    refConditioning = `, ${weightDescriptor}${modeObj.promptPrefixEn}[${referenceImage.visualTagsEn}, dominant color palette: ${colorHexList}]`;
  }

  return `${baseVisualEn}${refConditioning}, ${model.styleModifierEn}`;
}

export function getDimensionsForRatio(ratioId: AspectRatioId): { width: number; height: number } {
  const found = ASPECT_RATIOS.find((r) => r.id === ratioId);
  return found ? { width: found.width, height: found.height } : { width: 1024, height: 1024 };
}

export function pickMotionPresetForModel(modelId: string, seed: number): VideoMotionPreset {
  const presets: VideoMotionPreset[] = [
    'cinematic-pan',
    'depth-zoom',
    'cyber-particles',
    'dreamy-float',
  ];
  const idx = Math.abs(seed + modelId.length) % presets.length;
  return presets[idx];
}

export function buildZeroApiImageUrl(
  enhancedPromptEn: string,
  model: AIModel,
  width: number,
  height: number,
  seed: number
): string {
  const cleanPrompt = enhancedPromptEn.slice(0, 480);
  const encoded = encodeURIComponent(cleanPrompt);
  const modelParam = encodeURIComponent(model.engineParam || 'flux');
  return `https://image.pollinations.ai/prompt/${encoded}?width=${width}&height=${height}&seed=${seed}&model=${modelParam}&nologo=true&enhance=true`;
}

// Analyze any uploaded or pasted Reference Image in the browser using HTML5 Canvas (Zero API!)
export async function analyzeReferenceImageDataUrl(
  dataUrl: string,
  fileName: string
): Promise<Omit<ReferenceImageData, 'strength' | 'mode'>> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const sampleSize = 64;
        canvas.width = sampleSize;
        canvas.height = sampleSize;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('No 2d context');

        ctx.drawImage(img, 0, 0, sampleSize, sampleSize);
        const imageData = ctx.getImageData(0, 0, sampleSize, sampleSize).data;

        const colorBuckets: Record<string, { count: number; r: number; g: number; b: number }> = {};
        let totalLum = 0;
        let warmCount = 0;
        let coolCount = 0;
        let highSatCount = 0;
        const pixelCount = sampleSize * sampleSize;

        for (let i = 0; i < imageData.length; i += 16) {
          const r = imageData[i];
          const g = imageData[i + 1];
          const b = imageData[i + 2];

          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          totalLum += lum;

          if (r > b + 25) warmCount++;
          if (b > r + 25) coolCount++;

          const maxC = Math.max(r, g, b);
          const minC = Math.min(r, g, b);
          if (maxC - minC > 75) highSatCount++;

          // Quantize RGB into buckets
          const qr = Math.round(r / 36) * 36;
          const qg = Math.round(g / 36) * 36;
          const qb = Math.round(b / 36) * 36;
          const key = `${qr},${qg},${qb}`;
          if (!colorBuckets[key]) {
            colorBuckets[key] = { count: 0, r: qr, g: qg, b: qb };
          }
          colorBuckets[key].count++;
        }

        const sortedColors = Object.values(colorBuckets)
          .sort((a, b) => b.count - a.count)
          .slice(0, 5)
          .map((c) => {
            const toHex = (n: number) => Math.min(255, Math.max(0, n)).toString(16).padStart(2, '0');
            return `#${toHex(c.r)}${toHex(c.g)}${toHex(c.b)}`.toUpperCase();
          });

        const avgLum = totalLum / (pixelCount / 4);
        const isDark = avgLum < 95;
        const isBright = avgLum > 175;
        const isWarm = warmCount > coolCount * 1.25;
        const isCool = coolCount > warmCount * 1.25;
        const isVibrant = highSatCount > (pixelCount / 4) * 0.3;

        const moodPartsAr: string[] = [];
        const tagPartsEn: string[] = [];

        if (isDark) {
          moodPartsAr.push('إضاءة داكنة درامية');
          tagPartsEn.push('dramatic low-key dark atmospheric lighting, deep shadows');
        } else if (isBright) {
          moodPartsAr.push('إضاءة ساطعة ومشرقة');
          tagPartsEn.push('high-key bright airy illumination, soft studio light');
        } else {
          moodPartsAr.push('توازن إضاءة سينمائي');
          tagPartsEn.push('balanced cinematic mid-tone lighting');
        }

        if (isWarm) {
          moodPartsAr.push('نغمات دافئة ذهبية');
          tagPartsEn.push('warm golden and amber color temperature');
        } else if (isCool) {
          moodPartsAr.push('نغمات باردة عصرية');
          tagPartsEn.push('cool cyan, indigo, and sleek modern color temperature');
        }

        if (isVibrant) {
          moodPartsAr.push('تشبع لوني حيوي');
          tagPartsEn.push('vibrant rich chromatic saturation');
        }

        resolve({
          id: `ref-${Date.now()}`,
          url: dataUrl,
          name: fileName || 'صورة مرجعية مرفوعة',
          dominantColors: sortedColors.length >= 3 ? sortedColors : ['#8B5CF6', '#EC4899', '#06B6D4', '#18181B'],
          moodAr: moodPartsAr.join(' • '),
          visualTagsEn: tagPartsEn.join(', '),
        });
      } catch {
        resolve({
          id: `ref-${Date.now()}`,
          url: dataUrl,
          name: fileName || 'صورة مرجعية',
          dominantColors: ['#8B5CF6', '#EC4899', '#06B6D4', '#10B981', '#18181B'],
          moodAr: 'مرجع بصري مخصص',
          visualTagsEn: 'custom reference visual composition, studio color grading, balanced lighting',
        });
      }
    };
    img.onerror = () => {
      resolve({
        id: `ref-${Date.now()}`,
        url: dataUrl,
        name: fileName || 'صورة مرجعية',
        dominantColors: ['#8B5CF6', '#EC4899', '#06B6D4', '#10B981'],
        moodAr: 'مرجع بصري مخصص',
        visualTagsEn: 'custom reference visual style and lighting',
      });
    };
    img.src = dataUrl;
  });
}

// Procedural high-resolution studio artwork generator (100% offline/instant fallback & Reference Blender)
export function renderStudioProceduralArtwork(
  promptAr: string,
  model: AIModel,
  width: number,
  height: number,
  seed: number,
  referenceImage: ReferenceImageData | null
): string {
  const canvas = document.createElement('canvas');
  const w = Math.min(width, 960);
  const h = Math.min(height, 960);
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Seeded pseudo-random helper
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  // Pick palette from Reference Image if present, or model signature palette
  const palette =
    referenceImage && referenceImage.dominantColors.length >= 3
      ? referenceImage.dominantColors
      : [model.accentColor, '#1E1B4B', '#09090B', '#EC4899', '#06B6D4'];

  // Background gradient
  const bgGrad = ctx.createLinearGradient(0, 0, w, h);
  bgGrad.addColorStop(0, '#09090B');
  bgGrad.addColorStop(0.5, palette[1] || '#18181B');
  bgGrad.addColorStop(1, palette[0] || model.accentColor);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // Atmospheric glowing orbs & light beams
  for (let i = 0; i < 6; i++) {
    const cx = rand() * w;
    const cy = rand() * h;
    const radius = (0.2 + rand() * 0.45) * Math.min(w, h);
    const orbGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    const col = palette[i % palette.length] || model.accentColor;
    orbGrad.addColorStop(0, `${col}AA`);
    orbGrad.addColorStop(0.5, `${col}33`);
    orbGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = orbGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  // Horizon & geometric architectural depth
  const horizonY = h * (0.58 + (rand() - 0.5) * 0.12);

  // Central focal sun/portal/subject silhouette
  const focalX = w * (0.38 + rand() * 0.24);
  const focalY = horizonY - h * 0.12;
  const focalR = Math.min(w, h) * (0.16 + rand() * 0.08);

  const sunGrad = ctx.createRadialGradient(focalX, focalY, focalR * 0.1, focalX, focalY, focalR * 1.4);
  sunGrad.addColorStop(0, '#FFFFFF');
  sunGrad.addColorStop(0.35, palette[0] || model.accentColor);
  sunGrad.addColorStop(1, 'transparent');
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(focalX, focalY, focalR * 1.4, 0, Math.PI * 2);
  ctx.fill();

  // Foreground stylized terrain / cityscape / 3D structure
  ctx.fillStyle = '#09090B';
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, horizonY);
  const segments = 14;
  for (let i = 1; i <= segments; i++) {
    const x = (w / segments) * i;
    const yOffset = Math.sin(i * 1.5 + seed) * (h * 0.06) + (rand() - 0.5) * (h * 0.04);
    ctx.lineTo(x, horizonY + yOffset);
  }
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  // Reflective grid lines on foreground floor
  ctx.strokeStyle = `${palette[0] || model.accentColor}44`;
  ctx.lineWidth = 1.5;
  for (let i = -6; i <= 6; i++) {
    ctx.beginPath();
    ctx.moveTo(focalX, horizonY);
    ctx.lineTo(focalX + i * (w * 0.18), h);
    ctx.stroke();
  }

  // Crisp studio metadata watermark in corner
  ctx.fillStyle = 'rgba(9, 9, 11, 0.72)';
  ctx.fillRect(20, h - 68, w - 40, 48);
  ctx.strokeStyle = `${model.accentColor}66`;
  ctx.strokeRect(20, h - 68, w - 40, 48);

  ctx.fillStyle = '#FAFAFA';
  ctx.font = 'bold 14px "Space Grotesk", sans-serif';
  const shortPrompt = promptAr.slice(0, 42);
  ctx.fillText(`${model.name} • #${seed} • ${shortPrompt}`, 36, h - 38);

  return canvas.toDataURL('image/jpeg', 0.92);
}

// Official Elo Rating Calculator (K-factor = 32)
export function calculateEloDelta(
  ratingA: number,
  ratingB: number,
  vote: VoteChoice
): { deltaA: number; deltaB: number } {
  if (vote === 'both_bad') {
    return { deltaA: -4, deltaB: -4 };
  }

  const K = 32;
  const expectedA = 1 / (1 + Math.pow(10, (ratingB - ratingA) / 400));
  const expectedB = 1 / (1 + Math.pow(10, (ratingA - ratingB) / 400));

  let scoreA = 0.5;
  let scoreB = 0.5;
  if (vote === 'A') {
    scoreA = 1;
    scoreB = 0;
  } else if (vote === 'B') {
    scoreA = 0;
    scoreB = 1;
  }

  const deltaA = Math.round(K * (scoreA - expectedA));
  const deltaB = Math.round(K * (scoreB - expectedB));

  return { deltaA, deltaB };
}
