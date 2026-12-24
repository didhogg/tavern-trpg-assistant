// 关页面那一下没来得及写进磁盘的改动（支线 1 单元 1，§6 第 11 条）。
//   页面要走时发给数据库的写入靠不住：实测 WebKit 一次都写不成，Chrome 不当场提交也写不成（work/…/单元1/试关页写库.mjs）。
//   所以把「和磁盘上那份差在哪」当场记进 localStorage（同步，写完才放行）；下次打开时，磁盘上还是那一份就补回去、写进磁盘、删掉这条。它不进存档，也不进导出。
//   只记差的那几处：改动都是「换掉经过的那几层，别的原样引用」，两份一层层比引用就知道动了哪里。
import type { Workspace } from '../../schemas/campaign'

type Path = Array<string | number>
/** v = 换成这个；d = 删掉这一格；n = 数组改成这么长。 */
export type Change = { p: Path; v: unknown } | { p: Path; d: 1 } | { p: Path; n: number }
type Row = Record<string, unknown>
const isRow = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)

export function changesOf(from: unknown, to: unknown, path: Path = [], out: Change[] = []): Change[] {
  if (Object.is(from, to)) return out
  if (Array.isArray(from) && Array.isArray(to)) {
    to.forEach((v, i) => { if (i < from.length) changesOf(from[i], v, [...path, i], out); else out.push({ p: [...path, i], v }) })
    if (to.length < from.length) out.push({ p: path, n: to.length })
  } else if (isRow(from) && isRow(to)) {
    for (const [k, v] of Object.entries(to)) if (v !== undefined) { if (k in from) changesOf(from[k], v, [...path, k], out); else out.push({ p: [...path, k], v }) }
    for (const k of Object.keys(from)) if (to[k] === undefined && from[k] !== undefined) out.push({ p: [...path, k], d: 1 })
  } else out.push({ p: path, v: to })
  return out
}
export function applyChanges<T>(base: T, changes: readonly Change[]): T {
  const step = (node: unknown, path: Path, c: Change): unknown => {
    if (!path.length) return 'n' in c ? (Array.isArray(node) ? node.slice(0, c.n) : node) : 'v' in c ? c.v : node
    const [k, ...rest] = path as [string | number, ...Path]
    if (Array.isArray(node)) { const next = [...node]; next[Number(k)] = step(node[Number(k)], rest, c); return next }
    const row = isRow(node) ? node : {}
    if (!rest.length && 'd' in c) { const { [String(k)]: _gone, ...keep } = row; return keep }
    return { ...row, [k]: step(row[k], rest, c) }
  }
  return changes.reduce<unknown>((now, c) => step(now, c.p, c), base) as T
}

/** bases = 磁盘上现在可能是哪几份（已经写好的那份，和正在写的那份），各自差在哪。用写进磁盘的时间认是哪一份。 */
interface Kept { bases: Array<{ at: number; changes: Change[] }> }
const keyOf = (owner: string): string => `trpg-assistant:last-words:${owner}`
type Shelf = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>
const shelfOf = (): Shelf | null => (typeof localStorage === 'undefined' ? null : localStorage)

/** 记下来（当场写完）。放不下 = false。 */
export function keepLastWords(now: Workspace, bases: ReadonlyArray<Workspace>, shelf: Shelf | null = shelfOf()): boolean {
  if (!shelf) return false
  try {
    const kept: Kept = { bases: bases.map((b) => ({ at: b.updatedAt, changes: changesOf({ ...b, updatedAt: 0 }, { ...now, updatedAt: 0 }) })) }
    shelf.setItem(keyOf(now.ownerKey), JSON.stringify(kept))
    return true
  } catch (e) { console.warn('[trpg-assistant] 关页面前的最后几处改动没记下来（多半是放不下）', e); return false }
}
export function dropLastWords(owner: string, shelf: Shelf | null = shelfOf()): void { shelf?.removeItem(keyOf(owner)) }
/** 打开时：磁盘上就是记的那一份 = 补好的；已经是新的、或者对不上 = null（对不上就不补，免得把旧的盖到新的上）。 */
export function recoverLastWords(disk: Workspace, shelf: Shelf | null = shelfOf()): Workspace | null {
  const text = shelf?.getItem(keyOf(disk.ownerKey))
  if (!text) return null
  try {
    const hit = (JSON.parse(text) as Kept).bases.find((b) => b.at === disk.updatedAt)
    if (hit?.changes.length) return applyChanges(disk, hit.changes)
  } catch (e) { console.warn('[trpg-assistant] 上次关页面前记的改动读不懂，不补', e) }
  dropLastWords(disk.ownerKey, shelf)
  return null
}
