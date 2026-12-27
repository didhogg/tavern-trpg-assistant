// 单一导入入口的后端（P8-F F3）：拖进一组文件 → 原件全部进资产库（先存，后面哪一步出错都不丢）→ 后台线程按登记表认格式 →
//   每条来源从原件建读取缓存 → 逐层写清 已保存 / 已读取 / 可显示 / 缺依赖 / 限制；然后由调用方（地图 store）按「放到哪里」落地。
//   这里不建场景、不写存档：只交回分析结果和「怎么放」的方案（纯数据），落地时 store 用已有的建图 / 加层 / 换底图动作 + 写来源记录。
//   谁都不认得的文件也照样保存成一条「没有读取器」的来源（原件随存档 / 地图包带走），不丢、不冒充读出来了。
import { packInputs, packRelations, type PackBundle, type PackSourceRef } from './foundry-import'
import type { FoundryPackage } from './foundry-package'
import type { BookImport } from '../book-cut'
import type { Bounds } from '../layers'
import { docId } from '../ids'
import { pageHint, type PageHint } from './page-read'
import { sourceDoc, type SourceDoc } from '../sources/records'
import type { OriginalFile, SourceLocation, SourceRecord } from '../sources/types'
import type { MapContentService, SourceState } from './service'
import type { LoadedSource } from './views'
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
  /** 资料库的一本书：正文切好的笔记，和图一起落地（core/map/book-cut.ts）。 */
  book?: BookImport
  /** 这一批新存进资产库的原件哈希：确认导入后没分配到地图上的、或放弃导入时，只清这些。 */
  fresh: string[]
  /** 读不到字节的文件（访问失败：被移动 / 删除、浏览器不给读）：没保存、没认格式，和「没有读取器」分开列。 */
  unreadable?: Array<{ path: string; reason: string }>
  /** 配对时整份读过的对象图层的范围（键 = 来源 + 换行 + 子层；null = 没有几何）：确认导入定地图空间时直接用，不再从缓存整份读一遍。 */
  extents?: Record<string, Bounds | null>
  /** 每份来源这次实际读出了什么（预览的去向灰字用）。 */
  facts?: Record<string, ImportFact>
  /** 拒收的普通压缩包（太大、加密、路径不安全、损坏…）：整个包没有展开、没有任何原件落库；预览的「读不了」区里写原因。 */
  refused?: Array<{ path: string; reason: string; code: string }>
  /** 展开了的普通压缩包：预览里写「压缩包 · 展开 N 份」，条目路径 = 压缩包路径 + 包内路径。 */
  archives?: Array<{ path: string; entries: number }>
  /** 界面线程读到的东西（SVG 形状、视频尺寸、WMTS 说明），按来源编号：确认导入时带着新依赖再建一次缓存要用。 */
  hints?: Record<string, PageHint>
  /** 模组包来的来源（来源编号 → 它是包里哪一部分）：确认时照它存文件。 */
  packs?: Map<string, PackSourceRef>
  /** 能挑地图的模组包：原样解析好的包和全选时的那份打包（reselectPacks 用）；inputs = 这批散文件。 */
  picker?: { packs: ReadonlyArray<{ pkg: FoundryPackage; bundle: PackBundle }>; inputs: readonly ImportInput[] }
  problems: string[]
}

/** player：这个场景是同一份里另一个场景的玩家版（作者在库里明确写的 mapParent，导入时记在场景 flags 的 libraryMap 上），值 = 主图场景编号。 */
/** playerOf：玩家版的主图不在这一份里时，主图在库里的身份（set / prop / corpus / map = library/map-identity.ts 的身份），计划按它去找本空间里已有的那张主图。
 *  library：这个场景自己是库里哪张图（同一身份；玩家版落地时记到主图上，好反查用途）。 */
export interface LibraryMapId { set: string; prop: string; corpus: string; map: string }
export interface VttContent { scenes: Array<{ id: string; name: string; levels: Array<{ id: string; name: string }>; player?: string; playerOf?: LibraryMapId; library?: LibraryMapId }>; journal: number }

