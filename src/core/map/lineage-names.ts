// 断链里写的那个名字（单元 3 §2.5）：离开战役时每样东西现在叫什么。人物从人物完整数据里读，物品写“人物 · 物品”，地图、地点、笔记从地图块里读。
//   人物、物品接回来时也问这里：名字和断链里写的一样才算同一个。
import { featureName, type MapFeature, type MapLayer } from './layers'
import type { ExtKind } from './lineage'
import { actorDocName, actorItemName } from './targets'

type Row = Record<string, unknown>
const isObject = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const list = (v: unknown): Row[] => (Array.isArray(v) ? v.filter(isObject) : [])
/** 叫什么；没有这个东西、读不出 = null。 */
export type NameOf = (kind: ExtKind, key: string) => string | null

/** 人物、物品现在叫什么；这个编号没有 = null。物品的编号是“人物编号/物品编号”。 */
export function peopleNames(kernel: unknown): NameOf {
  const actor = (id: string): string | null => { const row = isObject(kernel) ? list(kernel.actors).find((a) => a.id === id) : undefined; return row ? actorDocName(kernel, id) ?? (typeof row.name === 'string' && row.name ? row.name : null) : null }
  return (kind, key) => {
    if (kind === 'actor') return actor(key)
    if (kind !== 'item') return null
    const i = key.indexOf('/'), who = i > 0 ? actor(key.slice(0, i)) : null, it = who === null ? null : actorItemName(kernel, key.slice(0, i), key.slice(i + 1))
    return it && typeof it === 'object' ? `${who} · ${it.name}` : null
  }
}
export function namesOf(block: Row, kernel: unknown): NameOf {
  const people = peopleNames(kernel), named = (rows: unknown, id: string): string | null => { const n = list(rows).find((x) => x._id === id)?.name; return typeof n === 'string' && n ? n : null }
  return (kind, key) => {
    if (kind === 'scene') return named(block.scenes, key)
    if (kind === 'note') return named(block.journal, key)
    if (kind !== 'feature') return people(kind, key)
    const i = key.indexOf('/'), l = list(block.layers).find((x) => x.id === key.slice(0, i)), f = l && isObject(l.data) ? list(l.data.features).find((x) => String(x.id) === key.slice(i + 1)) : undefined
    return l && f && isObject(f.properties) ? featureName({ fields: {}, ...l } as unknown as MapLayer, f as unknown as MapFeature) || null : null
  }
}
