// D09 页签① 「从文件导入」的纯逻辑（设计 D09-1，2A）：把选文件 / 拖放 / 地址输入变成后端要的输入，把入口意图变成放置目标，把预览树压成可画的行。
//   界面只显示这里的结果；联网、读取、落地全在 stores/map-import.ts，这里不碰存档。
import { baseSource } from '../../core/map/content/bases'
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
/** 进阶选项里的服务类型（后端读取器登记过的协议；WMTS 是一份说明文件，走文件导入）。 */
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
export function locationOf(address: string, kind: ServiceKind, /** 瓦片服务最多放大到第几级；不给 = 自动。 */ deepest?: number): LocationResult {
  const url = address.trim()
  if (!url) return { ok: false, error: '请先填写地址' }
  const service = kind === 'auto' ? detectService(url) : kind
  const loc: SourceLocation = service ? { kind: 'service', protocol: service, url, ...(deepest !== undefined ? { options: { maxzoom: deepest } } : {}) } : { kind: 'url', url }
  try { checkLocation(loc) } catch (e) { return { ok: false, error: e instanceof Error ? e.message : String(e) } }
  return { ok: true, loc }
}

// ───────── 入口意图 → 放置目标 ─────────

/** 各入口只传这些（设计 D09 入口路由收敛表）：目标集 / 图 / 层、默认页签、取消后回到哪里。 */
export interface AddIntent {
  tab?: 'import' | 'blank' | 'library' | 'shelf' | 'campaign'
  /** 页签①打开时直接读这几份文件（笔记 ⋯ → 导入… 选了表格文件）。 */
  files?: File[]
  /** 页签③「从地图库选取」带进来的预选（书架图编号）；预选图的下级一起勾上。 */
  shelfPicks?: string[]
  /** 页签①的落点：shelf = 导入到地图库（锁定地图库为目标，没有战役也能用，遇重复走 D12 同一张清单）。 */
  target?: 'shelf'
  /** 找回模式（M7）：地图包只用来补本战役缺的地图原版，已有的修改保留。 */
  recover?: boolean
  /** 地图包文件（.trpgsave）放进页签①时用：找回模式 / 导入到地图库。 */
  /** 页签④ 「从资料库选取」带进来的预选（【库】包页 / 详情 / 阅读器「导入到地图…」）；from = 取消 / 完成后回哪里（library = 回弹出它的库页，map = 地图页）。 */
  library?: { picks: MapPick[]; atlasName: string; from: 'library' | 'map'; fromPack?: boolean; /** 整本导：不出勾选，直接开始。 */ whole?: boolean }
  atlas?: string | null
  /** 用户是在这个地图集上点的导入（不是页面顺手带上当前地图集）。 */
  atlasPicked?: boolean
  parent?: string | null
  scene?: string | null
  level?: string | null
  /** 用这次贴的网址换掉这一张底图（目录里的那一行、在哪、叫什么）。 */
  replace?: { key: string; at: { scene: string; level: string | null }; name: string }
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

/** 目标表单 → 后端的 buildPlan 目标。新建时地图集可选已有 / 新名字；还没有地图集 = 名字留空，作者写明的顶层文件夹各成一个地图集，没写的用默认名。 */
export function autoTargetOf(f: TargetForm): AutoTarget {
  if (f.into !== NEW_MAP_CHOICE) return { mode: 'into', scene: f.into, level: f.level }
  const parent = f.parent === TOP_PARENT ? null : f.parent
  const atlas = f.atlas === NEW_ATLAS_CHOICE ? { name: f.newAtlasName.trim() } : f.atlas === DEFAULT_ATLAS_CHOICE ? { name: '' } : { id: f.atlas }
  return { mode: 'new', atlas, parent, name: f.name }
}

// ───────── 预览树 → 行 ─────────

export type PreviewRow =
  | { kind: 'atlas'; key: string; depth: 0; name: string; pending: boolean; ref: Ref }
  | { kind: 'map'; /** 作者写明的底图这次没带来：缺哪一张。 */ missing?: string; key: string; depth: number; name: string; pending: boolean; ref: Ref; levels: number; files: number }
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
  const touched = (n: TreeNode<PlanMapView>): boolean => n.item.pending || n.item.data.length > 0 || n.item.levels.some((l) => l.pending || !!l.base || l.bases.length > 0 || l.data.length > 0) || n.children.some(touched)
  const fileRow = (source: string, depth: number, where: 'base' | 'data' | 'scene' | 'player', map: Ref, level: Ref | null): PreviewRow => ({ kind: 'file', key: `file:${source}:${refKey(map)}:${level ? refKey(level) : ''}:${where}`, depth, name: nameOf.get(source) ?? source, source, where, map, level })
  const levelRows = (m: PlanMapView, depth: number): void => {
    for (const l of m.levels) {
      const mine = l.pending || !!l.base || l.bases.length > 0 || l.data.length > 0
      if (!mine && !m.pending) continue
      rows.push({ kind: 'level', key: `level:${refKey(l.ref)}`, depth, name: l.name || '（未命名层）', pending: l.pending, ref: l.ref, map: m.ref })
      for (const src of new Set([l.uvtt, l.base, ...l.bases.map(baseSource)].filter((x): x is string => !!x))) rows.push(fileRow(src, depth + 1, 'base', m.ref, l.ref))
      for (const src of l.data) rows.push(fileRow(src, depth + 1, 'data', m.ref, l.ref))
    }
    for (const src of m.data) rows.push(fileRow(src, depth, 'data', m.ref, null))
    if (m.fvtt) rows.push(fileRow(m.fvtt.source, depth, 'scene', m.ref, null))
  }
  const walk = (nodes: TreeNode<PlanMapView>[], depth: number): void => {
    for (const n of nodes) {
      if (!touched(n)) continue
      const m: PlanMapView = n.item
      const files = m.data.length + m.levels.reduce((s: number, l: PlanLevelView) => s + l.data.length + (l.base ? 1 : 0) + l.bases.length + (l.uvtt ? 1 : 0), 0) + (m.fvtt ? 1 : 0)
      rows.push({ kind: 'map', key: `map:${refKey(m.ref)}`, depth, name: m.name, pending: m.pending, ref: m.ref, levels: m.levels.length, files, ...(m.missing ? { missing: m.missing } : {}) })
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

// ───────── 5B0：预览里每份文件的「去向灰字」、能力受限、可选区分组 ─────────

const MB = 1024 * 1024
const zoomText = (t: { min: number; max: number }): string => (t.min === t.max ? `z${t.min}` : `z${t.min}–${t.max}`)
const n = (v: number): string => v.toLocaleString('zh-CN')

/**
 * 地图树里一份文件的去向灰字（预览用将来时：「将导入」「将保留原件」，写入后才写「已保存」）。
 * 数量分开写：数据项数、能画的对象数分别写；报不出写「读不出数量」，不写 0。
 */
export function placeText(f: PlanFile, where: 'base' | 'data' | 'scene' | 'player'): string {
  const x = f.fact
  if (where === 'scene') return '场景'
  if (f.category === 'limited') return '将保留原件'
  if (where === 'base' || (where !== 'data' && (f.category === 'bases' || f.category === 'levels'))) {
    const kind = f.reader === 'video' ? '视频' : f.category === 'bases' ? (x?.tile ? '瓦片' : '地理栅格') : '图片'
    return ['底图', x?.baseNames?.length ? (x.baseNames.length > 1 && !x.stacked ? `${x.baseNames[0]}（文件里另有 ${x.baseNames.length - 1} 张：${x.baseNames.slice(1).join('、')}；导入后在「文件与数据」里换）` : x.baseNames.join('、')) : '', kind, x?.tile ? `${zoomText(x.tile)} · ${x.tile.format}` : x?.size ? `${x.size.width}×${x.size.height}` : '', x?.online ? '链接，要联网' : '', f.backup === 'blocked' ? '网站不让比对内容，已按范围接上在线清晰层' : f.backup === 'open' ? '没能核对内容，已按范围接上在线清晰层' : f.backup ? '和本地那份是同一张图，留作备用' : ''].filter(Boolean).join(' · ')
  }
  if (!x) return '数据'
  if (x.geometry === 'no') return `表 · ${x.count == null ? '读不出行数' : `${n(x.count)} 行`} · 没有位置，只能查表`
  const total = [x.layers && x.layers > 1 ? `${n(x.layers)} 个图层` : '', x.categories ? `${n(x.categories)} 类` : '', x.count == null ? '读不出数量' : `将导入 ${n(x.count)} 项`].filter(Boolean).join(' · ')
  return `数据 · ${total}${x.drawn != null && x.count != null && x.drawn !== x.count ? ` · 能画 ${n(x.drawn)}` : ''}`
}

export interface Limit { kind: 'undrawable' | 'missing' | 'partial'; text: string; detail: string[] }
/** 识别成功但能力受限（设计 §1.1）：缺配套文件 / 只能读出一部分 / 能读取但暂不能画。三种都不拦确认，这份文件的原件照样保留。 */
export function limitOf(f: PlanFile): Limit | null {
  const x = f.fact
  if (!x) return null
  if (x.missing.length) return { kind: 'missing', text: `缺 ${x.missing.length} 个配套文件 · 将保留原件，补齐后可读`, detail: x.missing }
  if (x.partial) return { kind: 'partial', text: `只能读出一部分（${x.partial.read} / ${x.partial.total} 个图层）· 将保留原件`, detail: x.partial.problems }
  if (f.category === 'limited' || (f.category === 'bases' && !x.draws)) return { kind: 'undrawable', text: f.category === 'limited' ? '将保留原件 · 能查看数据，暂不能在画布显示' : '将保留原件 · 暂不能在画布显示', detail: x.why ? [x.why] : [] }
  return null
}

const dirOf = (p: string): string => p.split('/').slice(0, -1).join('/')
export interface OptionalGroup {
  /** 稳定键：目录（文件夹行）或来源编号（单个文件行）。 */
  key: string
  folder: boolean
  /** 文件夹行显示的目录；单个文件行 = 文件名。 */
  name: string
  dir: string
  files: PlanFile[]
}
/**
 * 可选区（归属不明、默认不导入）按目录分行：一个目录里有 ≥2 份 = 一行文件夹（勾上后按整组处理，不逐张确认）；只有 1 份 = 单个文件一行。
 * 子目录各自一行（树的箭头只表示上下级，全部列出）。顺序 = 文件在批里出现的顺序。
 */
export function optionalGroups(view: PlanView, /** 另有自己那一段的（资料表）。 */ elsewhere: ReadonlySet<string> = new Set()): OptionalGroup[] {
  const mine = view.files.filter((f) => f.candidate && !elsewhere.has(f.source))
  const byDir = new Map<string, PlanFile[]>()
  for (const f of mine) byDir.set(dirOf(f.entry), [...(byDir.get(dirOf(f.entry)) ?? []), f])
  const out: OptionalGroup[] = []
  for (const [dir, files] of byDir) {
    if (files.length >= 2 && dir) out.push({ key: `dir:${dir}`, folder: true, name: `${dir.split('/').pop()}/`, dir, files })
    else for (const f of files) out.push({ key: `file:${f.source}`, folder: false, name: f.name, dir, files: [f] })
  }
  return out
}
/** 一组可选文件现在的去向：全部随附给同一批来源 / 单独成图 / 还没选（null）。 */
export function groupChoice(g: OptionalGroup): { on: boolean; hosts: string[] } {
  const placed = g.files.filter((f) => f.placed.length > 0)
  const hosts = [...new Set(g.files.flatMap((f) => f.attachedTo))]
  return { on: placed.length > 0, hosts }
}
/**
 * 「随附给…」能选的来源：这一批里已经放到地图上的数据 / 工程。默认只在「恰好有一份」时替用户选：
 *   和这组文件同一个目录、或者在它上面最近的一层目录里的那一份（图标放在数据所在目录的子目录里很常见）；同一层有好几份 = 分不清，不替他选。
 */
export function attachHosts(view: PlanView, dir: string): { options: Array<{ source: string; name: string }>; preferred: string | null } {
  const hosts = view.files.filter((f) => f.category === 'data' && f.placed.some((p) => p.as === 'data'))
  const above = hosts.filter((f) => { const d = dirOf(f.entry); return d === dir || d === '' || dir.startsWith(`${d}/`) })
  const near = above.reduce((n, f) => Math.max(n, dirOf(f.entry).length), -1)
  const closest = above.filter((f) => dirOf(f.entry).length === near)
  return { options: hosts.map((f) => ({ source: f.source, name: f.name })), preferred: (closest.length === 1 ? closest[0] : hosts.length === 1 ? hosts[0] : undefined)?.source ?? null }
}
export const sizeLabel = (bytes: number): string => (bytes >= MB ? `${(bytes / MB).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`)

// ───────── 同一张图里几份瓦片 / 视频底图：分开还是组合（设计 §4）─────────
export interface BaseCombo {
  /** 这张待建图。 */
  map: Ref
  /** 现在是不是组合成了一层（某一层里有 ≥2 份底图）。 */
  combined: boolean
  /** 含底图的层级（计划里的顺序）。 */
  levels: Array<{ key: string; name: string; bases: string[] }>
  /** 全部底图来源，按现在的顺序（组合时下标 0 在最上面）。 */
  sources: string[]
  /** 文件里没有正式写明是一套，但范围相同、缩放正好接上时的提示（只是提示，不拿来自动组合）。 */
  hint: string | null
  /** 组合后缺的缩放级（中间断档）：放大到这一级时用下面一级拉伸显示。 */
  gaps: string[]
}
const sameBox = (a?: [number, number, number, number], b?: [number, number, number, number]): boolean => !!a && !!b && a.every((v, i) => Math.abs(v - b[i]!) < 1e-6)

/** 每张待建图里的底图组合情况（只有 ≥2 份瓦片 / 视频底图的图才有）。 */
export function baseCombos(view: PlanView): BaseCombo[] {
  const fileOf = new Map(view.files.map((f) => [f.source, f]))
  const out: BaseCombo[] = []
  const walk = (nodes: TreeNode<PlanMapView>[]): void => {
    for (const nd of nodes) {
      const m = nd.item
      const levels = m.levels.filter((l) => l.bases.length > 0).map((l) => ({ key: 'key' in l.ref ? l.ref.key : '', name: l.name, bases: l.bases }))
      const sources = levels.flatMap((l) => l.bases)
      if (new Set(sources.map(baseSource)).size < 2) { walk(nd.children); continue } // 同一份文件里写好的几张底图：作者已经定了怎么叠
      if (m.pending && sources.length >= 2 && levels.every((l) => !!l.key)) {
        const tiles = sources.map((s) => fileOf.get(baseSource(s))?.fact?.tile).filter((t): t is NonNullable<typeof t> => !!t)
        const ordered = [...tiles].sort((a, b) => a.min - b.min)
        const adjacent = ordered.length === sources.length && ordered.every((t, i) => i === 0 || t.min === ordered[i - 1]!.max + 1)
        const same = ordered.length === sources.length && ordered.every((t) => sameBox(t.bounds, ordered[0]!.bounds))
        const gaps: string[] = []
        for (let i = 1; i < ordered.length; i++) {
          const prev = ordered[i - 1]!, next = ordered[i]!
          if (next.min > prev.max + 1) gaps.push(`${zoomText({ min: prev.max + 1, max: next.min - 1 })} 没有，放大到这一级时用 z${prev.max} 拉伸显示`)
        }
        out.push({ map: m.ref, combined: levels.some((l) => l.bases.length > 1), levels, sources, hint: same && adjacent ? '两份范围相同，缩放正好接上，可能是同一套；文件里没有正式写明。' : null, gaps })
      }
      walk(nd.children)
    }
  }
  for (const at of view.atlases) walk(at.tree)
  return out
}
