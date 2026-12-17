import type { ReactNode } from 'react';
import type { MarkerCategory } from '../sim/strategicMap';

const GLYPHS: Record<MarkerCategory, ReactNode> = {
  operacao: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 16 L16 8 M10 8 H16 V14" />
    </>
  ),
  escola: (
    <>
      <path d="M3 6.5 C5.5 5 8.5 5 12 6.8 C15.5 5 18.5 5 21 6.5 V18 C18.5 16.5 15.5 16.5 12 18.2 C8.5 16.5 5.5 16.5 3 18 Z" />
      <path d="M12 6.8 V18.2 M6 9.2 C7.5 8.9 9 9 10 9.5 M14 9.5 C15 9 16.5 8.9 18 9.2" />
    </>
  ),
  estradas: (
    <>
      <path d="M5 19 L10 5 M14 19 L19 5" />
      <path d="M7.2 14 H16.8 M9.1 9 H14.9" />
    </>
  ),
  saude: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="1.5" />
      <path d="M12 8 V16 M8 12 H16" />
    </>
  ),
  aldeamento: (
    <>
      <path d="M3 12 L12 5 L21 12" />
      <path d="M5.5 12 V19 H18.5 V12" />
      <path d="M10 19 V14.5 H14 V19" />
    </>
  ),
  guarnicao: (
    <>
      <path d="M4 20 V8 H7 V5 H9.5 V8 H11.25 V5 H13.75 V8 H15.5 V5 H18 V8 H20 V20 Z" />
      <path d="M9 20 V15.5 H15 V20" />
    </>
  ),
  mobilizacao: (
    <>
      <path d="M6 21 V4" />
      <path d="M6 5 L18 8.5 L13.5 11.5 L18 14.5 L6 11.5 Z" />
    </>
  ),
  coacao: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="1.5" />
      <path d="M8 4 V20 M12 4 V20 M16 4 V20" />
    </>
  ),
};

interface MapGlyphProps {
  category: MarkerCategory;
  size?: number;
  className?: string;
}

export function MapGlyph({ category, size = 24, className }: MapGlyphProps) {
  return (
    <svg
      className={`map-glyph ${className ?? ''}`.trim()}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      data-glyph={category}
    >
      {GLYPHS[category]}
    </svg>
  );
}
