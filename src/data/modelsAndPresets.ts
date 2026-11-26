import {
  AIModel,
  AspectRatioConfig,
  PresetReferenceItem,
  ReferenceMode,
} from '../types/arena';

export const INITIAL_AI_MODELS: AIModel[] = [
  {
    id: 'flux-1-pro',
    name: 'FLUX.1 Pro Ultra',
    version: 'v1.1-pro',
    provider: 'Black Forest Labs',
    elo: 1286,
    wins: 412,
    losses: 148,
    ties: 45,
    totalVotes: 605,
    avgSpeedSec: 3.2,
    engineParam: 'flux',
    styleModifierEn:
      'masterpiece, ultra-detailed 8k resolution, shot on Hasselblad H6D-100c, cinematic studio lighting, razor-sharp focus, natural color grading, photorealistic textures',
    descriptionAr: 'الأقوى عالمياً في الواقعية الفوتوغرافية وفهم الأوامر المعقدة وتفاصيل الإضاءة الدقيقة.',
    badgeAr: 'المتصدر #1 🏆',
    strengthsAr: ['واقعية فائقة', 'إضاءة سينمائية', 'دقة التفاصيل'],
    accentColor: '#8B5CF6',
    supportsVideo: true,
    supportsReference: true,
    isFreeZeroApi: true,
    visualFilter: {
      contrast: 1.08,
      saturation: 1.05,
      warmth: 2,
      vignette: 0.15,
      grain: 0.02,
    },
  },
  {
    id: 'midjourney-v6-style',
    name: 'Midjourney v6.1 Aesthetic',
    version: 'v6.1-tuned',
    provider: 'MJ Aesthetic Engine',
    elo: 1278,
    wins: 398,
    losses: 159,
    ties: 52,
    totalVotes: 609,
    avgVotes: 609,
    avgSpeedSec: 3.5,
    engineParam: 'flux',
    styleModifierEn:
      'Midjourney v6.1 style, dramatic chiaroscuro lighting, editorial photography, rich atmospheric depth, award-winning composition, filmic color palette, volumetric fog, 35mm anamorphic lens',
    descriptionAr: 'يتميز بالحس الفني العالي، التكوين الدرامي، والألوان السينمائية الساحرة في كل لقطة.',
    badgeAr: 'طابع فني سحري ✨',
    strengthsAr: ['تكوين درامي', 'ألوان سينمائية', 'خيال إبداعي'],
    accentColor: '#EC4899',
    supportsVideo: true,
    supportsReference: true,
    isFreeZeroApi: true,
    visualFilter: {
      contrast: 1.14,
      saturation: 1.12,
      warmth: 8,
      vignette: 0.28,
      grain: 0.04,
    },
  } as AIModel,
  {
    id: 'recraft-v3-redpanda',
    name: 'Recraft V3 (Red_Panda)',
    version: 'v3.0',
    provider: 'Recraft AI',
    elo: 1264,
    wins: 345,
    losses: 162,
    ties: 38,
    totalVotes: 545,
    avgSpeedSec: 2.9,
    engineParam: 'flux',
    styleModifierEn:
      'Recraft V3 commercial studio style, ultra-clean aesthetic, commercial product design, crisp edges, balanced studio key light, modern minimal luxury, high dynamic range',
    descriptionAr: 'النموذج الشهير بلقب Red_Panda، متفوق في التصميم الإعلاني، المنتجات، والصور العصرية النظيفة.',
    badgeAr: 'تصميم وإعلانات 🎯',
    strengthsAr: ['صور المنتجات', 'تناسق لوني', 'حواف فائقة النقاء'],
    accentColor: '#F59E0B',
    supportsVideo: true,
    supportsReference: true,
    isFreeZeroApi: true,
    visualFilter: {
      contrast: 1.06,
      saturation: 1.15,
      warmth: -3,
      vignette: 0.08,
      grain: 0,
    },
  },
  {
    id: 'flux-realism-hd',
    name: 'FLUX Realism Studio',
    version: 'v2.0-real',
    provider: 'BFL Realism',
    elo: 1251,
    wins: 310,
    losses: 170,
    ties: 41,
    totalVotes: 521,
    avgSpeedSec: 3.1,
    engineParam: 'flux-realism',
    styleModifierEn:
      'raw candid photography, shot on Sony A7R V 85mm f/1.4 GM lens, authentic skin texture, natural daylight, zero artificial smoothing, documentary realism, shallow depth of field',
    descriptionAr: 'مخصص للصور الحقيقية تماماً (البورتريه، الطبيعة، واللقطات الواقعية بعدسة 85mm).',
    badgeAr: 'كاميرا حقيقية 📷',
    strengthsAr: ['بورتريه طبيعي', 'عدسة 85mm', 'ملمس حقيقي'],
    accentColor: '#10B981',
    supportsVideo: true,
    supportsReference: true,
    isFreeZeroApi: true,
    visualFilter: {
      contrast: 1.04,
      saturation: 0.98,
      warmth: 4,
      vignette: 0.12,
      grain: 0.03,
    },
  },
  {
    id: 'ideogram-v2-creative',
    name: 'Ideogram 2.0 Graphic',
    version: 'v2.0',
    provider: 'Ideogram Tuned',
    elo: 1239,
    wins: 284,
    losses: 185,
    ties: 36,
    totalVotes: 505,
    avgSpeedSec: 2.8,
    engineParam: 'flux',
    styleModifierEn:
      'Ideogram 2.0 graphic illustration and poster design, bold graphic composition, vibrant studio palette, vector clarity, modern typography layout aesthetic, concept art',
    descriptionAr: 'ممتاز للبوسترات، الشعارات البصرية، الأغلفة الفنية، والتصاميم الإبداعية الجريئة.',
    badgeAr: 'جرافيك وبوسترات 🎨',
    strengthsAr: ['تصميم بوسترات', 'ألوان جريئة', 'تخطيط بصري'],
    accentColor: '#06B6D4',
    supportsVideo: true,
    supportsReference: true,
    isFreeZeroApi: true,
    visualFilter: {
      contrast: 1.12,
      saturation: 1.2,
      warmth: 0,
      vignette: 0.05,
      grain: 0,
    },
  },
  {
    id: 'niji-anime-v6',
    name: 'Niji Anime V6 XL',
    version: 'v6.0-anime',
    provider: 'Niji / Anime Studio',
    elo: 1222,
    wins: 265,
    losses: 192,
    ties: 30,
    totalVotes: 487,
    avgSpeedSec: 2.6,
    engineParam: 'flux-anime',
    styleModifierEn:
      'Makoto Shinkai and Ufotable anime masterpiece, vibrant cel-shaded lighting, breathtaking sky and reflections, expressive anime character illustration, 4k anime key visual',
    descriptionAr: 'محرك متخصص في رسوم الأنمي الياباني، مشاهد الخيال، والشخصيات الكرتونية السينمائية.',
    badgeAr: 'أنمي وخيال 🌸',
    strengthsAr: ['أنمي ياباني', 'إضاءة ساحرة', 'شخصيات خيالية'],
    accentColor: '#F43F5E',
    supportsVideo: true,
    supportsReference: true,
    isFreeZeroApi: true,
    visualFilter: {
      contrast: 1.1,
      saturation: 1.25,
      warmth: 5,
      vignette: 0.1,
      grain: 0,
    },
  },
  {
    id: 'octane-3d-unreal',
    name: 'Octane 3D & Unreal 5',
    version: 'v5.4-rt',
    provider: '3D Render Engine',
    elo: 1210,
    wins: 240,
    losses: 198,
    ties: 29,
    totalVotes: 467,
    avgSpeedSec: 2.9,
    engineParam: 'flux-3d',
    styleModifierEn:
      'Octane Render, Unreal Engine 5 Lumen global illumination, Cinema 4D 3D isometric clay and glass render, subsurface scattering, raytraced reflections, Pixar & Blender Studio quality',
    descriptionAr: 'يحول أفكارك إلى مجسمات ثلاثية الأبعاد (3D) بإضاءة تتبع الأشعة (Raytracing) ومواد واقعية.',
    badgeAr: 'مجسمات 3D 🧊',
    strengthsAr: ['ريندر 3D', 'إضاءة Raytracing', 'طابع Pixar'],
    accentColor: '#3B82F6',
    supportsVideo: true,
    supportsReference: true,
    isFreeZeroApi: true,
    visualFilter: {
      contrast: 1.09,
      saturation: 1.14,
      warmth: -4,
      vignette: 0.14,
      grain: 0,
    },
  },
  {
    id: 'sdxl-lightning-turbo',
    name: 'SDXL Lightning Turbo',
    version: 'v1.0-fast',
    provider: 'Stability / FastGen',
    elo: 1192,
    wins: 215,
    losses: 210,
    ties: 34,
    totalVotes: 459,
    avgSpeedSec: 1.8,
    engineParam: 'turbo',
    styleModifierEn:
      'SDXL Lightning high-speed concept art, crisp digital painting, dynamic lighting, vivid atmosphere, sharp details',
    descriptionAr: 'أسرع نموذج لتوليد الأفكار السريعة، السكيتشات، والتجارب الفورية في ثوانٍ معدودة.',
    badgeAr: 'سرعة البرق ⚡',
    strengthsAr: ['توليد فوري', 'استجابة سريعة', 'تجريب الأفكار'],
    accentColor: '#EAB308',
    supportsVideo: true,
    supportsReference: true,
    isFreeZeroApi: true,
    visualFilter: {
      contrast: 1.05,
      saturation: 1.08,
      warmth: 0,
      vignette: 0.1,
      grain: 0.01,
    },
  },
];

