// 单一导入入口的后端（P8-F F3）：拖进一组文件 → 原件全部进资产库（先存，后面哪一步出错都不丢）→ 后台线程按登记表认格式 →
//   每条来源从原件建读取缓存 → 逐层写清 已保存 / 已读取 / 可显示 / 缺依赖 / 限制；然后由调用方（地图 store）按「放到哪里」落地。
//   这里不建场景、不写存档：只交回分析结果和「怎么放」的方案（纯数据），落地时 store 用已有的建图 / 加层 / 换底图动作 + 写来源记录。
//   谁都不认得的文件也照样保存成一条「没有读取器」的来源（原件随存档 / 地图包带走），不丢、不冒充读出来了。
import { docId } from '../ids'
import { probeVideo } from '../sources/client'
import { sourceDoc, type SourceDoc } from '../sources/records'
import type { OriginalFile, SourceRecord } from '../sources/types'
import type { Georef } from '../georef'
import type { ImageImport } from '../image-file'
import type { MapContentService, SourceState } from './service'
import type { LoadedSource } from './views'
import { drawerOf } from './drawing'

export interface ImportInput { path: string; file: Blob | ArrayBuffer }

export interface ImportAnalysis {
  batch: string
  files: OriginalFile[]
  /** 这一批的来源记录（还没挂到任何图上：uses 空）。 */
  docs: SourceDoc[]
  /** 每条来源的状态（顺序同 docs）。 */
  states: SourceState[]
  /** 读出来的内容（落地时要用：图片尺寸、配准、UVTT 原文）。 */
  loaded: Record<string, LoadedSource>
  /** FVTT 来源里的场景（编号、名字、它自己的层级）和日志条数：放置计划按场景编号指它，不用整份文档。 */
  vtt: Record<string, VttContent>
  /** 这一批新存进资产库的原件哈希：确认导入后没分配到地图上的、或放弃导入时，只清这些。 */
  fresh: string[]
  /** 读不到字节的文件（访问失败：被移动 / 删除、浏览器不给读）：没保存、没认格式，和「没有读取器」分开列。 */
  unreadable?: Array<{ path: string; reason: string }>
  problems: string[]
}

/** player：这个场景是同一份里另一个场景的玩家版（作者在库里明确写的 mapParent，导入时记在场景 flags 的 libraryMap 上），值 = 主图场景编号。 */
/** playerOf：玩家版的主图不在这一份里时，主图在库里的身份（set / prop / corpus / map = library/map-identity.ts 的身份），计划按它去找本空间里已有的那张主图。
 *  library：这个场景自己是库里哪张图（同一身份；玩家版落地时记到主图上，好反查用途）。 */
export interface LibraryMapId { set: string; prop: string; corpus: string; map: string }
export interface VttContent { scenes: Array<{ id: string; name: string; levels: Array<{ id: string; name: string }>; player?: string; playerOf?: LibraryMapId; library?: LibraryMapId }>; journal: number }

/** 没有读取器的原件：照样保存，状态如实写。 */
export const NO_READER = 'none'

/** 导入出错时写明停在哪一步（保存原件 / 认格式 / 读取），原因照原话；取消不改写。 */
async function atStep<T>(step: string, run: () => Promise<T>, signal?: AbortSignal): Promise<T> {
  try { return await run() } catch (error) {
    if (signal?.aborted) throw error
    throw new Error(`「${step}」这一步没成功：${error instanceof Error ? error.message : String(error)}`, { cause: error })
  }
}

/**
 * 分析一批输入。出错或被取消时，这一步已经新存进资产库、却没人引用的原件交给 onFail 清掉（没有结果可交，调用方没法走 discardAnalysis）。
 */
