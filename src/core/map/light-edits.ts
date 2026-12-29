// 场景里的灯（6C-1 §4）：放、改、换预设。写的是官方 AmbientLight 的字段，只动要改的那几项，导入灯的其他设置原样。纯函数。
//   距离按场景的单位写：预设按尺，米制图按 5 尺 = 1.5 米换。
//   “阴燃”官方灯没有这个动画：官方字段写最接近的火焰，真身记在插件标记 flags['trpg-assistant'].animation 里。
import { MAP_FLAG } from './data'
import type { LightPreset } from './sight-types'

type Doc = Record<string, unknown>
export type LightDoc = Doc & { _id: string; x: number; y: number }
const isObj = (v: unknown): v is Doc => !!v && typeof v === 'object' && !Array.isArray(v)
const obj = (v: unknown): Doc => (isObj(v) ? v : {})
const num = (v: unknown, d: number): number => (typeof v === 'number' && Number.isFinite(v) ? v : d)

/** 尺换成场景单位。认不出的单位按数字照写。 */
export function fromFeet(feet: number, units: unknown): number {
  const u = typeof units === 'string' ? units.trim().toLowerCase() : ''
  return /^(m|meters?|metres?|米)$/.test(u) ? Math.round(feet * 0.3 * 100) / 100 : feet
}

/** 动画：值 = 本插件的叫法；official = 写进官方字段的名字。 */
export const LIGHT_ANIMATIONS = [
  { id: 'none', label: '不动', official: null },
  { id: 'torch', label: '火把', official: 'torch' },
  { id: 'candle', label: '烛焰', official: 'flame' },
  { id: 'smoulder', label: '阴燃', official: 'flame' },
  { id: 'pulse', label: '脉动', official: 'pulse' },
  { id: 'magic', label: '魔法', official: 'energy' },
] as const
export type LightAnimationId = (typeof LIGHT_ANIMATIONS)[number]['id']

export function animationOf(light: Doc): LightAnimationId {
  const own = obj(obj(light.flags)[MAP_FLAG]).animation, type = obj(obj(light.config).animation).type
  if (own === 'smoulder' && type === 'flame') return 'smoulder'
  return LIGHT_ANIMATIONS.find((a) => a.official === type && a.id !== 'smoulder')?.id ?? 'none'
}
export function withAnimation<T extends Doc>(light: T, id: LightAnimationId): T {
  const config = obj(light.config), flags = obj(light.flags), { animation: _old, ...mine } = obj(flags[MAP_FLAG])
  const official = LIGHT_ANIMATIONS.find((a) => a.id === id)!.official
  return { ...light, config: { ...config, animation: { ...obj(config.animation), type: official } }, flags: { ...flags, [MAP_FLAG]: id === 'smoulder' ? { ...mine, animation: id } : mine } }
}

/** 什么时候亮：官方 config.darkness（暗度在这个区间才亮）。 */
export const LIGHT_WHEN = [{ id: 'always', label: '一直', min: 0 }, { id: 'dusk', label: '黄昏起', min: 0.5 }, { id: 'night', label: '夜里', min: 0.85 }] as const
export function whenOf(light: Doc): (typeof LIGHT_WHEN)[number]['id'] | 'custom' {
  const d = obj(obj(light.config).darkness), min = num(d.min, 0), max = num(d.max, 1)
  return max === 1 ? LIGHT_WHEN.find((w) => w.min === min)?.id ?? 'custom' : 'custom'
}

/** 亮度（1 = 正常）换成官方 luminosity：和 scene-lighting 读回来的算法对着。 */
const luminosityOf = (intensity: number): number => { const e = intensity < 1 ? intensity - 1 : (intensity - 1) * 2; return Math.round(((e + 1) / 2) * 1000) / 1000 }

/** 换成一种预设：半径、颜色、角度、动画、黑暗、优先级换掉；位置、高度、朝向和别的设置不动。 */
export function withPreset<T extends Doc>(light: T, preset: LightPreset, units: unknown): T {
  const config = obj(light.config)
  const next: T = {
    ...light,
    config: {
      ...config, bright: fromFeet(preset.bright, units), dim: fromFeet(preset.dim, units), color: preset.color,
      angle: preset.angle ?? 360, luminosity: luminosityOf(preset.intensity ?? 1), negative: preset.darkness === true, priority: preset.priority ?? 0,
    },
  }
  return withAnimation(next, LIGHT_ANIMATIONS.find((a) => a.official === (preset.animation ?? null) && a.id !== 'smoulder')?.id ?? 'none')
}

/** 现在和哪个预设一模一样（改过任何一项 = null）。 */
export function presetIdOf(light: Doc, presets: readonly LightPreset[], units: unknown): string | null {
  const key = (l: Doc): string => { const c = obj(l.config); return JSON.stringify([num(c.bright, 0), num(c.dim, 0), String(c.color ?? '').toLowerCase(), num(c.angle, 360), num(c.luminosity, 0.5), c.negative === true, num(c.priority, 0), animationOf(l)]) }
  return presets.find((p) => key(withPreset(light, p, units)) === key(light))?.id ?? null
}

/** 新放的一盏。没有预设（这个体系没登记）= 四周 20 / 40 尺的白光。 */
export function newLight(id: string, at: { x: number; y: number }, preset: LightPreset | null, units: unknown, more: { elevation?: number; level?: string | null } = {}): LightDoc {
  const base: LightDoc = {
    _id: id, x: Math.round(at.x), y: Math.round(at.y), elevation: more.elevation ?? 0, rotation: 0, walls: true, vision: false, hidden: false,
    ...(more.level ? { levels: [more.level] } : {}),
    config: { bright: fromFeet(20, units), dim: fromFeet(40, units), color: null, alpha: 0.5, angle: 360, luminosity: 0.5, darkness: { min: 0, max: 1 } },
  }
  return preset ? withPreset(base, preset, units) : base
}

/** 按住拖出来的半径：外圈 = 拖的距离，亮光占预设里的比例（没预设占一半）。 */
export function withReach<T extends Doc>(light: T, dim: number): T {
  const config = obj(light.config), was = num(config.dim, 0), share = was > 0 ? num(config.bright, 0) / was : 0.5
  const to = Math.max(0, Math.round(dim * 10) / 10)
  return { ...light, config: { ...config, dim: to, bright: Math.round(to * share * 10) / 10 } }
}