export const ASPECT_RATIOS: AspectRatioConfig[] = [
  {
    id: '1:1',
    labelAr: 'مربع (1:1)',
    labelEn: '1024×1024',
    width: 1024,
    height: 1024,
    iconRatio: 'w-3.5 h-3.5',
  },
  {
    id: '16:9',
    labelAr: 'سينمائي عريض (16:9)',
    labelEn: '1280×720',
    width: 1280,
    height: 720,
    iconRatio: 'w-4 h-2.5',
  },
  {
    id: '9:16',
    labelAr: 'طولي ريلز/ستوري (9:16)',
    labelEn: '720×1280',
    width: 720,
    height: 1280,
    iconRatio: 'w-2.5 h-4',
  },
  {
    id: '4:3',
    labelAr: 'كلاسيكي (4:3)',
    labelEn: '1152×864',
    width: 1152,
    height: 864,
    iconRatio: 'w-4 h-3',
  },
];

export const REFERENCE_MODES: {
  id: ReferenceMode;
  labelAr: string;
  shortAr: string;
  descAr: string;
  promptPrefixEn: string;
}[] = [
  {
    id: 'style',
    labelAr: 'استلهام النمط الفني (Style Reference)',
    shortAr: 'النمط الفني 🎨',
    descAr: 'ينقل الأسلوب البصري، طريقة الرسم، والمزاج العام من الصورة المرجعية إلى وصفك الجديد.',
    promptPrefixEn: ' strictly matching the artistic style, brushwork, and aesthetic mood of ',
  },
  {
    id: 'structure',
    labelAr: 'الحفاظ على التكوين والهيكل (Structure / Control)',
    shortAr: 'الهيكل والتكوين 📐',
    descAr: 'يحافظ على زاوية الكاميرا، توزيع العناصر، والكتل البصرية الموجودة في الصورة المرجعية.',
    promptPrefixEn: ' preserving the exact camera angle, spatial layout, silhouette geometry, and framing of ',
  },
  {
    id: 'color',
    labelAr: 'نقل لوحة الألوان والإضاءة (Color & Lighting)',
    shortAr: 'الألوان والإضاءة 💡',
    descAr: 'يستخرج درجات الألوان السائدة وتوزيع الإضاءة والظلال من المرجع ويطبقها بدقة.',
    promptPrefixEn: ' illuminated with the exact color palette, tonal grading, and lighting atmosphere of ',
  },
  {
    id: 'remix',
    labelAr: 'دمج وتعديل مباشر (Image-to-Image Remix)',
    shortAr: 'دمج مباشر 🔄',
    descAr: 'يعيد تخيل الصورة المرجعية نفسها مع تطبيق التعديلات المكتوبة في الوصف (Img2Img).',
    promptPrefixEn: ' direct visual reimagination and image-to-image transformation based closely on ',
  },
];

