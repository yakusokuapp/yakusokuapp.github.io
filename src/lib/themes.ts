export interface AccentTheme {
  id: 'gold' | 'crimson' | 'sakura' | 'emerald' | 'cobalt' | 'silver';
  name: string;
  hex: string;
  hoverHex: string;
  /** Accessible accent text hex when rendered on light surfaces (>= 4.5:1 contrast) */
  textOnLight: string;
  rgb: string;
  /** Dark/light foreground text with >= 4.5:1 contrast over `hex` */
  onAccent: string;
  /** Soft tinted background alpha utility value */
  tintRgba: string;
  /** Hairline border tint */
  borderRgba: string;
}

export type ThemeMode = 'dark' | 'light';

export interface SurfaceTheme {
  id: 'obsidian' | 'amoled' | 'slate' | 'warm-alabaster' | 'pure-paper' | 'soft-stone';
  name: string;
  mode: ThemeMode;
  bg: string;
  bgRgb: string;
  card: string;
  cardRgb: string;
  elevated: string;
  hairline: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  hoverBg: string;
  borderStrong: string;
  codeBg: string;
  note: string;
}

export const ACCENT_THEMES: AccentTheme[] = [
  {
    id: 'gold',
    name: 'Gold',
    hex: '#D4AF6A',
    hoverHex: '#DFBE7E',
    textOnLight: '#85641E',
    rgb: '212, 175, 106',
    onAccent: '#0B0C0F',
    tintRgba: 'rgba(212, 175, 106, 0.14)',
    borderRgba: 'rgba(212, 175, 106, 0.35)',
  },
  {
    id: 'crimson',
    name: 'Crimson',
    hex: '#D95B66',
    hoverHex: '#E3737D',
    textOnLight: '#A8323E',
    rgb: '217, 91, 102',
    onAccent: '#0D0809',
    tintRgba: 'rgba(217, 91, 102, 0.15)',
    borderRgba: 'rgba(217, 91, 102, 0.38)',
  },
  {
    id: 'sakura',
    name: 'Sakura',
    hex: '#E5A3B8',
    hoverHex: '#EDB6C8',
    textOnLight: '#96405C',
    rgb: '229, 163, 184',
    onAccent: '#140C10',
    tintRgba: 'rgba(229, 163, 184, 0.15)',
    borderRgba: 'rgba(229, 163, 184, 0.38)',
  },
  {
    id: 'emerald',
    name: 'Emerald',
    hex: '#5FBE92',
    hoverHex: '#76CAA3',
    textOnLight: '#1E6F4B',
    rgb: '95, 190, 146',
    onAccent: '#08120D',
    tintRgba: 'rgba(95, 190, 146, 0.14)',
    borderRgba: 'rgba(95, 190, 146, 0.36)',
  },
  {
    id: 'cobalt',
    name: 'Cobalt',
    hex: '#6B9DF2',
    hoverHex: '#84B0F5',
    textOnLight: '#2458B5',
    rgb: '107, 157, 242',
    onAccent: '#080E18',
    tintRgba: 'rgba(107, 157, 242, 0.15)',
    borderRgba: 'rgba(107, 157, 242, 0.38)',
  },
  {
    id: 'silver',
    name: 'Silver',
    hex: '#C9CDD4',
    hoverHex: '#D8DCE2',
    textOnLight: '#464C56',
    rgb: '201, 205, 212',
    onAccent: '#0B0C0F',
    tintRgba: 'rgba(201, 205, 212, 0.14)',
    borderRgba: 'rgba(201, 205, 212, 0.36)',
  },
];

