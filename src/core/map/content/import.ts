// 单一导入入口的后端（P8-F F3）：拖进一组文件 → 原件全部进资产库（先存，后面哪一步出错都不丢）→ 后台线程按登记表认格式 →
//   每条来源从原件建读取缓存 → 逐层写清 已保存 / 已读取 / 可显示 / 缺依赖 / 限制；然后由调用方（地图 store）按「放到哪里」落地。
//   这里不建场景、不写存档：只交回分析结果和「怎么放」的方案（纯数据），落地时 store 用已有的建图 / 加层 / 换底图动作 + 写来源记录。
//   谁都不认得的文件也照样保存成一条「没有读取器」的来源（原件随存档 / 地图包带走），不丢、不冒充读出来了。
import { docId } from '../ids'
import { probeVideo } from '../sources/client'
import { sourceDoc, type SourceDoc } from '../sources/records'
import type { OriginalFile, SourceLocation, SourceRecord } from '../sources/types'
import type { ImageImport } from '../image-file'
import type { MapContentService, SourceState } from './service'
import type { LoadedSource } from './views'
import { sourceCan } from './home'
export { georefFromGdal, svgSize } from './home'
import { factOf, type ImportFact } from './facts'
import { browserEyes } from './eyes'
import { relationsOf } from './relate'
import type { MapRelations } from './relations'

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
  /** 读取器交的关系清单（build-tree.ts 按它建地图树）；只在内存里。 */
  relations?: MapRelations
  /** 资料库那边写明的上下级地图（书的正文结构），交关系时用。 */
  under?: LibraryUnder[]
  /** 这一批新存进资产库的原件哈希：确认导入后没分配到地图上的、或放弃导入时，只清这些。 */
  fresh: string[]
  /** 读不到字节的文件（访问失败：被移动 / 删除、浏览器不给读）：没保存、没认格式，和「没有读取器」分开列。 */
  unreadable?: Array<{ path: string; reason: string }>
  /** 每份来源这次实际读出了什么（预览的去向灰字用）。 */
  facts?: Record<string, ImportFact>
  /** 拒收的普通压缩包（太大、加密、路径不安全、损坏…）：整个包没有展开、没有任何原件落库；预览的「读不了」区里写原因。 */
  refused?: Array<{ path: string; reason: string; code: string }>
  /** 展开了的普通压缩包：预览里写「压缩包 · 展开 N 份」，条目路径 = 压缩包路径 + 包内路径。 */
  archives?: Array<{ path: string; entries: number }>
  problems: string[]
}

/** player：这个场景是同一份里另一个场景的玩家版（作者在库里明确写的 mapParent，导入时记在场景 flags 的 libraryMap 上），值 = 主图场景编号。 */
/** playerOf：玩家版的主图不在这一份里时，主图在库里的身份（set / prop / corpus / map = library/map-identity.ts 的身份），计划按它去找本空间里已有的那张主图。
 *  library：这个场景自己是库里哪张图（同一身份；玩家版落地时记到主图上，好反查用途）。 */
export interface LibraryMapId { set: string; prop: string; corpus: string; map: string }
/** map 这张图的正文写在 parent 那张图的一个区块里。 */
export interface LibraryUnder { map: LibraryMapId; parent: LibraryMapId }
export interface VttContent { scenes: Array<{ id: string; name: string; levels: Array<{ id: string; name: string }>; player?: string; playerOf?: LibraryMapId; library?: LibraryMapId }>; journal: number }

/** 没有读取器的原件：照样保存，状态如实写。 */
export const NO_READER = 'none'

/** 这一批从哪里来：来源位置记到每份来源上；under = 资料库写明的上下级。认关系要用，所以分析开始时就给。 */
export interface Origin { location?: SourceLocation; under?: LibraryUnder[] }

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
export async function analyzeImport(svc: MapContentService, inputs: readonly ImportInput[], onStep?: (step: string, done: number, total: number) => void, signal?: AbortSignal, onFail?: (added: string[]) => Promise<void>, origin?: Origin): Promise<ImportAnalysis> {
  const seen = { added: [] as string[] }
  try { return await analyzeCore(svc, inputs, onStep, signal, seen, origin) } catch (error) {
    if (seen.added.length) await onFail?.(seen.added).catch((e: unknown) => console.warn('[trpg-assistant] 清理没用上的原始文件没成功', e))
    throw error
  }
}