export async function analyzeImport(svc: MapContentService, inputs: readonly ImportInput[], onStep?: (step: string, done: number, total: number) => void, signal?: AbortSignal, onFail?: (added: string[]) => Promise<void>): Promise<ImportAnalysis> {
  const seen = { added: [] as string[] }
  try { return await analyzeCore(svc, inputs, onStep, signal, seen) } catch (error) {
    if (seen.added.length) await onFail?.(seen.added).catch((e: unknown) => console.warn('[trpg-assistant] 清理没用上的原始文件没成功', e))
    throw error
  }
}

async function analyzeCore(svc: MapContentService, inputs: readonly ImportInput[], onStep: ((step: string, done: number, total: number) => void) | undefined, signal: AbortSignal | undefined, seen: { added: string[] }): Promise<ImportAnalysis> {
  const batch = docId()
  onStep?.('保存原始文件', 0, inputs.length)
  const { files, added, unreadable } = await atStep('保存原始文件', () => svc.reader().ingest(inputs.map((x) => ({ path: x.path, file: x.file }))), signal)
  seen.added = added
  signal?.throwIfAborted()
  // 一个都读不到：整批没法继续，写明是访问失败、哪些文件、浏览器原话
  if (!files.length && unreadable.length) throw new Error(`「保存原始文件」这一步没成功：${unreadable.length} 个文件都读不到（访问失败，不是格式不支持）。${unreadable.slice(0, 3).map((u) => `「${u.path}」${u.reason}`).join('；')}`)
  const unreadNote = unreadable.map((u) => `读不到文件「${u.path}」（访问失败，不是格式不支持）：${u.reason}`)
  onStep?.('认格式', 0, 1)
  const claim = await atStep('认格式', () => svc.reader().claim(files), signal)
  const records: SourceRecord[] = [...claim.sources, ...claim.unread.map((p): SourceRecord => ({ id: crypto.randomUUID(), reader: NO_READER, entry: p, deps: [], open: {}, uses: [], view: {} }))]
  // 工程引用的文件：既当工程的依赖，也各自一条来源，指回工程（不单独挂到图上，图上只显示工程的图层）
  const parentOf = new Map<string, string>()
  for (const s of records) if (s.reader === 'qgis') for (const d of s.deps) for (const x of records) if (x !== s && x.entry === d) parentOf.set(x.id, s.id)
  const docs = records.map((s) => sourceDoc(s, files, batch, parentOf.has(s.id) ? { parent: parentOf.get(s.id)! } : {}))
  // 视频尺寸 / 时长只有界面线程的视频元素读得到：建缓存时随请求带过去
  const hints: Record<string, Record<string, unknown>> = {}
  for (const d of docs.filter((x) => x.reader === 'video')) {
    const input = inputs.find((x) => x.path === d.entry)
    if (input) hints[d.id] = await probeVideo(input.file instanceof Blob ? input.file : new Blob([input.file]))
  }
  const states: SourceState[] = []
  const loaded: Record<string, LoadedSource> = {}
  for (const [i, d] of docs.entries()) {
    signal?.throwIfAborted()
    onStep?.('读取', i, docs.length)
    if (d.reader === NO_READER) { states.push({ id: d.id, name: d.name, reader: d.reader, saved: { ok: true, missing: [] }, read: { ok: false, reason: '没有能读这个格式的读取器（原始文件已保存）' }, items: [], problems: [] }); continue }
    // 主动导入：缓存没有就从原件建（只在这里和用户点「重新读取」时建）；预览只用目录，不读整份对象
    const st = await svc.state(d, docs, { build: true, signal, onProgress: p => onStep?.(p.stage, p.done, p.total), ...(hints[d.id] ? { hints: hints[d.id] } : {}) })
    signal?.throwIfAborted()
    states.push(st)
    if (st.read.ok) loaded[d.id] = await svc.open(d, docs)
  }
  // FVTT：场景清单（编号、名字、层级）给放置计划用；FVTT 导出是一份 JSON，读整项 scenes 不是大读
  const vtt: Record<string, VttContent> = {}
  for (const d of docs.filter((x) => x.reader === 'fvtt' && loaded[x.id])) {
    const l = loaded[d.id]!
    const scenes = l.items.some((i) => i.key === 'scenes') ? ((await svc.withItem(l, 'scenes')).objects.get('scenes') ?? []) : []
    type Lib = { set?: unknown; prop?: unknown; corpus?: unknown; map?: unknown; imageType?: unknown; parent?: unknown; parentMap?: unknown }
    const libOf = (v: unknown): Lib | null => { const f = (v as { flags?: Record<string, { libraryMap?: unknown }> }).flags?.['trpg-assistant']?.libraryMap; return f && typeof f === 'object' ? f as Lib : null }
    const idOf = (lib: Lib | null, map: unknown): LibraryMapId | undefined => (lib && typeof lib.set === 'string' && typeof lib.prop === 'string' && typeof lib.corpus === 'string' && typeof map === 'string' && map ? { set: lib.set, prop: lib.prop, corpus: lib.corpus, map } : undefined)
    // 玩家版指的主图身份（作者 mapParent，按同一身份函数算好记在 parentMap 上）
    const parentOf = (lib: Lib | null): string | undefined => (lib?.imageType === 'mapPlayer' && typeof lib.parentMap === 'string' && lib.parentMap ? lib.parentMap : undefined)
    const mainOf = (v: unknown): string | undefined => {
      const lib = libOf(v); const parent = parentOf(lib)
      return parent ? scenes.find((o) => { const m = libOf(o.value); return m?.imageType !== 'mapPlayer' && m?.map === parent && m?.set === lib!.set && m?.corpus === lib!.corpus })?.id : undefined
    }
    vtt[d.id] = {
      scenes: scenes.map((o) => {
        const v = o.value as { name?: unknown; levels?: unknown }
        const lib = libOf(v)
        const main = mainOf(v)
        const parent = parentOf(lib)
        const self = idOf(lib, lib?.map)
        return { id: o.id, name: typeof v.name === 'string' ? v.name : o.id, levels: (Array.isArray(v.levels) ? v.levels : []).filter((x): x is { _id: string; name?: unknown } => !!x && typeof x === 'object' && typeof (x as { _id?: unknown })._id === 'string').map((x) => ({ id: x._id, name: typeof x.name === 'string' ? x.name : x._id })),
          ...(main ? { player: main } : {}), ...(!main && parent && idOf(lib, parent) ? { playerOf: idOf(lib, parent)! } : {}), ...(self ? { library: self } : {}) }
      }),
      journal: l.items.find((i) => i.key === 'journal')?.count ?? 0,
    }
  }
  signal?.throwIfAborted()
  return { batch, files, docs, states, loaded, vtt, fresh: added, ...(unreadable.length ? { unreadable } : {}), problems: [...unreadNote, ...claim.problems] }
}

