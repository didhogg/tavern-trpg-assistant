// 搬自 Atlas VTT 0.12.1 `src/app/pixi/lighting/lightMarker.ts` 的纯函数（见 README.md）。原样。
import { mapMarkerScale } from './mapMarkerScale'

/** Screen pixels at marker scale 1. A light's badge is smaller than a note pin's (20). */
export const LIGHT_MARKER_RADIUS = 14;
export const LIGHT_MARKER_GLYPH_SIZE = 18;
/** A little wider than the badge, so its edge is easy to press. */
export const LIGHT_MARKER_HIT_RADIUS = 16;

/** Colours below this contrast against the badge are moved towards black or white until they reach it. */
const MIN_GLYPH_CONTRAST = 3;
const FALLBACK_COLOR = 0xffcc66;
function channels(color: number): [number, number, number] {
  return [(color >> 16) & 0xff, (color >> 8) & 0xff, color & 0xff];
}

function luminance(color: number): number {
  const [r, g, b] = channels(color).map((channel) => {
    const value = channel / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio of two colours, 1 to 21. */
export function contrast(a: number, b: number): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}

function mix(color: number, towards: number, amount: number): number {
  const from = channels(color);
  const to = channels(towards);
  const [r, g, b] = from.map((channel, index) => Math.round(channel + (to[index]! - channel) * amount)) as [number, number, number];
  return (r << 16) | (g << 8) | b;
}

/**
 * `color` as it reads on `background`: unchanged where it contrasts enough, else moved towards
 * black on a light badge and towards white on a dark one, no further than needed, so a pale
 * lantern keeps its hue on the light theme's badge.
 */
export function readableTint(color: number, background: number): number {
  if (contrast(color, background) >= MIN_GLYPH_CONTRAST) return color;
  const towards = luminance(background) > 0.5 ? 0x000000 : 0xffffff;
  let low = 0;
  let high = 1;
  for (let i = 0; i < 12; i++) {
    const amount = (low + high) / 2;
    if (contrast(mix(color, towards, amount), background) >= MIN_GLYPH_CONTRAST) high = amount;
    else low = amount;
  }
  return mix(color, towards, high);
}

/** `#rrggbb` as a number; a warm light colour for anything else. */
export function lightColorNumber(color: string): number {
  return /^#[0-9a-f]{6}$/i.test(color) ? Number.parseInt(color.slice(1), 16) : FALLBACK_COLOR;
}

/** World radius within which a press at viewport `zoom` hits a marker. */
export function lightMarkerHitRadius(zoom: number): number {
  return LIGHT_MARKER_HIT_RADIUS * mapMarkerScale(zoom);
}
