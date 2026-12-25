// 正文里写区域编号的链接（{@area 显示字|编号}）去哪：图上带着这个编号的图钉（那张图这次还没打开过就先读进来）；
// 这本书的图没导入 = 打开阅读器的那一节；两样都没有 = null（调用方说一句）。编号只在一本书里唯一，几本书撞号时按显示字认。
import type { KeyInfo } from '../../../core/map/refs'
import type { useLibViewStore } from '../../../stores/libview'
import type { useMapStore } from '../../../stores/map'
import type { useAppStore } from '../../../stores/app'
import type { ReaderTarget } from '../../libview/open'

type Map_ = ReturnType<typeof useMapStore>
type Lib = { set?: string; prop?: string; corpus?: string }
const plain = (s: string): string => s.normalize('NFKC').replace(/[\s.。．:：，,()（）]+/g, '').toLowerCase()
const alike = (a: string, b: string): boolean => { const x = plain(a), y = plain(b); return !!x && !!y && (x.includes(y) || y.includes(x)) }
const bookOf = (scene: unknown): Lib | null => (scene as { flags?: { 'trpg-assistant'?: { libraryMap?: Lib } } }).flags?.['trpg-assistant']?.libraryMap ?? null

function pins(map: Map_, area: string): Array<{ to: KeyInfo; name: string }> {
  const layers = [...map.allLayers].sort((a, b) => Number(b.scene === map.current?._id) - Number(a.scene === map.current?._id))
  return layers.flatMap((l) => l.features.flatMap((f) => ((f.properties.libRef as { area?: unknown } | undefined)?.area === area
    ? [{ to: { kind: 'feature' as const, layer: l.id, feature: String(f.id) }, name: String(f.properties[l.fields.name ?? 'name'] ?? '') }] : [])))
}

export async function placeOfArea(map: Map_, area: string, label: string): Promise<KeyInfo | null> {
  if (!area) return null
  const scenes = map.scenes.filter((s) => bookOf(s)).sort((a, b) => Number(b._id === map.current?._id) - Number(a._id === map.current?._id))
  const oneBook = new Set(scenes.map((s) => bookOf(s)!.corpus)).size <= 1
  const pick = (all: boolean): KeyInfo | null => { const found = pins(map, area); return (found.find((x) => alike(x.name, label)) ?? (all || oneBook ? found[0] : undefined))?.to ?? null }
  for (const s of scenes) {
    const got = pick(false)
    if (got) return got
    await map.ensureSources(s._id)
  }
  return pick(true)
}

export async function sectionOfArea(app: ReturnType<typeof useAppStore>, map: Map_, lib: ReturnType<typeof useLibViewStore>, area: string, label: string): Promise<ReaderTarget | null> {
  if (!area) return null
  if (!lib.shelf) await lib.load(app.svc(), null)
  const imported = map.scenes.flatMap((s) => { const b = bookOf(s); return b?.set && b.prop && b.corpus ? [{ set: b.set, prop: b.prop, id: b.corpus }] : [] })
  const shelf = (lib.shelf?.groups ?? []).flatMap((g) => [...g.adventures.map((r) => ({ set: r.set, prop: 'adventure', id: r.id })), ...g.books.map((r) => ({ set: r.set, prop: 'book', id: r.id }))]).flatMap((r) => (r.id ? [{ ...r, id: r.id }] : []))
  const seen = new Set<string>()
  for (const [i, c] of [...imported, ...shelf].entries()) {
    const key = `${c.set}|${c.prop}|${c.id}`
    if (seen.has(key)) continue
    seen.add(key)
    const got = await map.libraryAreas(c.set, c.prop as 'adventure' | 'book', c.id, [area])
    const hit = 'found' in got ? got.found[area] : undefined
    // 导进来过的书认编号就行；书架上别的书要名字也对得上，免得撞号开错书
    if (hit && (i < imported.length || (hit.name && alike(hit.name, label)))) return { ...c, name: hit.name ?? label, part: { chapter: null, section: null, id: area } }
  }
  return null
}
