// 图层编号 → 它属于哪张图（P8-5E E1）：扩展挂接的持有者是「图层/要素」时，要知道它随哪张图走（放入、导出、删图都要）。
//   普通图层看 scene；来源图层（src.<来源>.<用途键>.<子层>，content/views.ts sourceLayerId）按来源记录里每处用途的前缀认回图。
import { useKeyOf } from './sources/records'
import type { SourceUse } from './sources/types'

type Doc = Record<string, unknown>
const isObject = (v: unknown): v is Doc => !!v && typeof v === 'object' && !Array.isArray(v)

/** 一个来源图层编号前缀（content/views.ts sourceLayerId 的写法：src.<来源>.<编码后的用途键>.<子层>）。 */
export const layerPrefix = (source: string, use: SourceUse): string => `src.${source}.${encodeURIComponent(useKeyOf(use))}.`

export function layerSceneResolver(block: Doc): (layer: string) => string | null {
  const arr = (k: string): Doc[] => (Array.isArray(block[k]) ? (block[k] as unknown[]).filter(isObject) as Doc[] : [])
  const own = new Map(arr('layers').map((l) => [String(l.id ?? l._id ?? ''), typeof l.scene === 'string' ? l.scene : '']))
  const prefixes: Array<[string, string]> = []
  for (const s of arr('sources')) for (const u of Array.isArray(s.uses) ? s.uses : []) if (isObject(u) && typeof u.scene === 'string') prefixes.push([layerPrefix(String(s.id ?? ''), u as unknown as SourceUse), u.scene])
  return (layer) => own.get(layer) || prefixes.find(([p]) => layer.startsWith(p))?.[1] || null
}

const TABLE = encodeURIComponent('table::')
/** 这一层是不是资料表。独立的表不属于哪张图，认它在不在要看来源记录。 */
export const onTableLayer = (layer: string): boolean => layer.startsWith('src.') && layer.split('.')[2] === TABLE
