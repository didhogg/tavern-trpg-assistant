// 场景里的资料图钉（P8-3 2B，设计 D16-E）：从【库】导入的冒险地图，作者导入把编号区块存成官方地图笔记图钉（Scene.notes[]），
//   图钉记着它指回库里的哪个区块（flags.trpg-assistant.libRef：资料类型、书 / 冒险、来源、区块编号、小标题）。
//   这里把它们现算成一个只读的图层视图（MapLayer，同「统一视图」其余图层一个形状），画布、左栏要素、详情都不用另认一种东西；
//   不写存档、不改官方 Scene.notes。没有 libRef 的笔记标记（别的来源）不在这里。
import type { MapFeature, MapLayer } from './layers'
import { MAP_FLAG } from './data'

type Doc = Record<string, unknown>
const isObject = (v: unknown): v is Doc => !!v && typeof v === 'object' && !Array.isArray(v)
const str = (v: unknown): string => (typeof v === 'string' ? v : '')

/** 图钉指回库里的哪里：libRef 里作者写的，加上这张图落地时记的资料编号（libraryMap.set）。 */
export interface PinLibRef { set: string; prop: 'adventure' | 'book'; corpus: string; source: string; area: string; anchor: string }
export const PIN_LAYER_PREFIX = 'pins.'
export const LIB_REF_KEY = 'libRef'

export function pinLibRef(set: string, raw: unknown): PinLibRef | null {
  if (!isObject(raw) || !set) return null
  const prop = raw.prop === 'adventure' || raw.prop === 'book' ? raw.prop : null
  const corpus = str(raw.corpus)
  const area = str(raw.area)
  return prop && corpus && area ? { set, prop, corpus, source: str(raw.source), area, anchor: str(raw.anchor) } : null
}

/** 全部场景里带库来源的图钉 → 只读图层（每张图、每个层级一层）。 */
export function scenePinLayers(scenes: readonly unknown[]): MapLayer[] {
  const out: MapLayer[] = []
  for (const s of scenes) {
    if (!isObject(s) || typeof s._id !== 'string' || !Array.isArray(s.notes)) continue
    const flags = isObject(s.flags) && isObject(s.flags[MAP_FLAG]) ? s.flags[MAP_FLAG] as Doc : {}
    const lib = isObject(flags.libraryMap) ? flags.libraryMap : null
    const set = lib ? str(lib.set) : ''
    const byLevel = new Map<string, MapFeature[]>()
    for (const n of s.notes) {
      if (!isObject(n) || typeof n._id !== 'string' || typeof n.x !== 'number' || typeof n.y !== 'number') continue
      const nf = isObject(n.flags) && isObject(n.flags[MAP_FLAG]) ? n.flags[MAP_FLAG] as Doc : {}
      const ref = pinLibRef(set, nf[LIB_REF_KEY])
      if (!ref) continue
      const levels = Array.isArray(n.levels) ? n.levels.filter((x): x is string => typeof x === 'string') : []
      const key = levels.length === 1 ? levels[0]! : ''
      const feature: MapFeature = { id: n._id, geometry: { type: 'Point', coordinates: [n.x, n.y] }, properties: { name: str(n.text) || ref.anchor || ref.area, [LIB_REF_KEY]: ref } }
      byLevel.set(key, [...(byLevel.get(key) ?? []), feature])
    }
    for (const [level, features] of byLevel) {
      out.push({
        id: `${PIN_LAYER_PREFIX}${s._id}${level ? `.${level}` : ''}`, scene: s._id, ...(level ? { level } : {}), name: '资料图钉', space: 'px',
        kind: 'place', fields: { name: 'name' }, style: {}, features, origin: { type: 'legacy', original: 'none' },
        spatial: { nearby: true, chain: false }, count: features.length, loaded: 'all', caps: { coords: false, geojson: false, original: 'none' }, readonly: true,
      })
    }
  }
  return out
}
