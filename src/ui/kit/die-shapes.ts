export type DieShapeKind = 'coin' | 'd3' | 'd4' | 'd6' | 'd8' | 'd10' | 'd12' | 'd20' | 'd100' | 'fate'

export interface DieFacet {
  tag: 'path' | 'polygon' | 'rect' | 'circle'
  attrs: Record<string, string | number>
  shade?: 'lit' | 'mid' | 'deep' | 'rim'
}

export interface DieShapeDef {
  viewBox: string
  facets: DieFacet[]
  textX: number
  textY: number
  baseFont: number
}

/**
 * 开源多切面骰子矢量图：
 * - d4 / d6 / d8 / d10 / d12 / d20 / d100 源自 Foundry dnd5e 6.1.x（MIT）`icons/svg/dice/*.svg`；
 * - d2 硬币 / d3 / dF 命运骰按同风格矢量几何制作（见 THIRD_PARTY_NOTICES.md）。
 * 所有切面不写死色号，由 DieIcon.vue 按主题令牌统一着色并在中央显示数字或符号。
 */
export const DIE_SHAPES: Record<DieShapeKind, DieShapeDef> = {
  coin: {
    viewBox: '0 0 100 100',
    textX: 50,
    textY: 52,
    baseFont: 36,
    facets: [
      { tag: 'circle', attrs: { cx: 50, cy: 50, r: 42 }, shade: 'mid' },
      { tag: 'circle', attrs: { cx: 50, cy: 50, r: 33 }, shade: 'lit' },
    ],
  },
  d3: {
    viewBox: '0 0 100 100',
    textX: 50,
    textY: 56,
    baseFont: 34,
    facets: [
      { tag: 'polygon', attrs: { points: '50,8 92,36 76,88 24,88 8,36' }, shade: 'mid' },
      { tag: 'polygon', attrs: { points: '50,8 92,36 50,52' }, shade: 'lit' },
      { tag: 'polygon', attrs: { points: '50,8 8,36 50,52' }, shade: 'deep' },
    ],
  },
  d4: {
    viewBox: '0 0 74 70',
    textX: 37,
    textY: 45,
    baseFont: 22,
    facets: [
      { tag: 'polygon', attrs: { points: '36.4 41.9 36.4 0.2 0.3 62.8' }, shade: 'lit' },
      { tag: 'polygon', attrs: { points: '73.7 62.8 37.6 0.2 37.6 41.9' }, shade: 'mid' },
      { tag: 'polygon', attrs: { points: '73.1 63.8 37 42.9 0.9 63.8' }, shade: 'deep' },
    ],
  },
  d6: {
    viewBox: '0 0 64 64',
    textX: 32,
    textY: 33,
    baseFont: 25,
    facets: [
      { tag: 'rect', attrs: { x: 6, y: 6, width: 52, height: 52, rx: 8 }, shade: 'mid' },
      { tag: 'rect', attrs: { x: 11, y: 11, width: 42, height: 42, rx: 5 }, shade: 'lit' },
    ],
  },
  d8: {
    viewBox: '40 40 84 99',
    textX: 82,
    textY: 94,
    baseFont: 34,
    facets: [
      { tag: 'path', attrs: { d: 'm42.8 107.7 38.9-67.6 39.2 67.3z' }, shade: 'lit' },
      { tag: 'path', attrs: { d: 'm40.6 107.4-0.6-38.4 39.4-29z' }, shade: 'mid' },
      { tag: 'path', attrs: { d: 'm122.8 107 0.6-37.7-39.6-29.3z' }, shade: 'deep' },
      { tag: 'path', attrs: { d: 'm81.7 138.7-38.9-29 78.1-0.6z' }, shade: 'deep' },
    ],
  },
  d10: {
    viewBox: '36 36 104 102',
    textX: 89,
    textY: 91,
    baseFont: 38,
    facets: [
      { tag: 'path', attrs: { d: 'm90.4 41.2-30.9 64.9 28.4 18.6 30.8-18.6z' }, shade: 'lit' },
      { tag: 'path', attrs: { d: 'm91.9 40.1 28.6 65.3 16.6-5.4 1.1-26.4z' }, shade: 'mid' },
      { tag: 'path', attrs: { d: 'm88.9 126.2v10l47.6-33.6-15.9 4.5z' }, shade: 'deep' },
      { tag: 'path', attrs: { d: 'm88.9 40.4-31.2 65.1-16.3-7-1.4-26.5z' }, shade: 'mid' },
      { tag: 'path', attrs: { d: 'm86.8 126v10.2l-45.6-35.2 15.8 6.2z' }, shade: 'deep' },
    ],
  },
  d12: {
    viewBox: '0 0 95 98',
    textX: 47.5,
    textY: 48,
    baseFont: 31,
    facets: [
      { tag: 'path', attrs: { d: 'm31.6 71.8-10.6-31.8 26.9-21.1 27.5 21.1-10.2 32.3z' }, shade: 'lit' },
      { tag: 'path', attrs: { d: 'm0 33.3 0.9 31.9 17.2 23.6 12.2-15.1-11.3-34.2z' }, shade: 'mid' },
      { tag: 'path', attrs: { d: 'm64.8 74.5-33.5-0.2-10.8 15.2 27.1 8.4 27.7-8.8z' }, shade: 'deep' },
      { tag: 'path', attrs: { d: 'm1.6 32.3 16.9-22.7 28-9.6v16.9l-27 21.3z' }, shade: 'mid' },
      { tag: 'path', attrs: { d: 'm49.8 0 27.7 9.3 16.2 23.3-17 6-27.1-21.4z' }, shade: 'mid' },
      { tag: 'path', attrs: { d: 'm67.1 73.2 10.4-31.8 16.8-5.8-0.1 28.6-16.6 23.3z' }, shade: 'deep' },
    ],
  },
  d20: {
    viewBox: '0 0 314 314',
    textX: 157,
    textY: 162,
    baseFont: 102,
    facets: [
      { tag: 'path', attrs: { d: 'm153.5 0c-0.6 0-1.2 0.2-1.6 0.7l-80.7 96.5c-1.3 1.7-1.4 2.1 0.4 2.1l161.6-0.4c2.2-0.2 2.2-0.1 0.8-2l-79.3-96.5c-0.2-0.3-0.6-0.4-1.2-0.4z' }, shade: 'mid' },
      { tag: 'path', attrs: { d: 'm169 8.6 72.7 88.5c1 1.2 1.2 1.2 2.9 0.4l38.4-17.6c2.5-1.1 2.2-1.4 0.5-2.5z' }, shade: 'deep' },
      { tag: 'path', attrs: { d: 'm135.1 11.8c0-0.1-0.6 0.4-2 1.3l-105.6 69.5 33.1 15c1.7 0.6 2.2 0.6 3.4-0.8l69.7-83.2c1-1.1 1.5-1.7 1.5-1.8z' }, shade: 'mid' },
      { tag: 'path', attrs: { d: 'm288.7 84.1c-0.3 0-0.8 0.2-1.6 0.5l-39.4 18c-1.4 0.6-1.3 1.5-0.8 2.6l45.8 116.2-3.3-135.3c-0.1-1.5-0.1-2-0.7-2z' }, shade: 'deep' },
      { tag: 'path', attrs: { d: 'm24.5 87.7-4.2 131.6 38.8-113.9c0.6-1.7 0.6-1.8-0.6-2.3z' }, shade: 'deep' },
      { tag: 'path', attrs: { d: 'm235.4 104.8-165.3 0.4c-2.4 0-2.3 0-1.1 1.9l83.9 141.5c1.4 2.2 1.3 2.1 2.7-0.1l80.6-141.8c0.7-1.1 1.2-1.9-0.9-2z' }, shade: 'lit' },
      { tag: 'path', attrs: { d: 'm242 108.5c-0.2 0.1-0.3 0.6-0.8 1.5l-81.2 142.8c-0.9 1.5-1.1 2 1 1.7l128.8-17.7c2-0.5 2-1.2 1.3-3.2l-48.6-123.5c-0.3-1.2-0.5-1.7-0.6-1.6z' }, shade: 'mid' },
      { tag: 'path', attrs: { d: 'm63.8 109.8c-0.2 0.1-0.3 0.7-0.6 1.6l-41.2 121.2c-0.7 2.6-0.8 3.5 1.8 4l123.1 17.8c2.3 0.4 2-0.8 1.5-2l-83.8-141.3c-0.5-1.1-0.7-1.4-0.9-1.3z' }, shade: 'mid' },
      { tag: 'path', attrs: { d: 'm31.8 243.7 120.8 68.5c1.6 0.9 1.9 0.6 1.7-1l-2.6-48.1c-0.1-1.6-0.3-2.2-1.9-2.4z' }, shade: 'deep' },
      { tag: 'path', attrs: { d: 'm281.5 243.8-122.6 17c-1.6 0.2-1.3 1-1.3 2.2l2.6 48.9c0.1 1.5 0.1 2 1.9 1.1z' }, shade: 'deep' },
    ],
  },
  d100: {
    viewBox: '0 0 144 110',
    textX: 80,
    textY: 57,
    baseFont: 42,
    facets: [
      // 复用 Foundry dnd5e d10.svg 几何叠排成经典双十面百分骰（左后十位 + 右前个位）
      { tag: 'path', attrs: { transform: 'translate(-24 -28)', d: 'm90.4 41.2-30.9 64.9 28.4 18.6 30.8-18.6z' }, shade: 'deep' },
      { tag: 'path', attrs: { transform: 'translate(-24 -28)', d: 'm88.9 40.4-31.2 65.1-16.3-7-1.4-26.5z' }, shade: 'mid' },
      { tag: 'path', attrs: { transform: 'translate(-24 -28)', d: 'm86.8 126v10.2l-45.6-35.2 15.8 6.2z' }, shade: 'deep' },
      { tag: 'path', attrs: { transform: 'translate(-5 -28)', d: 'm90.4 41.2-30.9 64.9 28.4 18.6 30.8-18.6z' }, shade: 'lit' },
      { tag: 'path', attrs: { transform: 'translate(-5 -28)', d: 'm91.9 40.1 28.6 65.3 16.6-5.4 1.1-26.4z' }, shade: 'mid' },
      { tag: 'path', attrs: { transform: 'translate(-5 -28)', d: 'm88.9 126.2v10l47.6-33.6-15.9 4.5z' }, shade: 'deep' },
      { tag: 'path', attrs: { transform: 'translate(-5 -28)', d: 'm88.9 40.4-31.2 65.1-16.3-7-1.4-26.5z' }, shade: 'mid' },
      { tag: 'path', attrs: { transform: 'translate(-5 -28)', d: 'm86.8 126v10.2l-45.6-35.2 15.8 6.2z' }, shade: 'deep' },
    ],
  },
  fate: {
    viewBox: '0 0 64 64',
    textX: 32,
    textY: 33,
    baseFont: 28,
    facets: [
      { tag: 'rect', attrs: { x: 7, y: 7, width: 50, height: 50, rx: 10 }, shade: 'deep' },
      { tag: 'rect', attrs: { x: 11, y: 11, width: 42, height: 42, rx: 7 }, shade: 'lit' },
    ],
  },
}

export function resolveDieShape(sides: number, special?: 'coin' | 'fate'): DieShapeKind {
  if (special === 'coin' || sides === 2) return 'coin'
  if (special === 'fate') return 'fate'
  if (sides === 3) return 'd3'
  if (sides === 4) return 'd4'
  if (sides === 6) return 'd6'
  if (sides === 8) return 'd8'
  if (sides === 10) return 'd10'
  if (sides === 12) return 'd12'
  if (sides === 20) return 'd20'
  if (sides >= 100) return 'd100'
  return ([4, 6, 8, 10, 12, 20, 100] as const).find((f) => sides <= f) === 4
    ? 'd4'
    : sides <= 6
      ? 'd6'
      : sides <= 8
        ? 'd8'
        : sides <= 10
          ? 'd10'
          : sides <= 12
            ? 'd12'
            : sides <= 20
              ? 'd20'
              : 'd100'
}
