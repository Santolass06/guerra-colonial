import type { Lang } from '../i18n';

const REPLACEMENTS: [RegExp, string][] = [
  [/convertida de TIFF para JPEG, recortada e redimensionada/g, 'converted from TIFF to JPEG, cropped and resized'],
  [/recortada e redimensionada/g, 'cropped and resized'],
  [/redimensionada; adaptação sob a mesma licença/g, 'resized; adaptation under the same licence'],
  [/recolhida e redimensionada/g, 'cropped and resized'],
  [/adaptação sob a mesma licença/g, 'adaptation under the same licence'],
  [/autor desconhecido/g, 'unknown author'],
  [/autor anónimo/g, 'anonymous author'],
  [/domínio público/g, 'public domain'],
  [/vista actual/g, 'current view'],
  [/\bvista de (\d{4})\b/g, '$1 view'],
  [/carimbo de 28 de agosto de 1968/g, 'exit stamp dated 28 August 1968'],
  [/imagem original, sem alterações/g, 'original image, unmodified'],
  [/redimensionada/g, 'resized'],
  [/recortada/g, 'cropped'],
  [/Fotografia:/g, 'Photograph:'],
];

/** Localise the PT photo credit and change-note strings used by portraits and places. */
export function localizedCreditText(text: string | undefined, lang: Lang): string {
  if (!text || lang === 'pt') return text ?? '';
  let out = text;
  for (const [pattern, replacement] of REPLACEMENTS) out = out.replace(pattern, replacement);
  return out;
}