/** 没有读取器的原件：照样保存，状态如实写。 */
export const NO_READER = 'none'

/** 这一批从哪里来：来源位置记到每份来源上。认关系要用，所以分析开始时就给。 */
export interface Origin { location?: SourceLocation; book?: BookImport; /** 这批里的模组包：它们的来源直接给定，不走认格式。 */ packs?: readonly PackBundle[] }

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
  const given = (origin.packs ?? []).flatMap((bundle) => bundle.parts.map((part) => ({ bundle, part })))
  if (origin.packs?.length) inputs = [...inputs, ...origin.packs.flatMap(packInputs)]
  onStep?.('保存原始文件', 0, inputs.length)
  const { files, added, unreadable } = await atStep('保存原始文件', () => svc.reader().ingest(inputs.map((x) => ({ path: x.path, file: x.file })), true), signal)
  seen.added = added
  signal?.throwIfAborted()
  // 一个都读不到：整批没法继续，写明是访问失败、哪些文件、浏览器原话
  if (!files.length && unreadable.length) throw new Error(`「保存原始文件」这一步没成功：${unreadable.length} 个文件都读不到（访问失败，不是格式不支持）。${unreadable.slice(0, 3).map((u) => `「${u.path}」${u.reason}`).join('；')}`)
  const unreadNote = unreadable.map((u) => `读不到文件「${u.path}」（访问失败，不是格式不支持）：${u.reason}`)
  onStep?.('认格式', 0, 1)
  const fromPack = new Set(given.map((x) => x.part.entry))
  const claim = await atStep('认格式', () => svc.reader().claim(files.filter((x) => !fromPack.has(x.path))), signal)
  const records: SourceRecord[] = [...claim.sources, ...claim.unread.map((p): SourceRecord => ({ id: crypto.randomUUID(), reader: NO_READER, entry: p, deps: [], open: {}, uses: [], view: {} }))]
  // 工程引用的文件：既当工程的依赖，也各自一条来源，指回工程（不单独挂到图上，图上只显示工程的图层）
  const parentOf = new Map<string, string>()
  for (const s of records) if (s.reader === 'qgis') for (const d of s.deps) for (const x of records) if (x !== s && x.entry === d) parentOf.set(x.id, s.id)
  const docs = records.map((s) => sourceDoc(origin.location ? { ...s, location: origin.location } : s, files, batch, parentOf.has(s.id) ? { parent: parentOf.get(s.id)! } : {}))
  const packs = new Map<string, PackSourceRef>()
  for (const { bundle, part } of given) {
    const id = crypto.randomUUID(), doc = sourceDoc({ id, reader: part.kind === 'extras' ? 'fvtt-pack' : 'fvtt', entry: part.entry, deps: [], open: {}, uses: [], view: {} }, files, batch, { name: part.name })
    docs.push({ ...doc, package: { id: bundle.id, version: bundle.version, title: bundle.title, ...(part.uid ? { uid: part.uid } : {}) } })
    packs.set(id, { bundle, part })
  }
  // 只有界面线程读得到的（视频尺寸、SVG 形状、WMTS 说明）：建缓存时随请求带过去
  const hints: Record<string, PageHint> = {}
  for (const d of docs) {
    signal?.throwIfAborted()
    const got = await pageHint(d, async (path) => { const f = inputs.find((x) => x.path === path)?.file; return f ? (f instanceof Blob ? f : new Blob([f])) : null })
    if (got) hints[d.id] = got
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
      return parent ? scenes.find((o) => { const m = libOf(o.value); return m?.imageType !== 'mapPlayer' && m?.map === parent && m?.set === lib!.set && m?.prop === lib!.prop && m?.corpus === lib!.corpus })?.id : undefined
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
  const out: ImportAnalysis = { batch, files, docs, states, loaded, vtt, facts, hints, fresh: added, ...(origin.book ? { book: origin.book } : {}), ...(unreadable.length ? { unreadable } : {}), problems: [...unreadNote, ...claim.problems, ...(origin.packs ?? []).flatMap((b) => b.problems)], ...(packs.size ? { packs } : {}) }
  onStep?.('对位置', 0, 1)
  const eyes = typeof document === 'undefined' ? undefined : browserEyes(out, inputs, svc.reader(), signal)
  out.relations = await atStep('对位置', () => relationsOf(out, async (source, item) => ((await svc.withItem(loaded[source]!, item)).objects.get(item) ?? []).map((o) => o.value), eyes), signal)
  for (const bundle of origin.packs ?? []) packRelations(out.relations, bundle, (entry) => docs.find((x) => x.entry === entry)!.id)
  return out
}

