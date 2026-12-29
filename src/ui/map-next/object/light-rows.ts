// 右栏里一盏灯的每一项（6C-1 §4）：改哪个字段写哪个，灯的其他设置原样。手机上只用右栏也能改完。
import { useLightTool } from '../light-tool'
import { useMapStore } from '../../../stores/map'
import { withZone, zoneOf } from '../../../core/map/dark-zones'
import { currentVersionOf } from '../../../core/map/versions'
import { animationOf, LIGHT_ANIMATIONS, LIGHT_WHEN, whenOf, withAnimation, type LightAnimationId, type LightDoc } from '../../../core/map/light-edits'
import { RO_EDIT } from '../texts'
import type { DetailRow } from './object-model'

type Doc = Record<string, unknown>
const cfg = (l: LightDoc): Doc => (l.config ?? {}) as Doc
const num = (v: unknown, d: number): number => (typeof v === 'number' && Number.isFinite(v) ? v : d)
/** 常用色：Atlas 灯光预设用的几种。 */
const COLORS = [['#ffb347', '烛黄'], ['#ff9a3c', '火橙'], ['#ffd28a', '暖黄'], ['#ffc46b', '琥珀'], ['#fff1d6', '日白'], ['#8fb8ff', '冷蓝'], ['#8f7cf0', '暗紫']] as const

