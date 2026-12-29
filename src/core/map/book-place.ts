// 把切好的书放进战役前算一遍：建哪些笔记和文件夹、哪个图钉挂哪一篇（纯函数）。
//   笔记库里还有的接上同一篇、不改正文；没有了的重新建。
import { newFolderData, newNoteData } from './journal'
import type { BookCut, CutFolder, CutNote } from './book-cut'
import { editKey, parseEditKey, readSources } from './sources/records'

type Row = Record<string, unknown>
const object = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const list = (v: unknown): Row[] => (Array.isArray(v) ? v.filter(object) : [])
const mine = (o: Row): Row => (object(o.flags) && object(o.flags['trpg-assistant']) ? o.flags['trpg-assistant'] as Row : {})

export interface BookPin { scene: string; layer: string; feature: string; area: string; notes: string[] }
export interface BookPlan {
  folders: Row[]
  notes: Row[]
  /** 原来就有、这次要挪进自己那个文件夹的那一篇。 */
  moves: Array<{ note: string; folder: string }>
  attaches: Array<{ layer: string; feature: string; notes: string[] }>
  /** 整张图的说明：哪张图挂哪一篇。 */
  scenes: Array<{ scene: string; note: string }>
  /** 旧版留下的"正文只有图钉名"的那几篇：换掉。 */
  drop: string[]
  /** 记到来源上：哪一节变成了哪篇。 */
  record: Array<{ source: string; key: string; value: string }>
}

const RECORD = 'journal'
/** 来源上记的“这张图挂过整图说明”。 */
const WHOLE = 'mapnote'
/** 正文只有自己的名字、没改过：旧版从图钉文字造出来的空壳。 */
function hollow(n: Row): boolean {
  if (mine(n).edited) return false
  const pages = list(n.pages), e = pages.length === 1 ? mine(pages[0]!).entries : null
  return Array.isArray(e) && e.length === 1 && typeof e[0] === 'string' && e[0].trim() === String(n.name ?? '').trim()
}