async function analyzeCore(svc: MapContentService, inputs: readonly ImportInput[], onStep: ((step: string, done: number, total: number) => void) | undefined, signal: AbortSignal | undefined, seen: { added: string[] }, origin: Origin = {}): Promise<ImportAnalysis> {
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
  const docs = records.map((s) => sourceDoc(origin.location ? { ...s, location: origin.location } : s, files, batch, parentOf.has(s.id) ? { parent: parentOf.get(s.id)! } : {}))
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
  // 预览要写的实际数量：数据项数、有位置的对象数、瓦片范围、缺的配套文件（只读目录和少量对象核对，读不出的写未知）
  const facts: Record<string, ImportFact> = {}
  for (const st of states) if (!docs.find((x) => x.id === st.id)?.parent) facts[st.id] = await factOf(svc, st, loaded[st.id])
  signal?.throwIfAborted()
  const out: ImportAnalysis = { batch, files, docs, states, loaded, vtt, facts, fresh: added, ...(origin.under?.length ? { under: origin.under } : {}), ...(unreadable.length ? { unreadable } : {}), problems: [...unreadNote, ...claim.problems] }
  onStep?.('对位置', 0, 1)
  const eyes = typeof document === 'undefined' ? undefined : browserEyes(out, inputs, svc.reader(), signal)
  out.relations = await atStep('对位置', () => relationsOf(out, async (source, item) => ((await svc.withItem(loaded[source]!, item)).objects.get(item) ?? []).map((o) => o.value), eyes), signal)
  return out
}

// ───────── 怎么放（纯函数） ─────────
export interface Placement {
  /** 能当底图的图片（一份 = 一层，按文件名排；名字 = 文件名，只当可改的建议；高度不编）。 */
  levels: Array<{ source: string; name: string; image: ImageImport }>
  /** 本身就是二维底图、但不是一张图片的来源（瓦片包、视频；读取器登记 baseAs）：放成层级的底图用途，可多份合成一层。 */
  bases: Array<{ source: string; name: string; kind: 'tiles' | 'video' | 'raster' }>
  /** 挂到图上的数据来源。 */
  data: string[]
  /** VTT 场景（UVTT / FVTT 场景 / FVTT 冒险里的场景）：由 store 按官方场景导入。 */
  scenes: string[]
  /** FVTT 日志（单独的日志 / 冒险里的日志）：进笔记库。 */
  journal: string[]
  /** 认得是地图资料（或普通媒体），但现在画不出 / 只能读出一部分：保留可管理的原件，不冒充成功解析。 */
  limited: string[]
  /**
   * 归属不明、默认不导入的（可选区）：同一批里已经有明确的地图资料（数据、场景、瓦片底图、带配准的图片）时，
   * 没有配准的普通图片、视频、PDF、模型等不知道属于哪张图。用户明确选了才接收。（levels / bases / limited 里仍然列出它们，好让用户选了以后放得下。）
   */
  candidates: string[]
  /** 不是地图资料（没有读取器认的说明文档、系统文件…）：不导入，写一句原因。 */
  skipped: Array<{ source: string; reason: string }>
  /** 认得格式但读不出来（损坏、缺密码…）：不导入，原因照读取结果。 */
  failed: Array<{ source: string; reason: string }>
}

/** 旧的分类（第 5a 步把调用处换成 home.ts 的 sourceCan 以后删）：只把 sourceCan 的结果排成几张清单。 */
export function placementOf(a: ImportAnalysis): Placement {
  const p: Placement = { levels: [], bases: [], data: [], scenes: [], journal: [], limited: [], candidates: [], skipped: [], failed: [] }
  const media: string[] = []
  let positioned = false
  for (const d of [...a.docs].sort((x, y) => x.entry.localeCompare(y.entry, undefined, { numeric: true, sensitivity: 'base' }))) {
    if (d.parent) continue
    const can = sourceCan(a, d)
    const name = d.name.replace(/\.[^.]+$/, '')
    if (can.none?.as === 'skipped' || can.none?.as === 'failed') { p[can.none.as].push({ source: d.id, reason: can.none.reason }); continue }
    if (can.none) p.limited.push(d.id)
    if (can.scene) p.scenes.push(d.id)
    if (can.article) p.journal.push(d.id)
    if (can.image) p.levels.push({ source: d.id, name, image: can.image })
    if (can.base) p.bases.push({ source: d.id, name, kind: can.base })
    if (can.data) p.data.push(d.id)
    if (can.media) media.push(d.id)
    else if (can.image || can.base === 'raster') positioned = true
  }
  // 同批里有明确的地图资料 = 其余没有配准的普通媒体不知道属于哪张图 → 可选（默认不导入）。只有媒体、没有别的（直接选图片当底图）= 照旧一张一张放。
  if (p.data.length || p.scenes.length || p.bases.some((b) => b.kind === 'tiles') || positioned) p.candidates = media
  return p
}
