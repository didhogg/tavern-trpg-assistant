// 一篇笔记出现在哪几处（笔记窗口顶上、顶级笔记页、左栏菜单、删之前的提醒都从这里取）。
// §3.6：同一张图上的每一枚图钉各自独立为一条，不合并为「N 个图钉」，按 scene + pin id 精准定位与拿掉；限知下隐藏目标不露地点。
import { noteKey } from '../../../core/map/note-index'
import type { HolderRef, KeyInfo } from '../../../core/map/refs'
import type { useNotesUi } from './use-notes'

export interface Place { key: string; name: string; info: KeyInfo | null; holder: HolderRef | null; pins?: { scene: string; ids: string[] } }
type Ui = ReturnType<typeof useNotesUi>

const pinSuffix = (pinName: string, noteName: string, pageName: string | undefined, idx: number, total: number): string => {
  const t = pinName.trim()
  if (t && t !== noteName && t !== pageName && t !== '笔记图钉') return t
  return total > 1 ? `图钉 ${idx + 1}` : '图钉'
}

/** page = 只看这一页（好几页的日志）；不给 = 整篇。 */
export function placesOf(ui: Ui, note: string, page?: string): Place[] {
  const map = ui.map, n = map.visibleById.get(note), out: Place[] = [], seen = new Set<string>()
  if (!n) return out
  const pageName = page ? n.pages.find((p) => p.id === page)?.name : undefined
  for (const k of [noteKey(n.id), ...n.pages.filter((p) => !page || p.id === page).map((p) => noteKey(n.id, p.id))]) for (const c of map.noteIndex.incoming(k)) {
    if (c.reason !== 'attach' || seen.has(c.source)) continue
    seen.add(c.source)
    const v = ui.viewKey(c.source), info = v?.info
    if (!v || v.state === 'gone' || !info) continue
    if (info.kind === 'embedded' && map.thingState(info).state !== 'ok') continue
    const label = info.kind === 'embedded' && info.field === 'levels'
      ? `${map.scenes.find((s) => s._id === info.scene)?.name ?? '地图'} · ${v.name}`
      : v.name
    out.push({ key: c.source, name: label, info, holder: info.kind === 'note' || info.kind === 'page' || info.kind === 'ext' ? null : info })
  }
  for (const s of map.scenes) {
    const matched = map.pinsOf(s._id, { imported: true }).filter((p) => p.note === n.id && (!page || !p.page || p.page === page))
    matched.forEach((p, idx) => {
      const label = pinSuffix(p.name, n.name, pageName, idx, matched.length)
      out.push({
        key: `pin:${s._id}:${p.id}`,
        name: `${s.name} · ${label}`,
        info: { kind: 'embedded', scene: s._id, field: 'notes', id: p.id },
        holder: null,
        pins: { scene: s._id, ids: [p.id] },
      })
    })
  }
  return out
}