// Generate crisp SVG data URLs for preset reference images so they load in 0ms and never have CORS issues!
function createPresetSvgDataUrl(
  bg1: string,
  bg2: string,
  accent1: string,
  accent2: string,
  title: string,
  patternType: 'cyber' | 'desert' | 'product' | 'anime' | '3d' | 'architecture'
): string {
  let shapes = '';
  if (patternType === 'cyber') {
    shapes = `
      <circle cx="300" cy="220" r="120" fill="url(#glow1)" opacity="0.85"/>
      <rect x="80" y="320" width="440" height="180" rx="16" fill="#090D16" opacity="0.7"/>
      <line x1="60" y1="360" x2="540" y2="360" stroke="${accent1}" stroke-width="4" opacity="0.9"/>
      <line x1="120" y1="400" x2="480" y2="400" stroke="${accent2}" stroke-width="3" opacity="0.7"/>
      <circle cx="300" cy="210" r="65" fill="none" stroke="${accent1}" stroke-width="5"/>
      <polygon points="240,340 300,150 360,340" fill="${accent2}" opacity="0.35"/>
    `;
  } else if (patternType === 'desert') {
    shapes = `
      <circle cx="420" cy="140" r="75" fill="${accent1}" opacity="0.9"/>
      <path d="M0 360 Q180 280 340 350 T600 320 L600 500 L0 500 Z" fill="${accent2}" opacity="0.75"/>
      <path d="M0 410 Q240 330 450 400 T600 380 L600 500 L0 500 Z" fill="#451A03" opacity="0.85"/>
      <rect x="210" y="210" width="110" height="160" rx="55" fill="${accent1}" opacity="0.3" stroke="${accent1}" stroke-width="3"/>
    `;
  } else if (patternType === 'product') {
    shapes = `
      <ellipse cx="300" cy="390" rx="170" ry="36" fill="${accent1}" opacity="0.35"/>
      <rect x="230" y="150" width="140" height="220" rx="28" fill="url(#glow1)" stroke="${accent2}" stroke-width="3"/>
      <rect x="265" y="110" width="70" height="40" rx="8" fill="${accent2}"/>
      <circle cx="300" cy="260" r="38" fill="#09090B" opacity="0.5" stroke="${accent2}" stroke-width="2"/>
    `;
  } else if (patternType === 'anime') {
    shapes = `
      <circle cx="300" cy="190" r="130" fill="${accent1}" opacity="0.5"/>
      <circle cx="240" cy="140" r="18" fill="#FFF" opacity="0.9"/>
      <circle cx="450" cy="110" r="12" fill="#FFF" opacity="0.7"/>
      <path d="M0 380 C150 320 420 340 600 390 L600 500 L0 500 Z" fill="#1E1B4B" opacity="0.9"/>
      <path d="M180 390 L300 220 L420 390 Z" fill="${accent2}" opacity="0.6"/>
    `;
  } else if (patternType === '3d') {
    shapes = `
      <polygon points="300,100 450,185 450,355 300,440 150,355 150,185" fill="url(#glow1)" stroke="${accent1}" stroke-width="3"/>
      <polygon points="300,100 450,185 300,270 150,185" fill="${accent2}" opacity="0.5"/>
      <circle cx="300" cy="270" r="55" fill="${accent1}" opacity="0.85"/>
    `;
  } else {
    shapes = `
      <rect x="110" y="110" width="380" height="290" rx="20" fill="none" stroke="${accent1}" stroke-width="4"/>
      <rect x="160" y="160" width="280" height="240" rx="140" fill="url(#glow1)" opacity="0.7"/>
      <line x1="300" y1="60" x2="300" y2="440" stroke="${accent2}" stroke-width="2" opacity="0.5"/>
    `;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 500" width="600" height="500">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
      <radialGradient id="glow1" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="${accent1}"/>
        <stop offset="100%" stop-color="${accent2}"/>
      </radialGradient>
    </defs>
    <rect width="600" height="500" fill="url(#bg)"/>
    ${shapes}
    <rect x="24" y="430" width="552" height="46" rx="12" fill="#09090B" opacity="0.65"/>
    <text x="300" y="459" fill="#FAFAFA" font-family="sans-serif" font-size="18" font-weight="bold" text-anchor="middle">${title}</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const PRESET_REFERENCE_IMAGES: PresetReferenceItem[] = [
  {
    id: 'ref-cyber-neon',
    titleAr: 'إضاءة نيون سايبربانك (Cyberpunk Neon)',
    categoryAr: 'إضاءة وألوان',
    url: createPresetSvgDataUrl('#090D16', '#1E1B4B', '#EC4899', '#06B6D4', 'CYBERPUNK NEON REFERENCE', 'cyber'),
    dominantColors: ['#090D16', '#EC4899', '#06B6D4', '#8B5CF6', '#1E1B4B'],
    moodAr: 'ليلي سينمائي متوهج (Neon Noir)',
    visualTagsEn:
      'neon magenta and cyan rim lighting, rain-slicked reflections, cyberpunk night atmosphere, glowing volumetric mist, high-contrast dark background',
    suggestedPromptAr: 'رائد فضاء يقف في شارع مستقبلي ماطر مليء بلوحات النيون المضيئة والانعكاسات الساحرة',
  },
  {
    id: 'ref-arabian-golden',
    titleAr: 'غروب الصحراء الذهبي والعمارة العربية',
    categoryAr: 'طبيعة وعمارة',
    url: createPresetSvgDataUrl('#271206', '#78350F', '#F59E0B', '#D97706', 'GOLDEN ARABIAN SUNSET', 'desert'),
    dominantColors: ['#F59E0B', '#D97706', '#78350F', '#451A03', '#FDE68A'],
    moodAr: 'ذهبي دافئ ملحمي (Golden Hour)',
    visualTagsEn:
      'warm golden hour desert sunset, amber and burnt orange palette, atmospheric sand dunes, dramatic sunbeams, luxury sandstone architectural arches',
    suggestedPromptAr: 'قصر عربي مستقبلي وسط كثبان الصحراء الذهبية وقت الغروب مع إضاءة دافئة ساحرة',
  },
  {
    id: 'ref-luxury-product',
    titleAr: 'استوديو منتجات فاخرة (Luxury Studio)',
    categoryAr: 'إعلانات ومنتجات',
    url: createPresetSvgDataUrl('#09090B', '#18181B', '#EAB308', '#FAFAFA', 'LUXURY STUDIO LIGHTING', 'product'),
    dominantColors: ['#09090B', '#EAB308', '#27272A', '#FAFAFA', '#A16207'],
    moodAr: 'استوديو فاخر عالي التباين (Luxury Obsidian)',
    visualTagsEn:
      'luxury obsidian podium studio photography, golden rim light, dark reflective marble surface, commercial perfume and watch photography aesthetic',
    suggestedPromptAr: 'زجاجة عطر ملكية سوداء ومذهبة موضوعة على رخام أسود لامع مع قطرات ماء وإضاءة استوديو فاخرة',
  },
  {
    id: 'ref-anime-fantasy',
    titleAr: 'عالم أنمي خيالي متوهج (Anime Sky)',
    categoryAr: 'أنمي وخيال',
    url: createPresetSvgDataUrl('#1E1B4B', '#311042', '#F43F5E', '#38BDF8', 'ANIME FANTASY PALETTE', 'anime'),
    dominantColors: ['#38BDF8', '#F43F5E', '#818CF8', '#1E1B4B', '#FDE047'],
    moodAr: 'خيالي حالم ومشرق (Makoto Shinkai Vibe)',
    visualTagsEn:
      'anime cel-shaded vibrant twilight sky, glowing shooting stars, pastel pink and electric blue clouds, magical floating lanterns, lush scenery',
    suggestedPromptAr: 'محارب ساموراي يقف على قمة جبل يطل على مدينة سحابية مضيئة تحت سماء مليئة بالنجوم والشفق القطبي',
  },
  {
    id: 'ref-3d-isometric',
    titleAr: 'مجسمات 3D ناعمة (3D Clay & Glass)',
    categoryAr: 'تصميم 3D',
    url: createPresetSvgDataUrl('#0F172A', '#1E293B', '#8B5CF6', '#10B981', '3D OCTANE RENDER STYLE', '3d'),
    dominantColors: ['#8B5CF6', '#10B981', '#3B82F6', '#0F172A', '#F8FAFC'],
    moodAr: 'ثلاثي الأبعاد عصري (Octane Isometric)',
    visualTagsEn:
      '3D isometric cute miniature world, soft matte clay and frosted glass materials, Octane render studio lighting, pastel violet and emerald accents',
    suggestedPromptAr: 'غرفة مكتب مبرمج ومصمم مصغرة ثلاثية الأبعاد (Isometric 3D) مع شاشات مضيئة ونباتات وإضاءة نيون ناعمة',
  },
];

export const QUICK_ARABIC_PROMPTS: {
  id: string;
  labelAr: string;
  promptAr: string;
  category: string;
  recommendedMedia: 'image' | 'video';
}[] = [
  {
    id: 'p1',
    labelAr: '🏙️ القاهرة / دبي المستقبلية 2090',
    promptAr:
      'مشهد سينمائي مهيب لمدينة عربية مستقبلية عام 2090 تجمع بين الزخارف الإسلامية المضيئة وناطحات السحاب الزجاجية والمركبات الطائرة وقت الغروب بدقة 8K',
    category: 'خيال علمي',
    recommendedMedia: 'video',
  },
  {
    id: 'p2',
    labelAr: '🦁 أسد ملكي من الذهب والكريستال',
    promptAr:
      'بورتريه مقرب لأسد مهيب مصنوع من الكريستال الأسود والذهب المنصهر المتوهج، إضاءة استوديو درامية، تفاصيل فائقة الدقة، خلفية داكنة فخمة',
    category: 'فن رقمي',
    recommendedMedia: 'image',
  },
  {
    id: 'p3',
    labelAr: '☕ إعلان قهوة مختصة سينمائي',
    promptAr:
      'كوب قهوة إسبريسو احترافي يتصاعد منه بخار دافئ مع حبات بن محمصة تتطاير في الهواء بالحركة البطيئة، إضاءة دافئة سينمائية، عدسة ماكرو 85mm',
    category: 'إعلانات ومنتجات',
    recommendedMedia: 'video',
  },
  {
    id: 'p4',
    labelAr: '🧑‍🚀 رائد فضاء في غابة مضيئة',
    promptAr:
      'رائد فضاء يرتدي بدلة بيضاء متطورة يستكشف غابة فضائية ليلية مليئة بالنباتات والأشجار المضيئة بألوان البنفسجي والتركواز، انعكاسات ساحرة على الخوذة',
    category: 'فضاء وخيال',
    recommendedMedia: 'video',
  },
  {
    id: 'p5',
    labelAr: '🏎️ سيارة خارقة تحت المطر والنيون',
    promptAr:
      'سيارة رياضية خارقة باللون الأسود المطفي مع خطوط نيون حمراء تقف في شارع طوكيو الماطر ليلاً، انعكاسات الأضواء على الأسفلت المبلل، لقطة سينمائية عريضة',
    category: 'سيارات',
    recommendedMedia: 'image',
  },
  {
    id: 'p6',
    labelAr: '🏯 قلعة أنمي فوق السحاب',
    promptAr:
      'قلعة خيالية عائمة فوق بحر من الغيوم الوردية والذهبية وقت الشروق، شلالات مياه تنهمر من القلعة وطيور بيضاء تحلق حولها بأسلوب أنمي ماكوتو شينكاي',
    category: 'أنمي',
    recommendedMedia: 'image',
  },
];
