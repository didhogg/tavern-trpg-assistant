// 地图库版本 = 原始版本 + 覆盖层（驾驶员 12-14，照【库】的覆盖做法）：
//   原始版本存完整清单；v2、v3… 只记和原始版本按编号不一样的条目（改了 / 加了的条目内容摘要 + 删了的键），读的时候现盖到原始版本上。
//   原始版本可以被「覆盖」改写，各版本的覆盖层原样不动，以后读出来就盖在新的原始版本上。
//   条目的键和战役修正层一样（merge.ts 的 entriesOf：scene / layer:编号 / feature:图层/要素 / note:编号 / nfolder:编号 / source:编号）。
import { isObject, jsonDiff } from '../../saves/state'
import type { BaseDocs, Doc, DocLinks } from '../overlay'
import { entriesOf, type Entry, type EntryKind } from './merge'

/** 一个版本的覆盖层：set = [键, 条目内容摘要]（按顺序），drop = 原始版本里被删掉的键。 */
export interface VersionLayer { set: [string, string][]; drop: string[] }

const kindOf = (key: string): EntryKind => (key === 'scene' ? 'scene' : (key.slice(0, key.indexOf(':')) as EntryKind))
const layerOfKey = (key: string): string | undefined => (key.startsWith('feature:') ? key.slice('feature:'.length, key.lastIndexOf('/')) : undefined)

/** 条目清单 → 一张图（图层头 + 它名下的要素按出现顺序装回去）。 */
export function docsFromEntries(entries: Iterable<Entry>): BaseDocs {
  const list = [...entries]
  const scene = list.find((e) => e.kind === 'scene')?.doc ?? {}
  const layers = list.filter((e) => e.kind === 'layer').map((e) => {
    const lid = e.key.slice('layer:'.length)
    return { ...e.doc, data: { ...(isObject(e.doc.data) ? e.doc.data : {}), features: list.filter((x) => x.kind === 'feature' && x.layer === lid).map((x) => x.doc) } }
  })
  return { scene, layers, notes: list.filter((e) => e.kind === 'note').map((e) => e.doc), nfolders: list.filter((e) => e.kind === 'nfolder').map((e) => e.doc), sources: list.filter((e) => e.kind === 'source').map((e) => e.doc) }
}

export const LINKS = 'links'
/** 这一版和原始版本差在哪：put 把条目存进条目表并交回内容摘要。 */
export function layerOf(original: BaseDocs, docs: BaseDocs, put: (d: Doc) => string): VersionLayer {
  const o = entriesOf(original), d = entriesOf(docs)
  const set: [string, string][] = []
  for (const [key, e] of d) {
    const was = o.get(key)
    if (!was || Object.keys(jsonDiff(was.doc, e.doc)).length) set.push([key, put(e.doc)])
  }
  // 关联和笔记挂接不分条，整份一个键。这一版没有、原始版本有 = 明写成空的，读出来就知道是没了，不会和“以前的版本没有这一格”混成一样
  const was = original.links as Doc | undefined, now = (docs.links ?? (original.links ? { notes: [], rels: [] } : undefined)) as Doc | undefined
  if (now && (!was || Object.keys(jsonDiff(was, now)).length)) set.push([LINKS, put(now)])
  return { set, drop: [...o.keys()].filter((k) => !d.has(k)) }
}

/** 原始版本 + 覆盖层 → 这一版的样子。get 按内容摘要取条目（取不到 = 条目缺了，交回 null）。 */
export function applyLayer(original: BaseDocs, layer: VersionLayer, get: (hash: string) => Doc | undefined): BaseDocs | null {
  const m = entriesOf(original)
  for (const k of layer.drop) m.delete(k)
  let links = original.links
  for (const [key, hash] of layer.set) {
    const doc = get(hash)
    if (!doc) return null
    if (key === LINKS) { links = doc as unknown as DocLinks; continue }
    const was = m.get(key)
    if (was) m.set(key, { ...was, doc })
    else m.set(key, { key, kind: kindOf(key), doc, ...(layerOfKey(key) ? { layer: layerOfKey(key) } : {}) })
  }
  // 原始版本删掉了整层、覆盖层还留着它的要素：要素跟着丢（没有图层可挂）
  return { ...docsFromEntries(m.values()), ...(links ? { links } : {}) }
}
