// D09 页签① 「从文件导入」的纯逻辑（设计 D09-1，2A）：把选文件 / 拖放 / 地址输入变成后端要的输入，把入口意图变成放置目标，把预览树压成可画的行。
//   界面只显示这里的结果；联网、读取、落地全在 stores/map-import.ts，这里不碰存档。
import type { ImportInput } from '../../core/map/content/import'
import type { AutoTarget, Ref } from '../../core/map/content/plan'
import type { PlanFile, PlanLevelView, PlanMapView, PlanView } from '../../core/map/content/plan'
import { checkLocation } from '../../core/map/sources/records'
import type { SourceLocation } from '../../core/map/sources/types'
import type { TreeNode } from '../../core/map/tree'
import { uvttFloorGroups } from '../../core/map/uvtt-scene'
import type { MapPick } from '../libview/map-actions'

// ───────── 本地文件与文件夹 ─────────

/** 文件选择器 / 文件夹选择器的结果 → 导入输入。选了文件夹时浏览器给相对路径（含文件夹名），整批原样交给后端。 */
export function inputsFromFiles(files: Iterable<File>): ImportInput[] {
  return [...files].map((file) => ({ path: (file as File & { webkitRelativePath?: string }).webkitRelativePath || file.name, file }))
}

interface EntryLike { isFile: boolean; isDirectory: boolean; name: string; fullPath?: string; file?: (ok: (f: File) => void, fail: (e: unknown) => void) => void; createReader?: () => { readEntries: (ok: (list: EntryLike[]) => void, fail: (e: unknown) => void) => void } }

async function walkEntry(entry: EntryLike, prefix: string, out: ImportInput[]): Promise<void> {
  if (entry.isFile && entry.file) {
    const file = await new Promise<File>((ok, fail) => entry.file!(ok, fail))
    out.push({ path: `${prefix}${entry.name}`, file })
    return
  }
  if (entry.isDirectory && entry.createReader) {
    const reader = entry.createReader()
    for (;;) {
      const batch = await new Promise<EntryLike[]>((ok, fail) => reader.readEntries(ok, fail))
      if (!batch.length) break
      for (const child of batch) await walkEntry(child, `${prefix}${entry.name}/`, out)
    }
  }
}

/** 拖进来的东西（文件、压缩包、整个文件夹）→ 导入输入；文件夹按层级展开，路径带上文件夹名。 */
export async function inputsFromDrop(dt: DataTransfer): Promise<ImportInput[]> {
  const out: ImportInput[] = []
  const items = [...dt.items].filter((i) => i.kind === 'file')
  const entries = items.map((i) => (i as DataTransferItem & { webkitGetAsEntry?: () => EntryLike | null }).webkitGetAsEntry?.() ?? null)
  if (items.length && entries.every(Boolean)) { for (const e of entries) await walkEntry(e!, '', out); return out }
  return inputsFromFiles(dt.files)
}

// ───────── 在线地址与地图服务 ─────────

export type ServiceKind = 'auto' | 'xyz' | 'tms' | 'tilejson'
/** 进阶选项里的服务类型（后端读取器登记过的协议；WMTS 等没有登记的由后端如实写「没有读取器」，这里不假装支持）。 */
export const SERVICE_OPTIONS: ReadonlyArray<{ value: ServiceKind; label: string }> = [
  { value: 'auto', label: '自动识别' },
  { value: 'xyz', label: 'XYZ 瓦片' },
  { value: 'tms', label: 'TMS 瓦片' },
  { value: 'tilejson', label: 'TileJSON 服务描述' },
]

/** 自动识别：地址里有 {z}/{x}/{y} 占位符 = 瓦片服务（{-y} 是 TMS 的倒转行号）；其余按在线文件取。TileJSON 和文件同样是网址，要用户在进阶里明说。 */
export function detectService(address: string): Exclude<ServiceKind, 'auto' | 'tilejson'> | null {
  if (!/\{z\}/i.test(address) || !/\{x\}/i.test(address)) return null
  return /\{-y\}/i.test(address) ? 'tms' : 'xyz'
}

export type LocationResult = { ok: true; loc: SourceLocation } | { ok: false; error: string }