/**
 * 换勾选（单元 3C §4）：full = 全选那一份分析。chosen 只给改过勾选的包（键 = full 里那份打包；null = 这个包一张不挑）。
 * 场景来源原样留着；日志、其余资料两条编号不变、内容重算。新存的原件记进同一份 fresh。没改过的包 = 原样。
 */
export async function reselectPacks(svc: MapContentService, full: ImportAnalysis, chosen: ReadonlyMap<PackBundle, PackBundle | null>, signal?: AbortSignal): Promise<ImportAnalysis> {
  if (!chosen.size || !full.packs) return full
  const packs = new Map<string, PackSourceRef>(), docs: SourceDoc[] = [], redo: Array<{ at: number; json: string }> = []
  for (const d of full.docs) {
    const ref = full.packs.get(d.id)
    if (!ref || !chosen.has(ref.bundle)) { docs.push(d); if (ref) packs.set(d.id, ref); continue }
    const bundle = chosen.get(ref.bundle), part = bundle?.parts.find((p) => p.entry === ref.part.entry)
    if (!bundle || !part) continue
    packs.set(d.id, { bundle, part })
    if (part.json !== ref.part.json) redo.push({ at: docs.length, json: part.json })
    docs.push(d)
  }
  const kept = new Set(docs.map((d) => d.id)), only = <T>(o: Record<string, T> | undefined): Record<string, T> => Object.fromEntries(Object.entries(o ?? {}).filter(([id]) => kept.has(id)))
  const files = [...full.files], states = new Map(full.states.map((s) => [s.id, s])), loaded = only(full.loaded), vtt = only(full.vtt), facts = only(full.facts)
  for (const r of redo) {
    signal?.throwIfAborted()
    const got = await svc.reader().ingest([{ path: docs[r.at]!.entry, file: new Blob([r.json], { type: 'application/json' }) }], true)
    full.fresh.push(...got.added)
    const doc = docs[r.at] = { ...docs[r.at]!, files: got.files }, state = await svc.state(doc, docs, { build: true, ...(signal ? { signal } : {}) })
    if (!state.read.ok) throw new Error(`「${doc.name}」没读成：${state.read.reason}`)
    files.push(...got.files); states.set(doc.id, state); loaded[doc.id] = await svc.open(doc, docs); facts[doc.id] = await factOf(svc, state, loaded[doc.id])
    if (vtt[doc.id]) vtt[doc.id] = { scenes: [], journal: loaded[doc.id]!.items.find((i) => i.key === 'journal')?.count ?? 0 }
  }
  const out: ImportAnalysis = { ...full, files, docs, states: docs.map((d) => states.get(d.id)!), loaded, vtt, facts, packs }
  const eyes = typeof document === 'undefined' ? undefined : browserEyes(out, full.picker?.inputs ?? [], svc.reader(), signal)
  out.relations = await relationsOf(out, async (source, item) => ((await svc.withItem(loaded[source]!, item)).objects.get(item) ?? []).map((o) => o.value), eyes)
  for (const bundle of new Set([...packs.values()].map((x) => x.bundle))) packRelations(out.relations, bundle, (entry) => docs.find((x) => x.entry === entry)!.id)
  return out
}
