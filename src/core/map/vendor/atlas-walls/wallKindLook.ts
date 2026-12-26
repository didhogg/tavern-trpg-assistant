// Copied from Atlas VTT 0.12.1 (AGPL-3.0-only), src/app/pixi/vision/wallKindLook.ts.
// Modified 2026-12-26: kept only the pure layout (kindStrokes, kindDots and their constants) for Canvas2D drawing;
// the Pixi drawing and WallSegment helpers are left out; `blocks` is its own type here.

export type Blocks = 'sight' | 'light' | 'movement' | undefined;

/** Strokes and gaps in turn, in screen pixels. */
export const PATTERNS = { sight: [12, 7], light: [10, 4, 2, 4], movement: [3, 5] } as const;
/** Width of the line on screen, and how far its casing shows on either side. */
export const WIDTH = 3;
export const CASING = 1.25;
/** The most strokes one wall is drawn with: a long wall seen from close up gets a coarser pattern instead of thousands. */
const MAX_STROKES = 300;
/** A limited wall's dots: how far apart on screen, and their radius. */
const DOT_STEP = 4.5;
export const DOT_RADIUS = 1.6;
const MAX_DOTS = 600;
/** The dark middle of a secret door's strokes and dots, as a share of their width. */
export const HOLLOW = 0.4;

/** The stretch of a wall to lay out (distances from its first end), and how many times coarser than its own size the pattern is. */
export interface KindSpan {
  from: number;
  to: number;
  coarsen: number;
}

/**
 * The strokes of a wall of `length` world pixels at `zoom` screen pixels per world pixel, as
 * distances from its first end: the pattern of what it blocks, laid out from that end. With a
 * `span`, only the strokes that reach into it: the pattern stays where it is on the wall
 * whatever part of it is asked for.
 */
export function kindStrokes(length: number, zoom: number, blocks: Blocks, span?: KindSpan): [from: number, to: number][] {
  if (!(length > 0) || !(zoom > 0)) return [[0, length > 0 ? length : 0]];
  const from = Math.max(0, span?.from ?? 0), to = Math.min(length, span?.to ?? length);
  if (!blocks) return [[from, to]];
  const pattern = PATTERNS[blocks];
  const period = pattern.reduce((sum, part) => sum + part, 0);
  // Screen pixels to world pixels, coarser where the stretch would take too many strokes.
  const scale = Math.max((span?.coarsen ?? 1) / zoom, ((to - from) * pattern.length) / (2 * period * MAX_STROKES));
  const strokes: [number, number][] = [];
  let at = Math.floor(from / (period * scale)) * period * scale;
  for (let i = 0; at < to; i++) {
    const part = pattern[i % pattern.length]! * scale;
    if (i % 2 === 0 && at + part > from) strokes.push([at, Math.min(at + part, length)]);
    at += part;
  }
  return strokes;
}

/**
 * The dots of a limited wall, as distances from its first end: spread evenly over each stroke
 * of what it blocks, `DOT_STEP` screen pixels apart, one at least to a stroke.
 */
export function kindDots(length: number, zoom: number, blocks: Blocks, limited = true, span?: KindSpan): number[] {
  if (!limited || !(length > 0) || !(zoom > 0)) return [];
  const stretch = Math.min(length, span?.to ?? length) - Math.max(0, span?.from ?? 0);
  const step = Math.max((DOT_STEP * (span?.coarsen ?? 1)) / zoom, stretch / MAX_DOTS);
  return kindStrokes(length, zoom, blocks, span).flatMap(([from, to]) => {
    const count = Math.max(1, Math.round((to - from) / step));
    return Array.from({ length: count }, (_, i) => from + ((i + 0.5) * (to - from)) / count);
  });
}