/** 地址文本 → 位置。空、不是网址、不是 http(s)、带用户名密码或临时密钥，都在这里挡住并写明原因（后端 checkLocation 同一套规则）。 */
export function locationOf(address: string, kind: ServiceKind): LocationResult {
  const url = address.trim()
  if (!url) return { ok: false, error: '请先填写地址' }
  const service = kind === 'auto' ? detectService(url) : kind
  const loc: SourceLocation = service ? { kind: 'service', protocol: service, url } : { kind: 'url', url }
  try { checkLocation(loc) } catch (e) { return { ok: false, error: e instanceof Error ? e.message : String(e) } }
  return { ok: true, loc }
}

// ───────── 入口意图 → 放置目标 ─────────

/** 各入口只传这些（设计 D09 入口路由收敛表）：目标集 / 图 / 层、默认页签、取消后回到哪里。 */
export interface AddIntent {
  tab?: 'import' | 'blank' | 'library' | 'shelf' | 'campaign'
  /** 页签③「从地图库选取」带进来的预选（书架图编号）；预选图的下级一起勾上。 */
  shelfPicks?: string[]
  /** 页签①的落点：shelf = 导入到地图库（锁定地图库为目标，没有战役也能用，遇重复走 D12 同一张清单）。 */
  target?: 'shelf'
  /** 找回模式（M7）：地图包只用来补本战役缺的地图原版，已有的修改保留。 */
  recover?: boolean
  /** 地图包文件（.trpgsave）放进页签①时用：找回模式 / 导入到地图库。 */
  /** 页签④ 「从资料库选取」带进来的预选（【库】包页 / 详情 / 阅读器「导入到地图…」）；from = 取消 / 完成后回哪里（library = 回弹出它的库页，map = 地图页）。 */
  library?: { picks: MapPick[]; atlasName: string; from: 'library' | 'map'; fromPack?: boolean }
  atlas?: string | null
  parent?: string | null
  scene?: string | null
  level?: string | null
}

export const NEW_ATLAS_CHOICE = '__new__'
export const DEFAULT_ATLAS_CHOICE = '__default__'
export const TOP_PARENT = '__top__'
/** 「放到」下拉里「新建地图」的值；其余值 = 已有地图的编号。 */
export const NEW_MAP_CHOICE = '__new-map__'

export interface TargetForm {
  /** NEW_MAP_CHOICE = 新建；否则 = 放进这张已有的图。 */
  into: string
  level: string | null
  atlas: string
  newAtlasName: string
  parent: string
  name: string
}

/** 目标表单 → 后端的 autoPlan 目标。新建时地图集可选已有 / 默认集（后端按名字建）/ 新名字。 */
export function autoTargetOf(f: TargetForm, defaultAtlasName: string): AutoTarget {
  if (f.into !== NEW_MAP_CHOICE) return { mode: 'into', scene: f.into, level: f.level }
  const parent = f.parent === TOP_PARENT ? null : f.parent
  const atlas = f.atlas === NEW_ATLAS_CHOICE ? { name: f.newAtlasName.trim() } : f.atlas === DEFAULT_ATLAS_CHOICE ? { name: defaultAtlasName } : { id: f.atlas }
  return { mode: 'new', atlas, parent, name: f.name }
}

// ───────── 预览树 → 行 ─────────

export type PreviewRow =
  | { kind: 'atlas'; key: string; depth: 0; name: string; pending: boolean; ref: Ref }
  | { kind: 'map'; key: string; depth: number; name: string; pending: boolean; ref: Ref; levels: number; files: number }
  | { kind: 'level'; key: string; depth: number; name: string; pending: boolean; ref: Ref; map: Ref }
  | { kind: 'file'; key: string; depth: number; name: string; source: string; where: 'base' | 'data' | 'scene' | 'player'; map: Ref; level: Ref | null }

const refKey = (r: Ref): string => ('key' in r ? `key:${r.key}` : `id:${r.id}`)

/**
 * 预览树：只画这次导入会碰到的部分（待建的图 / 层级、挂了新内容的已有图，以及它们的上级和所在地图集），没碰到的已有图不出现。
 * 文件行排在它落的图或层级下面；没安排去处的文件另外列在最后一组（unplaced）。
 */
