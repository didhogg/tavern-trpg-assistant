// 一篇笔记出现在哪几处（笔记窗口顶上、顶级笔记页、左栏菜单、删之前的提醒都从这里取）。
// §3.6 & 盲审 B2–B4：统一复用 use-places.ts 的 holderStateOf / holderLabelOf / expandPin / pinSuffixOf，
// 先判可见再取名（隐藏地点、gm 要素、未知对象在限知下不露名不计数），每枚图钉独立一条。
import { noteKey } from '../../../core/map/note-index'
import { parseKey, refKey, type HolderRef, type KeyInfo } from '../../../core/map/refs'
import { booksOf, expandPin, holderLabelOf, holderStateOf, pinSuffixOf } from './use-places'
import type { useNotesUi } from './use-notes'

export interface Place { key: string; name: string; info: KeyInfo | null; holder: HolderRef | null; pins?: { scene: string; ids: string[] } }
type Ui = ReturnType<typeof useNotesUi>

/** page = 只看这一页（好几页的日志）；不给 = 整篇。 */
export function placesOf(ui: Ui, note: string, page?: string): Place[] {
  const map = ui.map, n = map.visibleById.get(note), out: Place[] = [], seen = new Set<string>()
  if (!n) return out
  const layerScene = new Map(map.allLayers.map((l) => [l.id, l.scene]))
  const books = booksOf(map.rawJournal)
  for (const k of [noteKey(n.id), ...n.pages.filter((p) => !page || p.id === page).map((p) => noteKey(n.id, p.id))]) {
    for (const c of map.noteIndex.incoming(k)) {
      if (c.reason !== 'attach' || seen.has(c.source)) continue
      seen.add(c.source)
      const said = parseKey(c.source)
      const info = said ? map.objectRef(said) : null
      if (!info || info.kind === 'note' || info.kind === 'page' || info.kind === 'ext') continue
      const holder = info as HolderRef
      const st = holderStateOf(ui, holder, layerScene)
      if (st === 'hidden' || st === 'gone') continue
      const label = holderLabelOf(ui, holder, st)
      if (!label) continue
      out.push({ key: refKey(holder), name: label, info: holder, holder })
    }
  }
  const sceneNames = new Map(map.scenes.map((s) => [s._id, s.name || '地图']))
  for (const s of map.scenes) {
    const matched = map.pinsOf(s._id, { imported: true }).flatMap((p) => expandPin(map, books, p).filter((ex) => ex.unit.note === n.id && (!page || !ex.unit.page || ex.unit.page === page)).map((ex) => ({ p, ex })))
    matched.forEach(({ p, ex }, idx) => {
      const pgName = ex.unit.page ? n.pages.find((x) => x.id === ex.unit.page)?.name : undefined
      const suffix = pinSuffixOf(p.name, n.name, pgName, idx, matched.length)
      out.push({
        key: `pin:${s._id}:${p.id}`,
        name: `${sceneNames.get(s._id) ?? '地图'} · ${suffix}`,
        info: { kind: 'embedded', scene: s._id, field: 'notes', id: p.id },
        holder: null,
        pins: { scene: s._id, ids: [p.id] },
      })
    })
  }
  return out
}
