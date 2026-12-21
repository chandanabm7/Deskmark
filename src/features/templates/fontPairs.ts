import type { FontPair, FontPairId } from '@/types/template';

export const FONT_PAIRS: FontPair[] = [
  {
    id: 'modern',
    name: 'Modern',
    heading: 'Space Grotesk',
    body: 'DM Sans',
    headingStack: "'Space Grotesk', 'DM Sans', sans-serif",
    bodyStack: "'DM Sans', 'Hanken Grotesk', sans-serif",
  },
  {
    id: 'editorial',
    name: 'Editorial',
    heading: 'Fraunces',
    body: 'Karla',
    headingStack: "'Fraunces', Georgia, serif",
    bodyStack: "'Karla', 'DM Sans', sans-serif",
  },
  {
    id: 'formal',
    name: 'Formal',
    heading: 'Libre Baskerville',
    body: 'Public Sans',
    headingStack: "'Libre Baskerville', Georgia, serif",
    bodyStack: "'Public Sans', 'DM Sans', sans-serif",
  },
  {
    id: 'ledger',
    name: 'Ledger',
    heading: 'IBM Plex Serif',
    body: 'IBM Plex Sans',
    headingStack: "'IBM Plex Serif', Georgia, serif",
    bodyStack: "'IBM Plex Sans', 'DM Sans', sans-serif",
  },
  {
    id: 'mono',
    name: 'Mono',
    heading: 'IBM Plex Mono',
    body: 'IBM Plex Mono',
    headingStack: "'IBM Plex Mono', ui-monospace, monospace",
    bodyStack: "'IBM Plex Mono', ui-monospace, monospace",
  },
  {
    id: 'geometric',
    name: 'Geometric',
    heading: 'Bricolage Grotesque',
    body: 'Hanken Grotesk',
    headingStack: "'Bricolage Grotesque', 'Hanken Grotesk', sans-serif",
    bodyStack: "'Hanken Grotesk', 'DM Sans', sans-serif",
  },
];

export function getFontPair(id: FontPairId): FontPair {
  return FONT_PAIRS.find((pair) => pair.id === id) ?? FONT_PAIRS[0]!;
}
