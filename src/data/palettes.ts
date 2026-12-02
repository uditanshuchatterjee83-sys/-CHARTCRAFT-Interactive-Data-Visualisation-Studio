import { ColorPalette } from '../types/chart';

export const COLOR_PALETTES: ColorPalette[] = [
  {
    id: 'ocean-blue',
    name: 'Ocean Blue',
    description: 'Deep navy, cobalt, and crisp coastal blues',
    colors: ['#2563EB', '#0284C7', '#0EA5E9', '#1D4ED8', '#38BDF8', '#1E3A8A', '#06B6D4', '#60A5FA'],
  },
  {
    id: 'royal-purple',
    name: 'Royal Purple',
    description: 'Indigo, violet, and plum analytics tones',
    colors: ['#4F46E5', '#7C3AED', '#9333EA', '#2563EB', '#A855F7', '#6366F1', '#C084FC', '#3730A3'],
  },
  {
    id: 'sunset',
    name: 'Sunset',
    description: 'Warm coral, amber, and terracotta highlights',
    colors: ['#EA580C', '#F59E0B', '#DC2626', '#EC4899', '#FB923C', '#D97706', '#E11D48', '#FBBF24'],
  },
  {
    id: 'forest-green',
    name: 'Forest Green',
    description: 'Emerald, sage, and botanical teal hues',
    colors: ['#059669', '#0D9488', '#16A34A', '#10B981', '#0F766E', '#65A30D', '#14B8A6', '#047857'],
  },
  {
    id: 'modern-neutral',
    name: 'Modern Neutral',
    description: 'Refined slate, graphite, and cool steel shades',
    colors: ['#0F172A', '#334155', '#475569', '#64748B', '#2563EB', '#94A3B8', '#1E293B', '#0284C7'],
  },
  {
    id: 'vibrant-spectrum',
    name: 'Vibrant Spectrum',
    description: 'High-contrast multi-series distinction',
    colors: ['#2563EB', '#10B981', '#F59E0B', '#7C3AED', '#EF4444', '#06B6D4', '#EC4899', '#84CC16'],
  },
];

export function getPaletteById(paletteId: string): ColorPalette {
  return COLOR_PALETTES.find((p) => p.id === paletteId) ?? COLOR_PALETTES[0];
}
