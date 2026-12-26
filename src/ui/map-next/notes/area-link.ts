// 正文里写区域编号的链接（{@area 显示字|编号}）去哪：图上带着这个编号的图钉（那张图这次还没打开过就先读进来）；
// 这本书的图没导入 = 打开阅读器的那一节；两样都没有 = null（调用方说一句）。编号只在一本书里唯一，先认这篇出自哪本书（core/map/book-origin.ts）。
import type { KeyInfo } from '../../../core/map/refs'
import { bookOfScene, pickOfBook, sameBook, type Book } from '../../../core/map/book-origin'
import type { useLibViewStore } from '../../../stores/libview'
import type { useMapStore } from '../../../stores/map'
import type { useAppStore } from '../../../stores/app'
import type { ReaderTarget } from '../../libview/open'

type Map_ = ReturnType<typeof useMapStore>
const plain = (s: string): string => s.normalize('NFKC').replace(/[\s.。．:：，,()（）]+/g, '').toLowerCase()
export const alikeName = (a: string, b: string): boolean => { const x = plain(a), y = plain(b); return !!x && !!y && (x.includes(y) || y.includes(x)) }

function pins(map: Map_, area: string): Array<{ to: KeyInfo; name: string; book: Book | null }> {
  const scene = new Map(map.scenes.map((s) => [s._id, s]))
  const layers = [...map.allLayers].sort((a, b) => Number(b.scene === map.current?._id) - Number(a.scene === map.current?._id))
  return layers.flatMap((l) => l.features.flatMap((f) => ((f.properties.libRef as { area?: unknown } | undefined)?.area === area
    ? [{ to: { kind: 'feature' as const, layer: l.id, feature: String(f.id) }, name: String(f.properties[l.fields.name ?? 'name'] ?? ''), book: bookOfScene(scene.get(l.scene ?? '')) }] : [])))
}

/** from = 这个链接写在哪本书的笔记里（认不出 = null）。 */
export async function placeOfArea(map: Map_, area: string, label: string, from: Book | null): Promise<KeyInfo | null> {
  if (!area) return null
  // 要比几本书，得先把书里来的图都读进来
  for (const s of map.scenes) { const b = bookOfScene(s); if (b && (!from || sameBook(b, from))) await map.ensureSources(s._id) }
  return pickOfBook(pins(map, area), from, (x) => alikeName(x.name, label))?.to ?? null
}

export async function sectionOfArea(app: ReturnType<typeof useAppStore>, map: Map_, lib: ReturnType<typeof useLibViewStore>, area: string, label: string, from: Book | null): Promise<ReaderTarget | null> {
  if (!area) return null
  if (!lib.shelf) await lib.load(app.svc(), null)
  const imported = map.scenes.flatMap((s) => { const b = bookOfScene(s); return b ? [{ set: b.set, prop: b.prop, id: b.corpus }] : [] })
  const shelf = (lib.shelf?.groups ?? []).flatMap((g) => [...g.adventures.map((r) => ({ set: r.set, prop: 'adventure', id: r.id })), ...g.books.map((r) => ({ set: r.set, prop: 'book', id: r.id }))]).flatMap((r) => (r.id ? [{ ...r, id: r.id }] : []))
  const seen = new Set<string>()
  // 认得出出处：就是那本书
  const books = from ? [{ set: from.set, prop: from.prop, id: from.corpus }] : [...imported, ...shelf]
  for (const [i, c] of books.entries()) {
    const key = `${c.set}|${c.prop}|${c.id}`
    if (seen.has(key)) continue
    seen.add(key)
    const got = await map.libraryAreas(c.set, c.prop as 'adventure' | 'book', c.id, [area])
    const hit = 'found' in got ? got.found[area] : undefined
    // 导进来过的书认编号就行；书架上别的书要名字也对得上，免得撞号开错书
    if (hit && (from || i < imported.length || (hit.name && alikeName(hit.name, label)))) return { ...c, name: hit.name ?? label, part: { chapter: null, section: null, id: area } }
  }
  return null
}
