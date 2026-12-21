// 笔记里的图片与附件、对象的「图片与附件」动态汇总（P8-5E R2，设计 E10）：从持久事实现算，不另存一份、不把笔记里的图复制进对象。
//   正文里：图片块（作者 image 写法）、附件药丸 {@link 地契.pdf|trpg:file/<哈希>.<扩展名>}；
//   对象上：自己加的参考图（要素 / 地图的原生 images，其余持有者记在 map.relLinks 的 asset 行）、附件（asset 行）、
//          挂着的笔记里「可见页」的图和附件（📄，随挂接范围：整篇 / 指定页；限知只算看得见的页）、直接相关资料明确给的主图（📖，由调用方给）。
//   解除挂接后 📄 的东西自动消失；「加入参考图」才写一条自己的引用（文件按哈希共用，不复制）。
import { imageOfEntry, type RefImage } from './ref-images'
import { linksIn } from './note-tags'
import { ASSET_PREFIX } from '../files/asset-ref'

type Row = Record<string, unknown>
const object = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)

export type AssetOrigin = 'own' | 'note' | 'entry'
export interface AssetCell {
  /** 文件地址（trpg-asset/…）或网址（只有图片可能是网址）。 */
  src: string
  kind: 'image' | 'attachment'
  name: string
  mime?: string
  origin: AssetOrigin
  /** 来自哪篇哪一页（origin = note；「去原文」用）。 */
  at?: { note: string; page: string }
  /** origin = own：这条是怎么存的（native = 要素 / 地图自己的参考图槽；rel = map.relLinks 的 asset 行）。 */
  store?: 'native' | 'rel'
}

/** 一段正文里的图片和附件（任意嵌套；同一个地址只留第一处）。 */
export function assetsInEntries(entries: unknown): Array<Omit<AssetCell, 'origin' | 'at'>> {
  const out: Array<Omit<AssetCell, 'origin' | 'at'>> = []
  const seen = new Set<string>()
  const walk = (v: unknown): void => {
    const img: RefImage | null = imageOfEntry(v)
    if (img) { if (!seen.has(img.src)) { seen.add(img.src); out.push({ src: img.src, kind: 'image', name: img.title ?? '' }) } return }
    if (Array.isArray(v)) { v.forEach(walk); return }
    if (object(v)) Object.values(v).forEach(walk)
  }
  walk(entries)
  for (const l of linksIn(entries)) {
    if (l.target.kind !== 'file') continue
    const src = `${ASSET_PREFIX}${l.target.file}`
    if (!seen.has(src)) { seen.add(src); out.push({ src, kind: 'attachment', name: l.text }) }
  }
  return out
}

/** 一篇（可见的）笔记按挂接范围（整篇 / 指定页）里的图片和附件，标明出自哪一页。 */
export function assetsOfNote(note: { id: string; pages: ReadonlyArray<{ id: string; entries: unknown[] | null }> }, scope: 'whole' | readonly string[]): AssetCell[] {
  const out: AssetCell[] = []
  for (const p of note.pages) {
    if (scope !== 'whole' && !scope.includes(p.id)) continue
    if (!p.entries) continue
    for (const a of assetsInEntries(p.entries)) out.push({ ...a, origin: 'note', at: { note: note.id, page: p.id } })
  }
  return out
}

/** 汇总：自己的在前，其余按来源；同一个文件在几处出现只留一格，来源合并（自己的优先，其次笔记，再次资料）。 */
export function mergeAssets(groups: readonly AssetCell[][]): AssetCell[] {
  const rank: Record<AssetOrigin, number> = { own: 0, note: 1, entry: 2 }
  const seen = new Map<string, AssetCell>()
  for (const g of groups) for (const c of g) {
    const key = `${c.kind}|${c.src}`
    const have = seen.get(key)
    if (!have || rank[c.origin] < rank[have.origin]) seen.set(key, c)
  }
  return [...seen.values()].sort((a, b) => rank[a.origin] - rank[b.origin])
}
