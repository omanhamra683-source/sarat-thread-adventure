export type AppView =
  | 'TITLE'
  | 'MAP'
  | 'PLAYING'
  | 'STAGE_COMPLETE'
  | 'GRAND_VICTORY'
  | 'ROYAL_VICTORY';

export type StageId = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface StageDefinition {
  id: StageId;
  title: string;
  subtitle: string;
  shortDesc: string;
  culturalFact: string;
  controlsHint: string;
  accentHex: string;
  isLegendary?: boolean;
  isSecret?: boolean;
  mapX: number; // percentage on map canvas
  mapY: number;
}

export const STAGES: StageDefinition[] = [
  {
    id: 1,
    title: 'مسار الجنوز',
    subtitle: 'جمع الصوف والقفز الجبلي',
    shortDesc: 'اجمع 10 كرات من الصوف الأبيض المتناثرة بين الصخور واقفز فوق العقبات قبل انتهاء الوقت.',
    culturalFact:
      'تمتاز مدرجات جبل السراة بمسارات حجرية قديمة اعتاد الرعاة سلوكها فجراً لجمع الصوف الطبيعي النقي من أغنام الجبل.',
    controlsHint: 'الأسهم أو A/D للحركة · المسافة أو W للقفز',
    accentHex: '#b83227',
    mapX: 87,
    mapY: 82,
  },
  {
    id: 2,
    title: 'وادي الأعشاب النادرة',
    subtitle: 'الاستكشاف وسط الضباب',
    shortDesc: 'ابحث عن العلعلان والعتم والرمان وسط الضباب المتقطع وتفادَ العواصف الرملية التي تبطئ حركتك.',
    culturalFact:
      'تُزهر في أعالي السراة نباتات برية نادرة مثل العلعلان والعتم (الزيتون البري) والرمان الجبلي، ويستخلص منها الأهالي صبغات طبيعية ثابتة تدوم طويلاً.',
    controlsHint: 'الأسهم أو النقر والسحب داخل الوادي للتحرك',
    accentHex: '#286949',
    mapX: 72,
    mapY: 69,
  },
  {
    id: 3,
    title: 'تحدي المغزل اليدوي',
    subtitle: 'التوازن والسرعة في البرم',
    shortDesc: 'حافظ على مؤشر دوران المغزل اليدوي داخل المنطقة الخضراء لمدة 20 ثانية لبرم خيط متين دون انقطاع.',
    culturalFact:
      'يُعدّ المغزل اليدوي الخشبي رفيق الراعي العُماني؛ فبلمسة خفيفة يدور برشاقة ليحول خصلات الصوف المنفوشة إلى خيوط قوية جاهزة للاستعمال.',
    controlsHint: 'انقر أو اضغط المسافة للحفاظ على السرعة المتوازنة',
    accentHex: '#d99216',
    mapX: 57,
    mapY: 54,
  },
  {
    id: 4,
    title: 'حماية المراعي',
    subtitle: 'الاستدامة ورعي القطيع',
    shortDesc: 'نقل قطيع الأغنام بين المراعي الثلاثة بالتناوب كي يتجدد العشب، وصدّ الرياح الباردة لحمايتها.',
    culturalFact:
      'يمارس أهالي الجبل نظام الرعي التبادلي منذ قرون لحماية الغطاء النباتي في المدرجات الجبلية ومنح التربة فرصة للتعافي وتجديد الأعشاب.',
    controlsHint: 'انقر المرعى لنقل الأغنام · انقر الرياح لصدها',
    accentHex: '#2f7a57',
    mapX: 43,
    mapY: 40,
  },
  {
    id: 5,
    title: 'قافلة القمة',
    subtitle: 'المسار الجبلي نحو السوق',
    shortDesc: 'قد قافلة منتجات الصوف عبر المنحدرات والصخور المتساقطة والضباب الكثيف لتوصيلها بأمان.',
    culturalFact:
      'كانت قوافل الجبل تنقل الصوف المغزول ومنتجات القرى عبر منحدرات شاهقة إلى أسواق الولاية، حاملةً ثمرة تعب الأسر الحرفية وروح التعاون العُماني.',
    controlsHint: 'الأسهم يمين/يسار أو أزرار المسار لتفادي العقبات',
    accentHex: '#315c7a',
    mapX: 31,
    mapY: 28,
  },
  {
    id: 6,
    title: 'مهرجان السراة الكبير',
    subtitle: 'التحدي الأسطوري (صعوبة عالية)',
    shortDesc: 'ثلاثة اختبارات متتابعة: جمع مضاعف وسريع (25 ث)، مغزل بسرعة فائقة (25 ث)، وسباق توصيل ليلي بإضاءة محدودة!',
    culturalFact:
      'تجتمع قرى جبل السراة في مواسم الخير احتفاءً بالحصاد وحرفة الغزل والتعاون بين الرعاة والحرفيين تحت سماء الجبل المرصّعة بالنجوم.',
    controlsHint: 'نقر سريع · مسافة للمغزل · أسهم للتوصيل الليلي',
    accentHex: '#b87a0c',
    isLegendary: true,
    mapX: 20,
    mapY: 19,
  },
  {
    id: 7,
    title: 'آلة نسيج السراة الذكية',
    subtitle: 'المرحلة الخاصة والسرية',
    shortDesc: 'تحدي التوقيت والإيقاع الهندسي: اضبط دمج الخيط وشدّ الغرزة وتغيير اللون فوق المنطقة الذهبية لإنجاز القطعة الملكية خلال 30 ثانية!',
    culturalFact:
      'يجمع الابتكار الهندسي الحديث بين دقة الآلات الذكية وأصالة الألوان العُمانية (الأحمر، الأسود، الأبيض، والذهبي) لصون التراث وإيصاله إلى العالم.',
    controlsHint: '1 دمج الخيط · 2/المسافة شدّ الغرزة · 3 تغيير اللون',
    accentHex: '#9d6608',
    isSecret: true,
    mapX: 10,
    mapY: 11,
  },
];

export const TOTAL_POSSIBLE_STARS = STAGES.length * 3; // 21

export type HerbKind = 'juniper' | 'atam' | 'pomegranate';

export interface HerbMeta {
  key: HerbKind;
  name: string;
  color: string;
  note: string;
}

export const HERB_LIST: Record<HerbKind, HerbMeta> = {
  juniper: {
    key: 'juniper',
    name: 'العلعلان',
    color: '#286949',
    note: 'أشجار معمرة تكسو قمم جبل السراة',
  },
  atam: {
    key: 'atam',
    name: 'العتم',
    color: '#4c5f2c',
    note: 'الزيتون البري العُماني العريق',
  },
  pomegranate: {
    key: 'pomegranate',
    name: 'الرمان',
    color: '#b83227',
    note: 'فاكهة المدرجات الجبلية الغنية بالصبغة',
  },
};

export interface StageRecord {
  stars: number; // 0..3
  bestScore: number;
  completed: boolean;
}

export interface ProgressData {
  unlockedStage: StageId; // 1..7
  records: Record<StageId, StageRecord>;
}

export interface StageResult {
  stageId: StageId;
  score: number;
  stars: 1 | 2 | 3;
  statsLabel: string;
}

export function getTotalStars(progress: ProgressData): number {
  return (Object.values(progress.records) as StageRecord[]).reduce(
    (sum, r) => sum + (r?.stars || 0),
    0
  );
}

export function getTotalBestScore(progress: ProgressData): number {
  return (Object.values(progress.records) as StageRecord[]).reduce(
    (sum, r) => sum + (r?.bestScore || 0),
    0
  );
}

export function formatTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