export function previewRows(view: PlanView): { rows: PreviewRow[]; unplaced: PlanFile[] } {
  const nameOf = new Map(view.files.map((f) => [f.source, f.name]))
  const rows: PreviewRow[] = []
  const touched = (n: TreeNode<PlanMapView>): boolean => n.item.pending || n.item.data.length > 0 || n.item.levels.some((l) => l.pending || !!l.base || l.data.length > 0) || n.children.some(touched)
  const fileRow = (source: string, depth: number, where: 'base' | 'data' | 'scene' | 'player', map: Ref, level: Ref | null): PreviewRow => ({ kind: 'file', key: `file:${source}:${refKey(map)}:${level ? refKey(level) : ''}:${where}`, depth, name: nameOf.get(source) ?? source, source, where, map, level })
  const levelRows = (m: PlanMapView, depth: number): void => {
    for (const l of m.levels) {
      const mine = l.pending || !!l.base || l.data.length > 0
      if (!mine && !m.pending) continue
      rows.push({ kind: 'level', key: `level:${refKey(l.ref)}`, depth, name: l.name || '（未命名层）', pending: l.pending, ref: l.ref, map: m.ref })
      for (const src of [l.uvtt, l.base].filter((x): x is string => !!x)) rows.push(fileRow(src, depth + 1, 'base', m.ref, l.ref))
      for (const src of l.data) rows.push(fileRow(src, depth + 1, 'data', m.ref, l.ref))
    }
    for (const src of m.data) rows.push(fileRow(src, depth, 'data', m.ref, null))
    if (m.fvtt) rows.push(fileRow(m.fvtt.source, depth, 'scene', m.ref, null))
  }
  const walk = (nodes: TreeNode<PlanMapView>[], depth: number): void => {
    for (const n of nodes) {
      if (!touched(n)) continue
      const m: PlanMapView = n.item
      const files = m.data.length + m.levels.reduce((s: number, l: PlanLevelView) => s + l.data.length + (l.base ? 1 : 0) + (l.uvtt ? 1 : 0), 0) + (m.fvtt ? 1 : 0)
      rows.push({ kind: 'map', key: `map:${refKey(m.ref)}`, depth, name: m.name, pending: m.pending, ref: m.ref, levels: m.levels.length, files })
      levelRows(m, depth + 1)
      walk(n.children, depth + 1)
    }
  }
  for (const at of view.atlases) {
    if (!at.pending && !at.tree.some(touched)) continue
    rows.push({ kind: 'atlas', key: `atlas:${refKey(at.ref)}`, depth: 0, name: at.name, pending: at.pending, ref: at.ref })
    walk(at.tree, 1)
  }
  const unplaced = view.files.filter((f) => view.unplaced.includes(f.source))
  return { rows, unplaced }
}

// ───────── 同层号的几份 UVTT = 一层楼的几个版本（2V，D08-V）─────────

/**
 * 同一张图里的几份 UVTT 怎么排：和落地时 uvttDraft 用同一个分法（uvttFloorGroups）。同一层号的几份（Day_Lvl1 / Night_Lvl1）会并成一层楼的几个版本，
 * 预览里在每一份旁边写明，并告诉地图行「实际只会有几层」（merged = 每张图里被并掉的层数，和 byMap 同序）；单独一份或每份各一层的不写。
 * docs = 每份的名字（和落地时一样用来源名），byMap = 每张图里的 UVTT 来源编号。
 */
export function uvttVersionNotes(docs: ReadonlyArray<{ id: string; name: string }>, byMap: ReadonlyArray<readonly string[]>): { notes: Record<string, string>; merged: number[] } {
  const notes: Record<string, string> = {}
  const merged: number[] = []
  const name = new Map(docs.map((d) => [d.id, d.name]))
  for (const ids of byMap) {
    merged.push(0)
    if (ids.length < 2) continue
    let groups: ReturnType<typeof uvttFloorGroups<{ fileName: string; id: string }>>
    try { groups = uvttFloorGroups(ids.map((id) => ({ fileName: name.get(id) ?? id, id }))) } catch { continue } // 排不出楼层（落地时校验会报原因）：预览不写
    const byFloor = new Map<number, Array<{ id: string; variant: string | null }>>()
    for (const l of groups.levels) byFloor.set(l.floor, [...(byFloor.get(l.floor) ?? []), { id: l.file.id, variant: l.variant ?? null }])
    for (const [floor, members] of byFloor) {
      if (members.length < 2) continue
      merged[merged.length - 1]! += members.length - 1
      members.forEach((m, i) => { notes[m.id] = `第 ${floor + 1} 层楼的版本「${m.variant ?? `版本 ${i + 1}`}」，同层 ${members.length} 份并成一层` })
    }
  }
  return { notes, merged }
}
