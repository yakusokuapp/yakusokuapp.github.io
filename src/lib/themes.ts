export interface AccentTheme {
  id: 'gold' | 'crimson' | 'sakura' | 'emerald' | 'cobalt' | 'silver';
  name: string;
  hex: string;
  hoverHex: string;
  rgb: string;
  /** Dark/light foreground text with >= 4.5:1 contrast over `hex` */
  onAccent: string;
  /** Soft tinted background alpha utility value */
  tintRgba: string;
  /** Hairline border tint */
  borderRgba: string;
}

export interface SurfaceTheme {
  id: 'obsidian' | 'amoled' | 'slate';
  name: string;
  bg: string;
  bgRgb: string;
  card: string;
  cardRgb: string;
  elevated: string;
  hairline: string;
  note: string;
}

export const ACCENT_THEMES: AccentTheme[] = [
  {
    id: 'gold',
    name: 'Gold',
    hex: '#D4AF6A',
    hoverHex: '#DFBE7E',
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
    rgb: '201, 205, 212',
    onAccent: '#0B0C0F',
    tintRgba: 'rgba(201, 205, 212, 0.14)',
    borderRgba: 'rgba(201, 205, 212, 0.36)',
  },
];

export const SURFACE_THEMES: SurfaceTheme[] = [
  {
    id: 'obsidian',
    name: 'Obsidian',
    bg: '#090B0F',
    bgRgb: '9, 11, 15',
    card: '#14171D',
    cardRgb: '20, 23, 29',
    elevated: '#1B1F27',
    hairline: 'rgba(255, 255, 255, 0.08)',
    note: 'Default matte charcoal',
  },
  {
    id: 'amoled',
    name: 'AMOLED',
    bg: '#000000',
    bgRgb: '0, 0, 0',
    card: '#0C0C0E',
    cardRgb: '12, 12, 14',
    elevated: '#151518',
    hairline: 'rgba(255, 255, 255, 0.10)',
    note: 'True black for OLED',
  },
  {
    id: 'slate',
    name: 'Slate',
    bg: '#10151E',
    bgRgb: '16, 21, 30',
    card: '#18202D',
    cardRgb: '24, 32, 45',
    elevated: '#202A3A',
    hairline: 'rgba(255, 255, 255, 0.09)',
    note: 'Cool midnight blue',
  },
];

export function hexToRgbTuple(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}
