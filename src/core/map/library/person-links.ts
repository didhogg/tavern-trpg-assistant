// 人物、物品只在自己那个战役里认（单元 3 §2.4）：人物编号每个战役都从 1 往上排，搬到别的战役，同一个编号是另一个人。
//   断开 = 关联那一行不带，正文里的引用变回它写着的字。进战役、出包、存到地图库三处都走这里。
import { MAP_FLAG } from '../data'
import { compatible, readFrom, stampFrom, type Lineage } from '../lineage'
import { readRelLink } from '../note-links'
import { parseTarget, safeLabel } from '../note-tags'
import type { BaseDocs, Doc } from '../overlay'

const isObject = (v: unknown): v is Doc => !!v && typeof v === 'object' && !Array.isArray(v)
const isPerson = (to: unknown): boolean => { const t = typeof to === 'string' ? parseTarget(to) : null; return t?.kind === 'person' || t?.kind === 'item' }
const LINK = /\{@link ([^|}]*)\|(trpg:(?:person|item)\/[^}|]*)\}/g

/** 指着人物、物品的都断开：文字里的链接、卡片（换成一段名字）、保底块里的那几截、手动关联。没有这种的原样交回，不改传进来的。 */
export function withoutPersonLinks(docs: BaseDocs): BaseDocs {
  const walk = (v: unknown): unknown => {
    if (typeof v === 'string') return v.includes('|trpg:') ? v.replace(LINK, (all, label: string, to: string) => (isPerson(to) ? label : all)) : v
    if (Array.isArray(v)) { let out: unknown[] | null = null; v.forEach((x, i) => { const n = walk(x); if (n !== x) (out ??= [...v])[i] = n }); return out ?? v }
    if (!isObject(v)) return v
    if (v.type === 'trpgCard' && isPerson(v.ref)) return safeLabel(typeof v.name === 'string' ? v.name : '')
    let out: Doc | null = null
    if (typeof v.t === 'string' && isPerson(v.to)) { const { to: _to, ...rest } = v; out = rest }
    for (const [k, x] of Object.entries(out ?? v)) { const n = walk(x); if (n !== x) (out ??= { ...v })[k] = n }
    return out ?? v
  }
  const own = (kind: string): boolean => kind === 'actor' || kind === 'item'
  const rels = docs.links?.rels.filter((r) => { const l = readRelLink(r); return !l || !(own(l.holder.kind) || (l.type === 'entity' && own(l.to.kind))) })
  const notes = walk(docs.notes) as Doc[]
  return notes === docs.notes && rels?.length === docs.links?.rels.length ? docs : { ...docs, notes, ...(docs.links ? { links: { ...docs.links, rels: rels! } } : {}) }
}

/** 这张图的来源章；没有章 = null。 */
function stampOf(docs: BaseDocs): Lineage | null { const f = docs.scene.flags, own = isObject(f) ? f[MAP_FLAG] : null; return isObject(own) ? readFrom(own.from) : null }
/** 放进战役：章和这条存档线对得上，才留着指着人物、物品的；对不上、没有章，断开。 */
export function arriving(docs: BaseDocs, here: Lineage | null): BaseDocs { const from = stampOf(docs); return from && here && compatible(from, here) ? docs : withoutPersonLinks(docs) }
/** 离开战役（出包、存到地图库）：章是别的战役的当场断开，不然带回那个战役又会认错。 */
export function leaving(docs: BaseDocs, here: Lineage | null): BaseDocs { const from = stampOf(docs); return from && !(here && compatible(from, here)) ? withoutPersonLinks(docs) : docs }
/** 存到地图库的那份：先照上面断开，再盖这条存档线的章（已经有的留着）。读不出存档线 = 不盖，以后放进来会断开。 */
export function forShelf(docs: BaseDocs, here: Lineage | null): BaseDocs {
  const d = leaving(docs, here)
  if (!here) return d
  const b = stampFrom({ scenes: [d.scene], layers: d.layers, journal: d.notes }, here)
  return { ...d, scene: (b.scenes as Doc[])[0]!, layers: b.layers as Doc[], notes: b.journal as Doc[] }
}