export function planBookPlace(block: Row, input: { cut: BookCut; full: boolean; pins: readonly BookPin[]; /** 库里的哪张图现在是哪张战役图。 */ maps: ReadonlyArray<{ map: string; scene: string }>; newScenes: ReadonlySet<string>; /** 这次是覆盖原图的那几张。 */ overwritten?: ReadonlySet<string>; source: string }): BookPlan {
  const { cut, full, pins, maps, newScenes, overwritten, source } = input
  const journal = new Map(list(block.journal).map((n) => [String(n._id), n])), folders = new Map(list(block.folders).map((f) => [String(f._id), f]))
  // 记着「这一节现在是哪一篇」：带到别的战役、放进地图库再放出来后，笔记编号换过
  const now = new Map<string, string>(), hung = new Set<string>()
  for (const s of readSources(block).sources) for (const [k, v] of Object.entries(s.notes ?? {})) { const at = parseEditKey(k); if (at?.item === RECORD && journal.has(v)) now.set(at.id, v); if (at?.item === WHOLE) hung.add(at.id) }
  const byId = new Map(cut.notes.map((n) => [n.id, n])), boxById = new Map(cut.folders.map((f) => [f.id, f]))
  /** 带来的文件夹编号也换过：从还在原处的笔记往上对（名字一层层都一样才算），补的篇放回同一个文件夹。 */
  const boxNow = new Map<string, string>()
  for (const [cutId, v] of now) {
    const c = byId.get(cutId), own = c && boxById.get(c.folder), at = String(journal.get(v)?.folder ?? '')
    for (let box = own && own.head === cutId && folders.get(at)?.name !== own.name ? boxById.get(own.parent ?? '') : own, f = folders.get(at); box && f && f.name === box.name; box = boxById.get(box.parent ?? ''), f = folders.get(String(f.folder ?? ''))) if (!folders.has(box.id) && !boxNow.has(box.id)) boxNow.set(box.id, String(f._id))
  }
  const boxId = (id: string): string => (folders.has(id) ? id : boxNow.get(id) ?? id)
  const noteId = (id: string): string => (journal.has(id) ? id : now.get(id) ?? id)
  const drop = new Set<string>()
  for (const p of pins) {
    if (!cut.noteOf.has(p.area)) continue
    for (const id of p.notes) { const n = journal.get(id); if (n && !byId.has(id) && hollow(n)) drop.add(id) }
  }
  const targets = new Set(pins.filter((p) => newScenes.has(p.scene)).flatMap((p) => cut.noteOf.get(p.area) ?? []))
  for (const m of maps) { const n = newScenes.has(m.scene) ? cut.mapNote.get(m.map) : undefined; if (n) targets.add(n) }
  const want = full ? cut.notes : cut.notes.filter((n) => targets.has(n.id))
  const create = want.filter((n) => !journal.has(noteId(n.id)))
  const made = new Set(create.map((n) => n.id))

  // 要用到的文件夹：每篇往上一路到书那一层
  const need = new Map<string, CutFolder>()
  for (const n of create) for (let f = boxById.get(n.folder); f && !need.has(f.id); f = f.parent ? boxById.get(f.parent) : undefined) need.set(f.id, f)
  /** 只导了带下级那篇自己、下级一篇没带：不建它的文件夹（空文件夹会被收掉），直接放在上一级。文件夹早就有了（下级先来的）：照样放进去。 */
  const lonely = new Set([...need.values()].filter((f) => f.head && !folders.has(boxId(f.id)) && made.has(f.head) && !create.some((n) => n.id !== f.head && within(n.folder, f.id)) ).map((f) => f.id))
  function within(folder: string, box: string): boolean { for (let f: string | null = folder; f; f = boxById.get(f)?.parent ?? null) if (f === box) return true; return false }
  const home = (folder: string): string => boxId(lonely.has(folder) ? boxById.get(folder)!.parent! : folder)
  const boxSort = new Map(cut.folders.filter((f) => lonely.has(f.id)).map((f) => [f.head!, f.sort]))

  const rootTop = Math.max(0, ...list(block.folders).filter((f) => f.type === 'JournalEntry' && !f.folder).map((f) => Number(f.sort) || 0))
  const newFolders = [...need.values()].filter((f) => !folders.has(boxId(f.id)) && !lonely.has(f.id)).map((f) => {
    const data = newFolderData(f.id, f.name, f.parent && boxId(f.parent), f.parent ? f.sort : rootTop + 100)
    return f.head ? { ...data, flags: { 'trpg-assistant': { note: noteId(f.head) } } } : data
  })
  // 以前单独放着的那篇，现在下级来了：还在原来的位置、没改过的挪进自己的文件夹
  const moves = newFolders.flatMap((f) => {
    const head = String(mine(f).note ?? ''), n = journal.get(head), box = boxById.get(String(f._id))!
    return n && !mine(n).edited && String(n.folder ?? '') === (box.parent ? boxId(box.parent) : '') ? [{ note: head, folder: box.id }] : []
  })
  const data = (n: CutNote): Row => newNoteData(n.id, n.page, n.name, { folder: home(n.folder), entries: n.entries, sort: boxSort.get(n.id) ?? n.sort })

  const there = (id: string): boolean => made.has(id) || journal.has(id)
  const attaches = pins.flatMap((p) => {
    const cutId = cut.noteOf.get(p.area), id = cutId && noteId(cutId)
    if (!id || !there(id)) return []
    const kept = p.notes.filter((x) => !drop.has(x)), swapped = kept.length !== p.notes.length
    // 挂的时机：新放进来的图、这次新建的篇、刚换掉空壳的；别的不动（用户解除过的不挂回去）
    if (kept.includes(id) || !(newScenes.has(p.scene) || made.has(id) || swapped)) return swapped ? [{ layer: p.layer, feature: p.feature, notes: kept }] : []
    return [{ layer: p.layer, feature: p.feature, notes: [...kept, id] }]
  })
  // 整图说明：只挂给这次放进来的图（解除过的不挂回去）；上面已经有说明的不动。一张图并了玩家版时认第一个（主图）
  const rows = new Map(list(block.scenes).map((s) => [String(s._id), s])), linked = new Set(list(block.noteLinks).flatMap((l) => (object(l.holder) && l.holder.kind === 'scene' ? [String(l.holder.scene)] : [])))
  // 覆盖时：挂过、现在没有 = 用户解除过（原来的说明覆盖后还在，空着就是解除了）
  const unlinked = new Set(maps.filter((m) => overwritten?.has(m.scene) && hung.has(m.map)).map((m) => m.scene))
  const scenes = new Map<string, string>(), hang: BookPlan['record'] = []
  for (const m of maps) {
    const own = cut.mapNote.get(m.map), id = own && noteId(own)
    if (!id || !there(id) || !newScenes.has(m.scene) || scenes.has(m.scene) || rows.get(m.scene)?.journal || linked.has(m.scene) || unlinked.has(m.scene)) continue
    scenes.set(m.scene, id)
    hang.push(...maps.filter((x) => x.scene === m.scene).map((x) => ({ source, key: editKey(WHOLE, x.map), value: id })))
  }
  // 这次建的、这次认到的那几节记在这次的来源上：现在是哪一篇
  const record = want.filter((n) => made.has(n.id) || journal.has(noteId(n.id))).map((n) => ({ source, key: editKey(RECORD, n.id), value: noteId(n.id) }))
  return { folders: newFolders, notes: create.map(data), moves, attaches, scenes: [...scenes].map(([scene, note]) => ({ scene, note })), drop: [...drop], record: [...record, ...hang] }
}