export const DARK_SURFACES: SurfaceTheme[] = [
  {
    id: 'obsidian',
    name: 'Obsidian',
    mode: 'dark',
    bg: '#090B0F',
    bgRgb: '9, 11, 15',
    card: '#14171D',
    cardRgb: '20, 23, 29',
    elevated: '#1B1F27',
    hairline: 'rgba(255, 255, 255, 0.08)',
    textPrimary: '#F5F4F0',
    textSecondary: '#B0B7C3',
    textMuted: '#9BA3B0',
    hoverBg: 'rgba(255, 255, 255, 0.06)',
    borderStrong: 'rgba(255, 255, 255, 0.16)',
    codeBg: 'rgba(20, 23, 29, 0.84)',
    note: 'Default matte charcoal',
  },
  {
    id: 'amoled',
    name: 'AMOLED',
    mode: 'dark',
    bg: '#000000',
    bgRgb: '0, 0, 0',
    card: '#0C0C0E',
    cardRgb: '12, 12, 14',
    elevated: '#151518',
    hairline: 'rgba(255, 255, 255, 0.10)',
    textPrimary: '#F5F4F0',
    textSecondary: '#B6BBC4',
    textMuted: '#A1A8B3',
    hoverBg: 'rgba(255, 255, 255, 0.07)',
    borderStrong: 'rgba(255, 255, 255, 0.18)',
    codeBg: 'rgba(12, 12, 14, 0.9)',
    note: 'True black for OLED',
  },
  {
    id: 'slate',
    name: 'Slate',
    mode: 'dark',
    bg: '#10151E',
    bgRgb: '16, 21, 30',
    card: '#18202D',
    cardRgb: '24, 32, 45',
    elevated: '#202A3A',
    hairline: 'rgba(255, 255, 255, 0.09)',
    textPrimary: '#F5F4F0',
    textSecondary: '#B7C0CE',
    textMuted: '#9FAABB',
    hoverBg: 'rgba(255, 255, 255, 0.06)',
    borderStrong: 'rgba(255, 255, 255, 0.16)',
    codeBg: 'rgba(11, 15, 22, 0.78)',
    note: 'Cool midnight blue',
  },
];

export const LIGHT_SURFACES: SurfaceTheme[] = [
  {
    id: 'warm-alabaster',
    name: 'Warm Alabaster',
    mode: 'light',
    bg: '#F7F4EE',
    bgRgb: '247, 244, 238',
    card: '#FFFFFF',
    cardRgb: '255, 255, 255',
    elevated: '#EFEAE0',
    hairline: 'rgba(24, 22, 18, 0.09)',
    textPrimary: '#1A1815',
    textSecondary: '#4A463E',
    textMuted: '#635E54',
    hoverBg: 'rgba(24, 22, 18, 0.05)',
    borderStrong: 'rgba(24, 22, 18, 0.18)',
    codeBg: '#ECE7DD',
    note: 'Soft warm paper',
  },
  {
    id: 'pure-paper',
    name: 'Pure Paper',
    mode: 'light',
    bg: '#FFFFFF',
    bgRgb: '255, 255, 255',
    card: '#F7F8FA',
    cardRgb: '247, 248, 250',
    elevated: '#EEF0F4',
    hairline: 'rgba(15, 23, 42, 0.09)',
    textPrimary: '#111827',
    textSecondary: '#374151',
    textMuted: '#525B6B',
    hoverBg: 'rgba(15, 23, 42, 0.04)',
    borderStrong: 'rgba(15, 23, 42, 0.18)',
    codeBg: '#EFF1F5',
    note: 'Crisp clean white',
  },
  {
    id: 'soft-stone',
    name: 'Soft Stone',
    mode: 'light',
    bg: '#ECEAE4',
    bgRgb: '236, 234, 228',
    card: '#F6F5F1',
    cardRgb: '246, 245, 241',
    elevated: '#E2DFD7',
    hairline: 'rgba(28, 26, 22, 0.10)',
    textPrimary: '#1C1B18',
    textSecondary: '#46433D',
    textMuted: '#5F5B53',
    hoverBg: 'rgba(28, 26, 22, 0.05)',
    borderStrong: 'rgba(28, 26, 22, 0.19)',
    codeBg: '#DFDCD3',
    note: 'Muted neutral tint',
  },
];

export const SURFACE_THEMES: SurfaceTheme[] = [...DARK_SURFACES, ...LIGHT_SURFACES];

export function getAccentTextColor(accent: AccentTheme, mode: ThemeMode): string {
  return mode === 'light' ? accent.textOnLight : accent.hex;
}

export function hexToRgbTuple(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}