// ───────── 怎么放（纯函数） ─────────
export interface Placement {
  /** 当底图的图片（一份 = 一层，按文件名排；名字 = 文件名，只当可改的建议；高度不编）。 */
  levels: Array<{ source: string; name: string; image: ImageImport }>
  /** 挂到图上的数据来源。 */
  data: string[]
  /** VTT 场景（UVTT / FVTT 场景 / FVTT 冒险里的场景）：由 store 按官方场景导入。 */
  scenes: string[]
  /** FVTT 日志（单独的日志 / 冒险里的日志）：进笔记库。 */
  journal: string[]
  /** 只保存、这一阶段不画的（PDF、视频、3D、高度图、没有读取器的…），状态里写了原因。 */
  saved: string[]
}

/** SVG 的尺寸（读取器把根元素属性原样记在 detail.attrs）：width / height 是数字或 px 就用；否则（百分比、没写）用 viewBox 的宽高；都没有 = 不知道尺寸。 */
export function svgSize(attrs: unknown): { width: number; height: number } | null {
  const a = (attrs && typeof attrs === 'object' ? attrs : {}) as Record<string, unknown>
  const num = (v: unknown): number | undefined => { const m = typeof v === 'string' ? /^\s*(\d+(?:\.\d+)?)\s*(?:px)?\s*$/.exec(v) : null; const n = m ? Number(m[1]) : typeof v === 'number' ? v : NaN; return Number.isFinite(n) && n > 0 ? n : undefined }
  const vb = typeof a.viewBox === 'string' ? a.viewBox.trim().split(/[\s,]+/).map(Number) : []
  const okVb = vb.length === 4 && vb.every(Number.isFinite) && vb[2]! > 0 && vb[3]! > 0
  const width = num(a.width) ?? (okVb ? vb[2] : undefined), height = num(a.height) ?? (okVb ? vb[3] : undefined)
  return width && height ? { width, height } : null
}
/** GDAL 的地理变换（[左上 x, 每像素 x, 旋转, 左上 y, 旋转, 每像素 y]，按像素格角）→ 插件的仿射配准（同 world file 写法）。 */
export function georefFromGdal(gt: unknown, crs?: string): Georef | undefined {
  if (!Array.isArray(gt) || gt.length !== 6 || !gt.every((n) => typeof n === 'number' && Number.isFinite(n))) return undefined
  const [c, a, b, f, d, e] = gt as number[]
  if (a === 1 && b === 0 && c === 0 && d === 0 && e === 1 && f === 0) return undefined // GDAL 没有配准时给的默认值
  return { kind: 'affine', a: a!, b: b!, c: c!, d: d!, e: e!, f: f!, source: 'gdal', ...(crs ? { crs } : {}) }
}