export function lightRows(id: string, unit: string): DetailRow[] | null {
  const tool = useLightTool(), map = useMapStore(), light = tool.lights.find((l) => l._id === id)
  if (!light) return null
  const ro = map.readOnly, c = cfg(light)
  const save = async (make: (l: LightDoc) => LightDoc): Promise<string | undefined> => { const now = tool.lights.find((l) => l._id === id); return now && await tool.write([make(now)]) ? undefined : '没改成' }
  const setConfig = (patch: Doc) => save((l) => ({ ...l, config: { ...cfg(l), ...patch } }))
  const set = (patch: Doc) => save((l) => ({ ...l, ...patch }))
  /** 一个数：shown = 格子里写的；write 交回要写的。 */
  const number = (key: string, label: string, value: number, write: (v: number) => Promise<string | undefined>, o: { unit?: string; min?: number; max?: number } = {}): DetailRow => ({
    key, label, value: String(value), ...(o.unit ? { unit: o.unit } : {}),
    ...(ro ? { locked: RO_EDIT } : { start: String(value), save: (s: string) => { const v = Number(s.trim()); return !s.trim() || !Number.isFinite(v) || v < (o.min ?? -Infinity) || v > (o.max ?? Infinity) ? `写一个${o.min !== undefined ? ` ${o.min}${o.max !== undefined ? ` 到 ${o.max}` : ' 以上'} 的` : ''}数` : write(v) } }),
  })
  const flag = (key: string, label: string, on: boolean, write: (v: boolean) => void): DetailRow => ({ key, label, value: on ? '是' : '否', toggle: { on, set: write }, ...(ro ? { locked: RO_EDIT } : {}) })
  const menu = (key: string, label: string, value: string, items: ReadonlyArray<{ key: string; label: string }>, run: (k: string) => void): DetailRow => ({ key, label, value, ...(ro ? { locked: RO_EDIT } : { menu: { label: '换', items: [...items], run } }) })
  const preset = tool.presets.find((p) => p.id === tool.presetOfSelected), range = tool.rangeFacts(light)
  const color = typeof c.color === 'string' ? c.color : ''
  const anim = (c.animation ?? {}) as Doc, motion = [typeof anim.speed === 'number' ? `速度 ${anim.speed}` : '', typeof anim.intensity === 'number' ? `强度 ${anim.intensity}` : ''].filter(Boolean).join(' · ')
  const baked = map.level ? currentVersionOf(map.level as never)?.environment?.baked : undefined
  return [
    flag('on', '开着', light.hidden !== true, (v) => void set({ hidden: !v })),
    ...(tool.presets.length ? [menu('preset', '预设', preset?.label ?? '自定', tool.presets.map((p) => ({ key: p.id, label: p.label })), (k) => { const p = tool.presets.find((x) => x.id === k); if (p) void tool.usePreset(p) })] : []),
    number('bright', '亮光', num(c.bright, 0), async (v) => ((await tool.setRange(id, { bright: v })) ? undefined : '没改成'), { unit, min: 0 }),
    { ...number('dim', '微光', num(c.dim, 0), async (v) => ((await tool.setRange(id, { dim: v })) ? undefined : '没改成'), { unit, min: 0 }), ...(range.fallback ? { note: `默认 ${range.fallback.bright} / ${range.fallback.dim}` } : {}), ...(range.changed && !ro ? { act: { label: '用回默认', icon: 'arrow-counter-clockwise', run: () => void tool.resetRange(id) } } : {}) },
    number('elevation', '高度', num(light.elevation, 0), (v) => set({ elevation: v }), { unit }),
    { key: 'color', label: '颜色', value: color || '白光', ...(ro ? { locked: RO_EDIT } : {
      start: color, save: (s: string) => (!s.trim() ? setConfig({ color: null }) : /^#[0-9a-f]{6}$/i.test(s.trim()) ? setConfig({ color: s.trim().toLowerCase() }) : '写成 #ff9a3c 这样'),
      menu: { label: '常用色', items: [...COLORS.map(([k, name]) => ({ key: k, label: name })), { key: 'none', label: '白光' }], run: (k: string) => void setConfig({ color: k === 'none' ? null : k }) },
    }) },
    number('alpha', '色浓', Math.round(num(c.alpha, 0.5) * 100), (v) => setConfig({ alpha: v / 100 }), { unit: '%', min: 0, max: 100 }),
    number('luminosity', '亮度', Math.round(num(c.luminosity, 0.5) * 100), (v) => setConfig({ luminosity: v / 100 }), { unit: '%', min: 0, max: 100 }),
    number('angle', '角度', num(c.angle, 360), (v) => setConfig({ angle: v }), { unit: '°', min: 0, max: 360 }),
    number('rotation', '朝向', num(light.rotation, 0), (v) => set({ rotation: ((v % 360) + 360) % 360 }), { unit: '°' }),
    menu('animation', '动画', LIGHT_ANIMATIONS.find((a) => a.id === animationOf(light))!.label, LIGHT_ANIMATIONS.map((a) => ({ key: a.id, label: a.label })), (k) => void save((l) => withAnimation(l, k as LightAnimationId))),
    ...(motion ? [{ key: 'motion', label: '动画速度、强度', value: motion }] : []),
    menu('when', '什么时候亮', LIGHT_WHEN.find((w) => w.id === whenOf(light))?.label ?? '自定区间', LIGHT_WHEN.map((w) => ({ key: w.id, label: w.label })), (k) => void setConfig({ darkness: { ...(c.darkness as Doc | undefined), min: LIGHT_WHEN.find((w) => w.id === k)!.min, max: 1 } })),
    flag('negative', '黑暗（吞光）', c.negative === true, (v) => void setConfig({ negative: v })),
    number('priority', '优先级', num(c.priority, 0), (v) => setConfig({ priority: v }), { min: 0 }),
    flag('walls', '受墙阻挡', light.walls !== false, (v) => void set({ walls: v })),
    flag('vision', '提供视野', light.vision === true, (v) => void set({ vision: v })),
    ...(typeof baked === 'boolean' ? [{ key: 'baked', label: '光已画在底图里', value: baked ? '是' : '否' }] : []),
  ]
}

const HOW = ['设为', '调亮', '调暗']
/** 明暗区的两项：方式和数。不是明暗区 = null。 */
export function zoneRows(id: string): DetailRow[] | null {
  const tool = useLightTool(), map = useMapStore(), region = tool.regions.find((r) => r._id === id), zone = zoneOf(region)
  if (!region || !zone) return null
  const put = (patch: Parameters<typeof withZone>[1]) => map.applySceneBatch('regions', { put: [withZone(region, patch)], remove: [] })
  const value = String(Math.round(zone.modifier * 100))
  return [
    { key: 'zone-mode', label: '明暗方式', value: HOW[zone.mode] ?? HOW[0]!, ...(map.readOnly ? { locked: RO_EDIT } : { menu: { label: '换', items: HOW.map((label, i) => ({ key: String(i), label })), run: (k: string) => void put({ mode: Number(k) }) } }) },
    { key: 'zone-value', label: '暗度', value, unit: '%', ...(map.readOnly ? { locked: RO_EDIT } : { start: value, save: async (s: string) => { const v = Number(s.trim()); if (!s.trim() || !(v >= 0 && v <= 100)) return '写一个 0 到 100 的数'; await put({ modifier: v / 100 }); return undefined } }) },
  ]
}
