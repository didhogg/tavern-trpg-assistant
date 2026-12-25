// 带下级的一篇：一个笔记文件夹，flags["trpg-assistant"].note 记着哪一篇是它自己的正文，那一篇就放在这个文件夹里。
//   记着的那一篇没了、不在这个文件夹里了、变成好几页的日志了 = 普通文件夹，里面的东西照旧。纯函数，入参是地图块（raw）。
import { MAP_FLAG } from './data'

type Row = Record<string, unknown>
const isObject = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const list = (v: unknown): Row[] => (Array.isArray(v) ? v.filter(isObject) : [])
const str = (v: unknown): string => (typeof v === 'string' ? v : '')
const flagsOf = (o: Row): Row => (isObject(o.flags) && isObject(o.flags[MAP_FLAG]) ? o.flags[MAP_FLAG] as Row : {})
const withMine = (o: Row, mine: Row): Row => ({ ...o, flags: { ...(isObject(o.flags) ? o.flags : {}), [MAP_FLAG]: mine } })
const isFolder = (f: Row): boolean => f.type === 'JournalEntry'
/** 放在最外层的记一个记号（和 journal.withTop 同一个意思）。 */
const topped = (note: Row): Row => { const mine = flagsOf(note); if (!str(note.folder)) return withMine(note, { ...mine, top: true }); if (mine.top === undefined) return note; const { top: _t, ...rest } = mine; void _t; return withMine(note, rest) }

/** 文件夹记着的那一篇（不管还在不在）。 */
export const headOf = (folder: unknown): string => (isObject(folder) && isFolder(folder) ? str(flagsOf(folder).note) : '')
/** 现在生效的：那一篇的编号 → 装着它下级的文件夹。 */
export function headBoxes(raw: Row): Map<string, Row> {
  const notes = new Map(list(raw.journal).map((n) => [str(n._id), n])), out = new Map<string, Row>()
  for (const f of list(raw.folders)) {
    const n = notes.get(headOf(f))
    if (n && str(n.folder) === str(f._id) && list(n.pages).length <= 1 && !out.has(str(n._id))) out.set(str(n._id), f)
  }
  return out
}
/** 给一篇做文件夹用的原样数据：名字、上级、位置都跟这一篇。 */
export function boxData(note: Row, id: string): Row {
  return withMine({ _id: id, name: str(note.name) || '没有名字的笔记', type: 'JournalEntry', folder: str(note.folder) || null, description: '', sorting: 'a', sort: Number(note.sort) || 0, color: null, flags: {} }, { note: str(note._id) })
}
/** 让一篇能装下级：已经能装就原样；不然放进 made 这个文件夹（made = boxData 过了官方类的）。 */
export function boxUnder(raw: Row, noteId: string, made: Row | null): { raw: Row; folder: string } {
  const have = headBoxes(raw).get(noteId)
  if (have) return { raw, folder: str(have._id) }
  const note = list(raw.journal).find((n) => n._id === noteId)
  if (!note) throw new Error('笔记不存在')
  if (list(note.pages).length > 1) throw new Error('好几页的日志不能带下级')
  if (!made) throw new Error('没能建出装下级的文件夹')
  const folder = str(made._id)
  return { folder, raw: { ...raw, folders: [...list(raw.folders), made], journal: list(raw.journal).map((n) => (n === note ? topped({ ...n, folder }) : n)) } }
}
/** 那一篇回到文件夹原来的位置，文件夹拿掉（里面别的东西提到上一层）。 */
function unbox(raw: Row, box: Row): Row {
  const id = str(box._id), up = str(box.folder) || null, head = headOf(box)
  return {
    ...raw,
    folders: list(raw.folders).filter((f) => f !== box).map((f) => (isFolder(f) && f.folder === id ? { ...f, folder: up } : f)),
    journal: list(raw.journal).map((n) => (n.folder !== id ? n : topped({ ...n, folder: up, ...(n._id === head ? { sort: box.sort } : {}) }))),
  }
}
/** 要删掉这一篇了：它带着下级的话，下级提到上一层。 */
export function liftKids(raw: Row, noteId: string): Row {
  const box = headBoxes(raw).get(noteId)
  return box ? unbox(raw, box) : raw
}
/** 每次改完收一下：下级全拿走了的变回普通的一篇；改了名的，文件夹跟着改。没什么要收的原样交回。 */
export function settleKids(raw: Row): Row {
  const boxes = headBoxes(raw)
  if (!boxes.size) return raw
  /** 装着东西的文件夹（自己那一篇不算）。 */
  const full = new Set<string>(), heads = new Set(boxes.keys()), names = new Map<string, string>()
  for (const n of list(raw.journal)) { const id = str(n._id); if (heads.has(id)) names.set(id, str(n.name)); if (str(n.folder) && boxes.get(id)?._id !== n.folder) full.add(str(n.folder)) }
  for (const f of list(raw.folders)) if (isFolder(f) && str(f.folder)) full.add(str(f.folder))
  const renamed = new Map<string, string>(), lonely: string[] = []
  for (const [noteId, box] of boxes) {
    if (!full.has(str(box._id))) lonely.push(str(box._id))
    else if (names.get(noteId) && names.get(noteId) !== box.name) renamed.set(str(box._id), names.get(noteId)!)
  }
  let out = renamed.size ? { ...raw, folders: list(raw.folders).map((f) => (renamed.has(str(f._id)) ? { ...f, name: renamed.get(str(f._id)) } : f)) } : raw
  // 收掉一个，装它的那个可能也空了：从里往外一个个收
  for (const id of lonely) out = unbox(out, list(out.folders).find((f) => f._id === id)!)
  return out
}
/** 带下级的一篇整份复制（下级、里面的文件夹一起），放在原来那一篇旁边。copy = 复制一篇（journal 里的一行）。 */
export function duplicateBoxIn(raw: Row, noteId: string, newId: () => string, copy: (note: Row, id: string) => Row): { raw: Row; note: string } {
  const box = headBoxes(raw).get(noteId)
  if (!box) throw new Error('这一篇没有下级')
  const inside = new Set([str(box._id)])
  for (let grew = true; grew;) { grew = false; for (const f of list(raw.folders)) if (isFolder(f) && inside.has(str(f.folder)) && !inside.has(str(f._id))) { inside.add(str(f._id)); grew = true } }
  const folderIds = new Map([...inside].map((f) => [f, newId()])), notes = list(raw.journal).filter((n) => inside.has(str(n.folder))), noteIds = new Map(notes.map((n) => [str(n._id), newId()]))
  const journal = notes.map((n): Row => ({ ...copy(n, noteIds.get(str(n._id))!), folder: folderIds.get(str(n.folder))! })).map((n: Row): Row => (n._id === noteIds.get(noteId) ? { ...n, name: `${str(n.name)}（副本）` } : n))
  const folders = list(raw.folders).filter((f) => inside.has(str(f._id))).map((f) => {
    const mine = flagsOf(f), head = str(mine.note), next = withMine({ ...structuredClone(f), _id: folderIds.get(str(f._id))! }, head && noteIds.has(head) ? { ...mine, note: noteIds.get(head)! } : mine)
    return f === box ? { ...next, name: `${str(f.name)}（副本）`, sort: (Number(f.sort) || 0) + 1 } : { ...next, folder: folderIds.get(str(f.folder))! }
  })
  return { note: noteIds.get(noteId)!, raw: { ...raw, journal: [...list(raw.journal), ...journal], folders: [...list(raw.folders), ...folders] } }
}