export function placementOf(a: ImportAnalysis): Placement {
  const p: Placement = { levels: [], data: [], scenes: [], journal: [], saved: [] }
  const stateOf = new Map(a.states.map((s) => [s.id, s]))
  const byName = [...a.docs].sort((x, y) => x.entry.localeCompare(y.entry, undefined, { numeric: true, sensitivity: 'base' }))
  for (const d of byName) {
    const st = stateOf.get(d.id)
    const l = a.loaded[d.id]
    if (d.parent || !st?.read.ok || !l) { if (!d.parent) p.saved.push(d.id); continue }
    // VTT 场景自带的地图图片随场景导入（场景按官方结构建图），不单独当一层底图
    if (d.reader === 'uvtt') { p.scenes.push(d.id); continue }
    if (d.reader === 'fvtt') {
      const kinds = new Set(l.items.map((i) => i.kind))
      if (kinds.has('Scene')) p.scenes.push(d.id)
      if (kinds.has('JournalEntry')) p.journal.push(d.id)
      if (!kinds.has('Scene') && !kinds.has('JournalEntry')) p.saved.push(d.id)
      continue
    }
    const it = l.items.find((x) => drawerOf(x)?.levelBackground)
    if (it) {
      const det = (it.detail ?? {}) as { width?: number; height?: number; mime?: string; attrs?: unknown; gdal?: { size?: number[]; geoTransform?: unknown; coordinateSystem?: { wkt?: string } } }
      const svg = it.kind === 'image/svg+xml' ? svgSize(det.attrs) : null
      const width = det.width ?? svg?.width ?? det.gdal?.size?.[0], height = det.height ?? svg?.height ?? det.gdal?.size?.[1]
      const f = d.files.find((x) => x.path === d.entry)!
      if (!width || !height) { p.saved.push(d.id); continue }
      const georef = georefFromGdal(det.gdal?.geoTransform, det.gdal?.coordinateSystem?.wkt)
      p.levels.push({ source: d.id, name: d.name.replace(/\.[^.]+$/, ''), image: { kind: 'image', name: d.name, width, height, src: f.asset, bytes: f.size, type: f.mime, ...(georef ? { georef } : {}) } })
      continue
    }
    if (st.items.some((i) => i.family === 'data')) p.data.push(d.id)
    else p.saved.push(d.id)
  }
  return p
}
