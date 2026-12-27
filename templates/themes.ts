export type ThemeId = 'apple' | 'celadon' | 'ming' | 'sage' | 'linear' | 'obsidian' | 'rose' | 'rose-pop';

export type ThemeLocale = 'zh' | 'en' | 'ja';

export type ThemeMeta = {
  id: ThemeId;
  label: string;
  labelEn: string;
  labelJa: string;
  tone?: Record<ThemeLocale, string>;
  tagline: string;
  mode: 'light' | 'dark';
  swatchBg: string;
  swatchAccent: string;
  /** Three.js / WebGL 3D 工作桌背景与远景雾色（随主题平滑切换，无需重建 WebGL） */
  threeDeskBg: string;
  /** Three.js 手工切割垫板/台面底色与网格线色 */
  threeMatPrimary: string;
  threeMatGrid: string;
  /** Babylon.js Color4 (r, g, b, a) 舞台清屏底色 */
  babylonClearRgba: [number, number, number, number];
  /** WaveSurfer.js 声波配色 */
  waveColor: string;
  progressColor: string;
  cursorColor: string;
  /** Shiki 代码高亮主题 */
  shikiTheme: 'github-light' | 'vitesse-dark';
  /** canvas-confetti 礼花配色 */
  confettiColors: string[];
  /** Mermaid 流程图主题变量 */
  mermaidVars: Record<string, string | boolean>;
};

export const THEMES: ThemeMeta[] = [
  {
    id: 'apple',
    label: '瓷白极简',
    labelEn: 'Porcelain',
    labelJa: 'ポーセリン',
    tagline: '高透瓷白与悬浮毛玻璃',
    mode: 'light',
    swatchBg: '#f5f5f7',
    swatchAccent: '#0071e3',
    threeDeskBg: '#ededf2',
    threeMatPrimary: '#e3e4ea',
    threeMatGrid: '#c8cad3',
    babylonClearRgba: [0.11, 0.11, 0.12, 1],
    waveColor: '#d1d1d6',
    progressColor: '#0071e3',
    cursorColor: '#1d1d1f',
    shikiTheme: 'github-light',
    confettiColors: ['#0071e3', '#34c759', '#ff9f0a', '#5856d6'],
    mermaidVars: {
      darkMode: false,
      background: '#ffffff',
      primaryColor: '#f5f5f7',
      primaryTextColor: '#1d1d1f',
      primaryBorderColor: '#0071e3',
      lineColor: '#0071e3',
      secondaryColor: '#eef5ff',
      tertiaryColor: '#ffffff',
    },
  },
  {
    id: 'celadon',
    label: '汝窑天青',
    labelEn: 'Celadon',
    labelJa: '青磁',
    tagline: '宋瓷清透玉青',
    mode: 'light',
    swatchBg: '#f3f7f6',
    swatchAccent: '#0f766e',
    threeDeskBg: '#e7efed',
    threeMatPrimary: '#dce8e5',
    threeMatGrid: '#b9ceca',
    babylonClearRgba: [0.09, 0.13, 0.13, 1],
    waveColor: '#cbd9d6',
    progressColor: '#0f766e',
    cursorColor: '#132a27',
    shikiTheme: 'github-light',
    confettiColors: ['#0f766e', '#14b8a6', '#d97706', '#2dd4bf'],
    mermaidVars: {
      darkMode: false,
      background: '#ffffff',
      primaryColor: '#f0f7f6',
      primaryTextColor: '#122624',
      primaryBorderColor: '#0f766e',
      lineColor: '#0f766e',
      secondaryColor: '#e6f2f0',
      tertiaryColor: '#ffffff',
    },
  },
  {
    id: 'ming',
    label: '宣纸朱砂',
    labelEn: 'Washi & Seal',
    labelJa: '和紙と朱印',
    tagline: '素笺暖纸与朱印',
    mode: 'light',
    swatchBg: '#fbf7ef',
    swatchAccent: '#b9382c',
    threeDeskBg: '#efe9dd',
    threeMatPrimary: '#e5ddd0',
    threeMatGrid: '#cbbca8',
    babylonClearRgba: [0.11, 0.10, 0.09, 1],
    waveColor: '#dcd3c4',
    progressColor: '#b9382c',
    cursorColor: '#1f1a17',
    shikiTheme: 'github-light',
    confettiColors: ['#b9382c', '#c68e3f', '#2e7d5b', '#e3b261'],
    mermaidVars: {
      darkMode: false,
      background: '#fffdf9',
      primaryColor: '#fbf6ec',
      primaryTextColor: '#1f1a17',
      primaryBorderColor: '#b9382c',
      lineColor: '#b07d32',
      secondaryColor: '#f6eee0',
      tertiaryColor: '#fffdf9',
    },
  },
  {
    id: 'sage',
    label: '青林护眼',
    labelEn: 'Matcha Sage',
    labelJa: '抹茶セージ',
    tagline: '抹茶森系柔光',
    mode: 'light',
    swatchBg: '#f2f5ef',
    swatchAccent: '#2f6f4e',
    threeDeskBg: '#e7ede4',
    threeMatPrimary: '#dce5d8',
    threeMatGrid: '#b8c8b3',
    babylonClearRgba: [0.09, 0.12, 0.10, 1],
    waveColor: '#cfd9cc',
    progressColor: '#2f6f4e',
    cursorColor: '#1b261f',
    shikiTheme: 'github-light',
    confettiColors: ['#2f6f4e', '#529b73', '#c66b3d', '#86c59c'],
    mermaidVars: {
      darkMode: false,
      background: '#ffffff',
      primaryColor: '#f0f4ee',
      primaryTextColor: '#1b261f',
      primaryBorderColor: '#2f6f4e',
      lineColor: '#2f6f4e',
      secondaryColor: '#e6efe3',
      tertiaryColor: '#ffffff',
    },
  },
  {
    id: 'linear',
    label: '暮紫星夜',
    labelEn: 'Carbon Violet',
    labelJa: '星夜バイオレット',
    tagline: '纯炭中性暗黑与星紫（零深蓝）',
    mode: 'dark',
    swatchBg: '#151518',
    swatchAccent: '#9580ff',
    threeDeskBg: '#121216',
    threeMatPrimary: '#1a1a20',
    threeMatGrid: '#2e2e38',
    babylonClearRgba: [0.06, 0.06, 0.08, 1],
    waveColor: '#36363d',
    progressColor: '#9580ff',
    cursorColor: '#f5f5f7',
    shikiTheme: 'vitesse-dark',
    confettiColors: ['#9580ff', '#6ee7b7', '#f59e0b', '#c4b5fd'],
    mermaidVars: {
      darkMode: true,
      background: '#151518',
      primaryColor: '#1f1f25',
      primaryTextColor: '#f4f4f6',
      primaryBorderColor: '#9580ff',
      lineColor: '#9580ff',
      secondaryColor: '#1a1a20',
      tertiaryColor: '#121215',
    },
  },
  {
    id: 'obsidian',
    label: '黑金曜石',
    labelEn: 'Obsidian Gold',
    labelJa: '黒曜ゴールド',
    tagline: '纯黑曜石鎏金（零深蓝）',
    mode: 'dark',
    swatchBg: '#0b0b0c',
    swatchAccent: '#e4be78',
    threeDeskBg: '#101012',
    threeMatPrimary: '#18181a',
    threeMatGrid: '#2f2d28',
    babylonClearRgba: [0.055, 0.055, 0.06, 1],
    waveColor: '#383632',
    progressColor: '#e4be78',
    cursorColor: '#f4f2ec',
    shikiTheme: 'vitesse-dark',
    confettiColors: ['#e4be78', '#f5dfb6', '#67ce99', '#e05d52'],
    mermaidVars: {
      darkMode: true,
      background: '#141416',
      primaryColor: '#1d1c1a',
      primaryTextColor: '#f4f2ec',
      primaryBorderColor: '#e4be78',
      lineColor: '#c9a15a',
      secondaryColor: '#18181b',
      tertiaryColor: '#111113',
    },
  },
  {
    id: 'rose',
    label: 'Y2K 黑粉',
    labelEn: 'Y2K Pink',
    labelJa: 'Y2K ブラックピンク',
    tone: { zh: '浅樱粉', en: 'Blossom', ja: '桜色' },
    tagline: '纯黑玻璃、浅樱粉与冷银高光',
    mode: 'dark',
    swatchBg: '#000000',
    swatchAccent: '#ffbff8',
    threeDeskBg: '#080808',
    threeMatPrimary: '#161616',
    threeMatGrid: '#38383c',
    babylonClearRgba: [0.031, 0.031, 0.031, 1],
    waveColor: '#767984',
    progressColor: '#ffbff8',
    cursorColor: '#ffffff',
    shikiTheme: 'vitesse-dark',
    confettiColors: ['#ffbff8', '#ffdafb', '#ffffff', '#c9cdda'],
    mermaidVars: {
      darkMode: true,
      background: '#101010',
      primaryColor: '#25121e',
      primaryTextColor: '#ffffff',
      primaryBorderColor: '#ffbff8',
      lineColor: '#ffd4fa',
      secondaryColor: '#1a1a1a',
      tertiaryColor: '#080808',
    },
  },
];

// Keep the seven top-level swatches stable. Both pink choices are valid saved IDs.
const rose = THEMES.find(t => t.id === 'rose')!;
const rosePop: ThemeMeta = {
  ...rose,
  id: 'rose-pop',
  tone: { zh: '千禧粉', en: 'Pop Pink', ja: 'ポップピンク' },
  tagline: '纯黑玻璃、千禧粉与冷银高光',
  swatchAccent: '#f54299',
  progressColor: '#f54299',
  confettiColors: ['#f54299', '#f76ab1', '#ffffff', '#c9cdda'],
  mermaidVars: { ...rose.mermaidVars, primaryBorderColor: '#f54299', lineColor: '#f65aa4' },
};
export const PINK_TONES = [rose, rosePop];
export const THEME_VARIANTS = [...THEMES, rosePop];
const THEME_IDS = new Set<string>(THEME_VARIANTS.map(t => t.id));
export const DEFAULT_THEME_STORAGE_KEY = 'studio_ui_theme_v2';

export function isThemeId(value: string | null | undefined): value is ThemeId {
  return typeof value === 'string' && THEME_IDS.has(value);
}

export function getThemeMeta(id: ThemeId): ThemeMeta {
  return THEME_VARIANTS.find(t => t.id === id) ?? THEMES[0];
}

export function getThemeDisplayLabel(meta: ThemeMeta, locale: ThemeLocale = 'zh'): string {
  if (locale === 'en') return meta.labelEn;
  if (locale === 'ja') return meta.labelJa;
  return meta.label;
}
