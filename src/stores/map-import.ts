// 单一导入入口（P8-F F3，store 一侧）：分析（原件入库 → 认格式 → 读取 → 逐层状态）→ 放置计划（自动解析 / 用户调整 / 预览 / 校验，content/plan.ts）
//   → 按计划落地（建地图集 / 图 / 层级、换底图、导入官方场景、导入日志，最后写来源记录）。落地全用地图 store 已有的动作；不另起存档结构。
//   分配了才存（驾驶员 12-15）：计划里没分配到任何地图 / 层级 / 笔记库的来源不写存档，这一批新存的原件字节清掉。
//   放到哪里沿用原来的归属规则：开着战役 = 只进当前战役；没开战役 = 地图库空间（进全局库要用户明确选，由外层入口决定 space）。
import type { BookImport } from '../core/map/book-cut'
import { planTables, tableFiles } from '../core/map/content/plan-tables'
import { shallowRef, type ComputedRef, type ShallowRef } from 'vue'
import { DEFAULT_ATLAS_ID, DEFAULT_ATLAS_NAME, MAP_FLAG, mapBlockOf, backgroundOf, levelsOf, pluginFlags, type MapView, type SceneData } from '../core/map/data'
import { analyzeLocation, type LocationAccess } from '../core/map/content/locations'
import { browserNet, fetchBytes } from '../core/map/content/net'
import { sniffImageMime } from '../core/files/images'
import type { SourceLocation } from '../core/map/sources/types'
import { analyzeImport, reselectPacks, type ImportAnalysis, type ImportInput, type LibraryMapId } from '../core/map/content/import'
import { homeOf, imagesOf, sourceCan } from '../core/map/content/home'
import { handTo, joinExisting, type ExistingHost } from '../core/map/content/join-existing'
import type { HostHint } from '../core/map/content/relate-tables'
import { buildPlan } from '../core/map/content/build-tree'
import { prepareInputs } from '../core/map/content/archive'
import { analyzeFoundry, selectDocuments, type FoundryPackage } from '../core/map/content/foundry-package'
import { extrasCovered, newEntries, packBundle, packJournal, sourcePaths, storedNotes, type PackBundle } from '../core/map/content/foundry-import'
import { marked, relinkPack } from '../core/map/content/foundry-relink'
import { packPath } from '../core/map/content/foundry-inputs'
import { levelReader, LEVEL_WORKER } from '../core/map/sources/foundry-db/client'
import type { LevelReader } from '../core/map/sources/readers/foundry-db'
import { fvttDrafts, fvttJournal, fvttJournalFolders, uvttDraft } from '../core/map/content/vtt'
import type { MapContentService } from '../core/map/content/service'
import { boundsOf } from '../core/map/layers'
import { readSources, putSources, releaseBaseUse, secretLinksIn, shownUrl, swapLinks, withLinks, type SourceDoc } from '../core/map/sources/records'
import { chosenLinks } from '../core/map/content/table-links'
import { crsOf } from '../core/map/content/views'
import { collectAssetHashes, collectOriginalHashes } from '../core/files/assets'
import type { ImageImport } from '../core/map/image-file'
import { readGeoref, type Georef } from '../core/map/georef'
import { nothingToWrite, planVtt, withoutSkipped, type VttBatch, type VttFacts } from '../core/map/content/vtt-plan'
import { overwriteAll } from '../core/map/content/vtt-overwrite'
import { entryHash, incomingOf, originalsNeeded, readOriginal, type Incoming, type OriginalIndex, type Originals } from '../core/map/content/ownership'
import { movedScenes, rekeyRefs, rekeySceneIds, type KeyPair } from '../core/map/feature-keys'
import type { SceneDraft } from '../core/map/uvtt-scene'
import type { OriginalFile } from '../core/map/sources/types'
import type { Feature } from 'geojson'
import { sourceUses, withResources } from '../core/map/content/plan-uses'
import { tileLevelFrame, tileRangesOf } from '../core/map/content/tile-place'
import { spaceOfFrame, spaceOfRange, mercatorFits, unionRange, OPEN_SPACE, SPACE_SOURCE, type LngLatRange, type MapSpace } from '../core/map/content/map-space'
import { baseItemOf, baseSource, basesIn } from '../core/map/content/bases'
import { crsConverter } from '../core/map/crs'
import { matchRecords, scaleRows } from '../core/map/sources/match-records'
import { svgFigures } from '../core/map/sources/figures'
import { pageHint, type SvgHintPlace } from '../core/map/content/page-read'
import type { LoadedSource } from '../core/map/content/views'
import { READERS, readerSpec } from '../core/map/sources/registry'
import { videoMimeType, videoSize } from '../core/map/media-read'
import { unionDataBoxes, type DataBox } from '../core/map/content/data-canvas'
import { planView, validatePlan, type AutoTarget, type ImportPlan, type PlanLevel, type PlanMap, type Ref } from '../core/map/content/plan'
export type { AutoTarget, ImportPlan, PlanView } from '../core/map/content/plan'

interface Deps {
  /** 读新版 Foundry 合集的办法；不给 = 起插件带的后台线程。 */
  level?: LevelReader
  svc: () => MapContentService | undefined
  bytes: (f: OriginalFile) => Promise<Uint8Array>
  byId: ComputedRef<Map<string, SceneData>>
  /** 当前空间的地图段视图（地图集、图、层级）。 */
  view: ComputedRef<MapView>
  createAtlas: (name: string) => Promise<string>
  /** 建一个中间文件夹（parent = 地图集或上级文件夹的编号）。 */
  createFolder: (name: string, parent: string, order?: number) => Promise<string>
  create: (input: { name: string; parent: string | null; atlas?: string | null; folder?: string | null; image?: ImageImport | null; size?: { width: number; height: number }; quiet?: boolean }) => Promise<string>
  addLevel: (id: string, image?: ImageImport | null) => Promise<string>
  setLevelImage: (id: string, levelId: string, image: ImageImport) => Promise<void>
  setLevelGeoref: (id: string, levelId: string, g: Georef | null) => Promise<void>
  renameLevel: (id: string, levelId: string, name: string) => Promise<void>
  importScenes: (drafts: readonly SceneDraft[], target: { atlas: string | null; folder?: string | null; parent: string | null; name: string; quiet?: boolean }) => Promise<string[]>
  /** 给导进来的资料表各放一篇笔记（folder = 和地图同名的文件夹；null = 最外层）。 */
  /** 资料库那本书的正文切成笔记放进来、挂到图钉上（newScenes = 这次新放进来的图）。 */
  putBook: (book: BookImport, opts: { newScenes: ReadonlySet<string>; source: string; signal?: AbortSignal }) => Promise<{ notes: number; problems: string[] }>
  tableNotes: (list: ReadonlyArray<{ name: string; scene: string | null; source: string; item: string }>) => Promise<void>
  /** 日志进笔记库；from = 日志来自哪条来源（笔记上记下）。交回「原编号 → 落地编号」。 */
  importJournal: (text: string, from?: string, to?: { into?: readonly string[]; folders?: readonly Record<string, unknown>[]; keepLinks?: boolean }) => Promise<{ count: number; ids: Record<string, string> }>
  write: (fn: (map: unknown) => Record<string, unknown>) => void
  ensureSources: (sceneId: string) => Promise<void>
  /** 接下来要等外面：交回的函数在等完后调，这期间别处的改动就记下来（多调的不算）。 */
  gap: () => () => void
  /** 等外面的一件事：做成、出错都收尾。 */
  pause: <T>(run: () => Promise<T>) => Promise<T>
  /** 退回到这份底子时，把导入期间别处的改动留住。 */
  keeping: (base: unknown) => unknown
  /** 动过勾选的图加了新来源：里面默认不勾的，读完补记进这张图的勾选（stores/map.ts）。 */
  judgeLater: (sceneId: string, sourceIds: readonly string[]) => void
  open: (id: string) => void
  /** 这张图现在看哪一层（本机记，不进存档）。 */
  lookAt: (id: string, levelId: string) => void
  /** 存档里地图段现在的样子（出错时整个退回去）。 */
  snapshot: () => unknown
  restore: (map: unknown) => void
  /** 从资产库删掉这些原件字节（只交这一批新存、且确认没人引用的）。 */
  discard: (hashes: readonly string[]) => Promise<void>
  /** 这批原件已经写进存档：划掉待清单记号。 */
  settle: (hashes: readonly string[]) => Promise<void>
  /** 设 / 清某层的玩家版（沿用现有玩家版字段）。 */
  setPlayerImage: (id: string, levelId: string, src: string | null, from?: LibraryMapId) => Promise<void>
  addLevelVersion: (id: string, levelId: string, image: { src: string; name: string }, name?: string) => Promise<string>
  setLevelVersionImage: (id: string, levelId: string, versionId: string, image: ImageImport) => Promise<void>
  /** 这张图上已经有的附属资料（读好的内容）。 */
  recordsOn: (scene: string) => LoadedSource[]
  setLevelVersionPlayer: (id: string, levelId: string, versionId: string, src: string | null) => Promise<void>
  /** 资料库引用怎么取已安装资料里的文件（没有 = 这个环境接不了资料库）。 */
  library?: LocationAccess['library']
  /** 图片字节存进图片表（交回 trpg-asset/… 地址；类型没登记 = null）。 */
  storeBytes: (bytes: Uint8Array, mime: string) => Promise<string | null>
  /** 取一个网址的字节（默认浏览器联网 content/net.ts；测试可换）。 */
  fetchLink?: (url: string) => Promise<Blob>
}

/** 只有数据、没有底图图片时空白画布的宽（像素）；高按数据范围的比例。 */
const CANVAS = 4096

/** 落地结果：临时编号 → 真编号（前端用它把预览里的节点对到建出来的图 / 层级）。 */
export interface PlaceResult { first: string | null; maps: Record<string, string>; levels: Record<string, string>; atlases: Record<string, string>; sources: string[]; dropped: string[]; /** 落地时发现的问题（例：图钉指的日志分不清是哪一份）：照实写，不阻止落地。 */ problems: string[]; /** 一起放进来的书：新笔记几篇。 */ notes?: number; /** 地图已写好、清理多余原件失败 = failed（不要重试导入）。 */ cleanup?: 'failed' }

const isKey = (r: Ref): r is { key: string } => 'key' in r

export interface PlaceFileTarget { scene: string; level: string | null; as: 'base' | 'add' | 'player' | 'version'; version?: string }

export function useMapImport(d: Deps) {
  const progress: ShallowRef<{ step: string; done: number; total: number } | null> = shallowRef(null)

  // ── 每批自带编号和取消信号（规划 §4.8）──
  //   几批可以同时在读：关掉一批，马上能选下一批。旧批晚到的进度、结果、错误都不算数；
  //   清原件等到没有批次在读时才做，而且避开还开着的批次正在用的（两批选了同一份文件时，新批拿到的是旧批刚存的那一份）。
  let seq = 0
  const running = new Map<number, AbortController>()
  /** 分析完、还没落地也没放弃的批次用着的原件。 */
  const open = new Map<string, Set<string>>()
  /** 等着清的原件。 */
  const orphans = new Set<string>()
  let sweeping: Promise<unknown> = Promise.resolve()
  /** 这些原件没用上：交回真正清掉的（别处引用着的、别的批次用着的不清）。 */
  async function release(hashes: readonly string[]): Promise<string[]> {
    hashes.forEach((h) => orphans.add(h))
    if (running.size) return [] // 还有批次在读：等它读完一起清
    const snap = d.snapshot()
    const used = collectOriginalHashes(snap, collectAssetHashes(snap))
    for (const h of [...orphans]) if (used.has(h)) orphans.delete(h)
    const drop = [...orphans].filter((h) => ![...open.values()].some((s) => s.has(h)))
    if (!drop.length) return []
    drop.forEach((h) => orphans.delete(h))
    const work = d.discard(drop)
    sweeping = work.catch(() => undefined)
    try { await work } catch (e) { drop.forEach((h) => orphans.add(h)); throw e }
    return drop
  }
  /** 跑一批分析。 */
  async function batch(signal: AbortSignal | undefined, run: (svc: MapContentService, on: (step: string, done: number, total: number) => void, signal: AbortSignal, onFail: (added: string[]) => Promise<void>) => Promise<ImportAnalysis>): Promise<ImportAnalysis> {
    const svc = d.svc()
    if (!svc) throw new Error('这个环境没有地图读取后台线程')
    const id = ++seq
    const ctl = new AbortController()
    running.set(id, ctl)
    const unlink = linkAbort(ctl, signal)
    const unused: string[] = []
    try {
      await sweeping // 正在清的先清完，免得刚存进去又被清掉
      const a = await run(svc, (step, done, total) => { if (id === seq && !ctl.signal.aborted) progress.value = { step, done, total } }, ctl.signal, async (added) => { unused.push(...added) })
      if (ctl.signal.aborted) { unused.push(...a.fresh); ctl.signal.throwIfAborted() }
      open.set(a.batch, new Set(a.files.map((f) => f.hash)))
      return a
    } finally {
      unlink(); running.delete(id)
      if (id === seq) progress.value = null
      if (unused.length || orphans.size) await release(unused).catch((e: unknown) => console.warn('[trpg-assistant] 清理没用上的原始文件没成功', e))
    }
  }
  /** 外面给的取消信号 → 这次分析自己的取消（已经取消过的信号一进来就取消）。 */
  function linkAbort(ctl: AbortController, outer?: AbortSignal): () => void {
    if (!outer) return () => undefined
    if (outer.aborted) { ctl.abort(); return () => undefined }
    const on = (): void => ctl.abort()
    outer.addEventListener('abort', on, { once: true })
    return () => outer.removeEventListener('abort', on)
  }
  /** signal：2A 添加工作台的「取消」，分析中点取消 = 中断读取（原件已存的清理走 discardAnalysis，由调用方在拿到结果前不需要）。 */
  async function analyzeFiles(inputs: readonly ImportInput[], signal?: AbortSignal): Promise<ImportAnalysis> {
    return batch(signal, (svc, on, sig, onFail) => analyzeImport(svc, inputs, on, sig, onFail))
  }

  /**
   * 一批输入的统一入口（文件、文件夹、压缩包、地图包混选）：普通压缩包展开成带包内路径的输入（拒收的单列原因，零写入），
   * 地图包（.trpgsave / 内含 trpg-manifest 的压缩包）不展开、原样交回给地图包的读法，其余走同一个 analyzeFiles。
   * analysis = null：这批里没有任何要识别的散文件（只有地图包，或压缩包全被拒收）。
   */
  async function analyzeBatch(inputs: readonly ImportInput[], signal?: AbortSignal): Promise<{ analysis: ImportAnalysis | null; packages: ImportInput[]; refused: NonNullable<ImportAnalysis['refused']> }> {
    const prepared = await prepareInputs(inputs, { ...(signal ? { signal } : {}), onStep: (path, done, total) => { if (!signal?.aborted) progress.value = { step: `展开 ${path.split('/').pop()}`, done, total } } })
    signal?.throwIfAborted()
    progress.value = null
    if (!prepared.inputs.length) return { analysis: null, packages: prepared.packages, refused: prepared.refused }
    const a = await batch(signal, async (svc, on, sig, onFail) => {
      on('认模组包', 0, 1)
      const found = await analyzeFoundry(prepared.inputs, { level: d.level ?? levelReader(svc.fileUrl(LEVEL_WORKER)), ...(sig ? { signal: sig } : {}) })
      const packs = found.packages.map((pkg) => ({ pkg, bundle: packBundle(pkg) }))
      const got = await analyzeImport(svc, found.loose, on, sig, onFail, { packs: packs.map((x) => x.bundle) })
      if (packs.length) got.picker = { packs, inputs: found.loose }
      // 没认成模组的原因（只有清单、世界存档…）照实写
      return { ...got, problems: [...found.issues.map((i) => i.reason), ...got.problems] }
    })
    return { analysis: { ...a, ...(prepared.refused.length ? { refused: prepared.refused } : {}), ...(prepared.archives.length ? { archives: prepared.archives } : {}) }, packages: prepared.packages, refused: prepared.refused }
  }

  /**
   * 换勾选（单元 3C §4）：full = 全选那一份分析，picks = 改过勾选的包。交回新的一份：批次和场景来源编号不变。
   * 预览看的、确认写的都是交回的这一份；换下来的原件记在同一批名下，取消或落地时照旧清掉。
   */
  async function choosePacks(full: ImportAnalysis, picks: ReadonlyMap<FoundryPackage, { off: ReadonlySet<string>; extras: boolean }>, signal?: AbortSignal): Promise<ImportAnalysis> {
    const svc = d.svc()
    if (!svc) throw new Error('这个环境没有地图读取后台线程')
    const chosen = new Map<PackBundle, PackBundle | null>()
    for (const { pkg, bundle } of full.picker?.packs ?? []) {
      const pick = picks.get(pkg)
      if (!pick?.off.size) continue
      const maps = pkg.maps.filter((m) => !pick.off.has(m.record)).map((m) => m.record)
      const selection = maps.length ? selectDocuments(pkg, { maps, extras: pick.extras }) : null
      chosen.set(bundle, selection ? packBundle(pkg, selection) : null)
    }
    await sweeping
    const out = await reselectPacks(svc, full, chosen, signal)
    const mine = open.get(out.batch)
    for (const f of out.files) mine?.add(f.hash)
    return out
  }
  /** 这个模组里已经在笔记库的日志：记录号 → 存着的原文。分几次挑图时同一篇不重复放。 */
  async function notesAlready(id: string): Promise<Map<string, string>> {
    const block = blockNow(), journal = (Array.isArray(block.journal) ? block.journal : []) as Array<{ flags?: Record<string, { pack?: { id?: string; record?: string } }> }>
    const live = new Set(journal.flatMap((j) => { const p = j.flags?.[MAP_FLAG]?.pack; return p?.id === id && p.record ? [p.record] : [] }))
    const have = new Map<string, string>()
    if (!live.size) return have
    for (const s of readSources(d.snapshot()).sources) {
      const file = s.package?.id === id && s.uses.some((u) => u.as === 'notes') ? s.files.find((f) => f.path === s.entry) : undefined
      if (file) for (const [uid, value] of storedNotes(JSON.parse(new TextDecoder().decode(await d.bytes(file))))) if (live.has(uid)) have.set(uid, JSON.stringify(value))
    }
    return have
  }

  /**
   * 从一个位置分析（P8-1 架构 §3 第 8 条）：在线文件、资料库引用拿到字节后和本机文件走同一个分析；在线服务按协议找读取器。
   * access = 怎么联网 / 怎么取资料库：默认用浏览器联网（content/net.ts）和这里登记的资料库取法（Deps.library）；测试可以整份换掉。
   * 拿不到数据抛 AccessError，和「没有读取器」分开。
   */
  async function analyzeFrom(loc: SourceLocation, access?: LocationAccess, signal?: AbortSignal): Promise<ImportAnalysis> {
    const via: LocationAccess = access ?? { ...browserNet(), ...(d.library ? { library: d.library } : {}) }
    return batch(signal, (svc, on, sig, onFail) => analyzeLocation(svc, loc, via, on, sig, onFail))
  }

  /** 资料库位置交出来的文件（不分析、不落地）：补取墙和灯用。 */
  async function libraryInputs(pack: string, ref: string, signal?: AbortSignal): Promise<ImportInput[]> {
    if (!d.library) throw new Error('这里还接不了资料库')
    const got = await d.library(pack, ref, signal)
    return Array.isArray(got) ? got : got.inputs
  }
  /** 放弃这次导入：这批新存的原件字节清掉（原来就有的、已经被别处用上的不动）。 */
  async function discardAnalysis(a: ImportAnalysis): Promise<number> {
    open.delete(a.batch)
    return (await release(a.fresh)).length
  }

  /** 带密钥的地址 → 本机原件地址（stored 收这次新存的图片哈希，失败时清）。 */
  async function secureLinks(values: unknown[], stored: string[]): Promise<Map<string, string>> {
    const swap = new Map<string, string>()
    const links = [...new Set(values.flatMap((v) => secretLinksIn(v)))]
    for (const [i, url] of links.entries()) {
      progress.value = { step: '取带密钥的图片', done: i, total: links.length }
      const why = `内嵌地址「${shownUrl(url)}」带了临时授权或密钥，不能写进存档、书架或地图包`
      let blob: Blob
      try { blob = await (d.fetchLink ?? ((u: string) => fetchBytes(u)))(url.replace(/&amp;/g, '&')) } catch (error) {
        throw new Error(`${why}；导入时去取它、存成本机原始文件没成功（${error instanceof Error ? error.message : String(error)}）。这次没有落地：去掉令牌、换成可公开的地址，或联网后再导`, { cause: error })
      }
      const bytes = new Uint8Array(await blob.arrayBuffer())
      const mime = sniffImageMime(bytes.subarray(0, 32))
      const src = mime ? await d.storeBytes(bytes, mime) : null
      if (!src) throw new Error(`${why}；取到的不是能存的图片，这次没有落地`)
      stored.push(...collectAssetHashes(src))
      swap.set(url, src)
    }
    return swap
  }

  const auto = (a: ImportAnalysis, target: AutoTarget): ImportPlan => buildPlan(a.relations ?? { nodes: [], relations: [] }, target, d.view.value)
  const preview = (a: ImportAnalysis, plan: ImportPlan) => planView(a, plan, d.view.value)
  const check = (a: ImportAnalysis, plan: ImportPlan): string[] => validatePlan(a, plan, d.view.value)

  /** 现在的地图块（只读）；新战役还没有 = 空的。 */
  const blockNow = (): Record<string, unknown> => (d.snapshot() ?? {}) as Record<string, unknown>
  /** 各份场景原件的清单（content/ownership.ts 按它判断归属）。读到过的留着：原件按内容存，不会变；读不到的下次再试。 */
  const originals = shallowRef<Originals>(new Map())
  async function loadOriginals(scenes: readonly string[]): Promise<Originals> {
    const want = originalsNeeded(blockNow().sources, scenes).filter((x) => originals.value.get(x.key)?.state !== 'known')
    if (!want.length) return originals.value
    const got = await Promise.all(want.map(async ({ key, doc, part }): Promise<[string, OriginalIndex]> => {
      const f = doc.files.find((x) => x.path === doc.entry)
      if (!f) return [key, { state: 'unreadable', why: '当初导入的场景原件读不到' }]
      try { return [key, readOriginal(new TextDecoder().decode(await d.bytes(f)), part)] } catch (e) {
        console.warn('[trpg-assistant] 读上一次的场景原件没成功', e)
        return [key, { state: 'unreadable', why: '当初导入的场景原件读不到' }]
      }
    }))
    originals.value = new Map([...originals.value, ...got])
    return originals.value
  }

  /** 几份 UVTT 合成的场景草稿：楼层编号是合成时新生成的，预览和写入必须用同一份。 */
  const uvttDrafts = new WeakMap<ImportAnalysis, Map<string, Promise<SceneDraft>>>()
  function uvttOf(a: ImportAnalysis, floors: readonly string[]): Promise<SceneDraft> {
    const kept = uvttDrafts.get(a) ?? new Map<string, Promise<SceneDraft>>(), key = floors.join('|')
    uvttDrafts.set(a, kept)
    let made = kept.get(key)
    if (!made) {
      made = uvttDraft(floors.map((id) => a.docs.find((x) => x.id === id)!), d.bytes)
      kept.set(key, made)
      made.catch(() => kept.delete(key)) // 没合成就不留，下次重来；原因由等它的那边报
    }
    return made
  }
  /** 合成出来的第几层另叫什么名字（预览和落地同一处算）：几份并成一层、或有几层时照楼层命名，用户在预览里改过的才换；只有一层一份时沿用文件名。 */
  function uvttNames(a: ImportAnalysis, draft: SceneDraft, floors: readonly PlanLevel[]): Map<number, string> {
    const at = (n: number): number => draft.fileLevels?.[n] ?? n, count = (draft.data.levels as unknown[]).length, out = new Map<number, string>()
    for (const i of new Set(floors.map((_, n) => at(n)))) {
      const members = floors.filter((_, n) => at(n) === i)
      const named = members.length > 1 || count > 1 ? members.find((x) => x.name.trim() && x.name.trim() !== a.docs.find((o) => o.id === x.uvtt)!.name.replace(/\.[^.]+$/, '')) : members[0]
      if (named?.name.trim()) out.set(i, named.name.trim())
    }
    return out
  }
  /** 这张待建的图里会有什么：场景文件从这次分析读出来的场景取；UVTT 从草稿取楼层。 */
  async function incomingFor(a: ImportAnalysis, p: ImportPlan, m: PlanMap): Promise<Incoming> {
    const mine = p.levels.filter((l) => isKey(l.map) && l.map.key === m.key), floors = mine.filter((l) => l.uvtt)
    const more = mine.filter((l) => !l.uvtt && !l.native).length
    if (m.fvtt) {
      const svc = d.svc(), loaded = svc ? await svc.withItem(a.loaded[m.fvtt.source]!, 'scenes') : null
      const scene = loaded?.objects.get('scenes')?.find((o) => o.id === m.fvtt!.scene)?.value
      if (!scene) throw new Error(`场景「${m.name}」没读出来`)
      return incomingOf(scene as Record<string, unknown>, 'fvtt', more)
    }
    const draft = await uvttOf(a, floors.map((l) => l.uvtt!)), names = uvttNames(a, draft, floors), got = incomingOf(draft.data, 'uvtt', more)
    const at = (n: number): number => draft.fileLevels?.[n] ?? n, hash = (l: PlanLevel): string => { const x = a.docs.find((o) => o.id === l.uvtt)!; return entryHash(x) ?? x.id }
    return { ...got, levels: got.levels.map((l, i) => ({ ...l, name: names.get(i) ?? l.name, files: floors.filter((_, n) => at(n) === i).map(hash) })) }
  }
  const sceneIds = (): Set<string> => new Set(d.view.value.scenes.map((s) => s._id))
  /** 还没读好时先认出哪几行导过（只看文件哈希和场景编号）。 */
  const vttGuess = (a: ImportAnalysis, p: ImportPlan): VttBatch => planVtt(a, p, blockNow(), sceneIds(), null)
  /** 整批要用的事实：导过的那几行新文件里有什么、战役里有关几张图当初的原件、新图的图钉挂着谁。 */
  async function vttFacts(a: ImportAnalysis, p: ImportPlan, among: ReadonlySet<string>): Promise<VttFacts> {
    const first = planVtt(a, p, blockNow(), among, null).rows, again = first.filter((r) => r.repeat), incoming = new Map<string, Incoming>()
    for (const r of again) incoming.set(r.map, await incomingFor(a, p, p.maps.find((m) => m.key === r.map)!))
    const all = await loadOriginals([...new Set(again.flatMap((r) => r.near))]), pins = new Map<string, Array<{ note: string; page: string | null }>>()
    // 同一批带着日志的，图钉落地时改指新放进来的那份，不算
    const own = new Set(p.puts.flatMap((x) => (x.as === 'notes' ? a.loaded[x.source]?.items.some((i) => i.key === 'journal') ? [x.source] : [] : [])))
    for (const m of p.maps) if (m.fvtt && !own.has(m.fvtt.source)) {
      const svc = d.svc(), scene = svc && again.length ? (await svc.withItem(a.loaded[m.fvtt.source]!, 'scenes')).objects.get('scenes')?.find((o) => o.id === m.fvtt!.scene)?.value as { notes?: unknown } | undefined : undefined
      pins.set(m.key, (Array.isArray(scene?.notes) ? scene.notes as Array<{ entryId?: unknown; pageId?: unknown }> : []).flatMap((n) => (typeof n.entryId === 'string' ? [{ note: n.entryId, page: typeof n.pageId === 'string' ? n.pageId : null }] : [])))
    }
    return { originals: all, incoming, pins }
  }
  /** 整批算一遍：每行认到哪张图、能不能覆盖、合起来断开什么、这份预览的印记。预览、确认都用它。事实齐了以后取同一份战役快照一次算完。 */
  async function vttBatch(a: ImportAnalysis, p: ImportPlan, among: ReadonlySet<string> = sceneIds()): Promise<VttBatch> {
    const facts = await vttFacts(a, p, among)
    return planVtt(a, p, blockNow(), among, facts)
  }
  /** 用户选的覆盖和预览对不对得上。对不上就抛，一个字不写。 */
  function approve(p: ImportPlan, now: VttBatch): VttBatch {
    const want = Object.entries(p.vtt ?? {}).flatMap(([k, v]) => (v === 'overwrite' && p.maps.some((m) => m.key === k) ? [k] : []))
    if (!want.length) return now
    if (p.vttSeen === undefined) throw new Error('覆盖原图要先核对过才能写，这次什么都没写。请再看一次预览')
    if (p.vttSeen !== now.seen || want.some((k) => now.rows.find((r) => r.map === k)?.action !== 'overwrite')) throw new Error('预览之后要改动的内容又变了，这次什么都没写。请再看一次预览')
    const bad = now.rows.find((r) => r.action === 'overwrite' && (r.clash || r.why || !r.plan))
    if (bad) throw new Error(bad.clash ?? bad.why ?? '这张图不能覆盖')
    return now
  }
  /** 正在写的批次。 */
  const placing = new Set<string>()
  /**
   * 取得这一批的写入资格（同步，在任何等待和写入以前）：已经导完、取消了的，或正在写的，直接拒绝。交回放开用的函数，谁拿到谁在最后放开。
   * untouched = 这一次什么都没写过：外层不用退回，更不能把正在写的那一份退掉。
   */
  function claim(a: ImportAnalysis): () => void {
    const no = (why: string): Error => Object.assign(new Error(why), { untouched: true })
    if (!open.has(a.batch)) throw no('这一批已经导入过或取消了，请重新选择文件')
    if (placing.has(a.batch)) throw no('这一批正在导入，不用再点一次')
    placing.add(a.batch)
    return () => { placing.delete(a.batch) }
  }
  /** 场景来源引用的写法 → 它在原件表里的路径。 */
  const packRefs = (a: ImportAnalysis, source: string): Record<string, string> => {
    const pack = a.packs?.get(source)
    return pack ? Object.fromEntries(Object.entries(pack.part.refs).map(([raw, path]) => [raw, packPath(pack.bundle.id, path)])) : {}
  }
  /**
   * 这次带的日志、其余资料里没有新东西的那几条：同一个包里每一条都已经存着、内容一样，文件也都在。
   * 这些来源不写（整包导过以后再挑一张重导、默认跳过时，存档一个字不变）。
   */
  async function nothingNew(a: ImportAnalysis): Promise<ReadonlySet<string>> {
    const out = new Set<string>()
    for (const [id, { bundle, part }] of a.packs ?? []) {
      if (part.kind === 'scene') continue
      const as = part.kind === 'notes' ? 'notes' : 'pack'
      const stored = readSources(d.snapshot()).sources.filter((s) => s.package?.id === bundle.id && s.uses.some((u) => u.as === as))
      const paths = new Set(stored.flatMap((s) => s.files.map((f) => f.path)))
      if (!stored.length || !sourcePaths(bundle, part).every((p) => paths.has(p))) continue
      if (as === 'notes') {
        const raw = JSON.parse(part.json) as Parameters<typeof storedNotes>[0], have = await notesAlready(bundle.id)
        if ([...storedNotes(raw)].every(([uid, value]) => have.get(uid) === JSON.stringify(value))) out.add(id)
      } else {
        const texts = await Promise.all(stored.map(async (s) => { const file = s.files.find((f) => f.path === s.entry); return file ? JSON.parse(new TextDecoder().decode(await d.bytes(file))) as Parameters<typeof extrasCovered>[0] : null }))
        if (extrasCovered(JSON.parse(part.json) as Parameters<typeof extrasCovered>[0], texts.filter((x) => !!x))) out.add(id)
      }
    }
    return out
  }
  /** 日志已经都在笔记库里：这次不放。没有要改的交回原计划。 */
  function withoutRepeatedNotes(plan: ImportPlan, old: ReadonlySet<string>): ImportPlan {
    const puts = plan.puts.filter((p) => !(p.as === 'notes' && old.has(p.source)))
    return puts.length === plan.puts.length ? plan : { ...plan, puts }
  }
  /** 这次要一起写的「其余资料」：同包有东西落地（或包里只有它），而且有新东西。 */
  function packExtras(a: ImportAnalysis, used: ReadonlySet<string>, old: ReadonlySet<string>): string[] {
    return [...(a.packs ?? [])].flatMap(([id, x]) => {
      if (x.part.kind !== 'extras' || old.has(id)) return []
      const mates = [...a.packs!].filter(([other, y]) => y.bundle === x.bundle && other !== id)
      return mates.length && !mates.some(([other]) => used.has(other)) ? [] : [id]
    })
  }
  /**
   * 模组包确认时才存文件：一次解一份、存一份。存好的写进各来源的原件表和依赖，读取缓存按新依赖重建。
   * 存进去的记在这一批名下，没用上的和取消时照旧清掉。
   */
  async function storePackFiles(a: ImportAnalysis, plan: ImportPlan, old: ReadonlySet<string>, svc: MapContentService, signal?: AbortSignal): Promise<void> {
    if (!a.packs) return
    const used = new Set([...plan.maps.flatMap((m) => (m.fvtt ? [m.fvtt.source] : [])), ...plan.puts.map((p) => p.source)])
    const want = [...[...used].filter((id) => a.packs!.has(id)), ...packExtras(a, used, old)]
    const todo = new Map(want.flatMap((id) => { const { bundle, part } = a.packs!.get(id)!; return sourcePaths(bundle, part).map((path, i) => [path, bundle.files.get(part.files[i]!)!] as const) }))
    const stored = new Map<string, OriginalFile>()
    let done = 0
    for (const [path, file] of todo) {
      signal?.throwIfAborted()
      progress.value = { step: '存文件', done: done++, total: todo.size }
      const got = await svc.reader().ingest([{ path, file: await file.blob() }], true)
      a.fresh.push(...got.added)
      if (!got.files[0]) throw new Error(`「${path}」读不出来：${got.unreadable[0]?.reason ?? ''}`)
      stored.set(path, got.files[0])
    }
    for (const id of want) {
      const at = a.docs.findIndex((x) => x.id === id), doc = a.docs[at]!, { bundle, part } = a.packs.get(id)!
      const paths = sourcePaths(bundle, part), entry = doc.files.find((f) => f.path === doc.entry)!
      a.docs[at] = { ...doc, files: [entry, ...paths.map((p) => stored.get(p)!)], deps: paths }
    }
    for (const id of want) {
      const x = a.docs.find((y) => y.id === id)!, st = await svc.state(x, a.docs, { build: true })
      if (!st.read.ok) throw new Error(`「${x.name}」没读成：${st.read.reason}`)
      a.loaded[id] = await svc.open(x, a.docs)
    }
    progress.value = null
  }
  /** 整批写之前先核一遍（混着地图包一起导时，包写进去以前就要核）。 */
  async function checkPlan(a: ImportAnalysis, p: ImportPlan): Promise<void> { approve(p, await vttBatch(a, p)) }

  /**
   * 第二步：按计划落地（日志进笔记库也算一个去处：原件留成来源记录，用途 notes）。校验 → 准备（只读：UVTT / FVTT 场景草稿、日志、空白画布范围）→ 按顺序写：
   *   新地图集 → 新地图（先上级后下级；FVTT 场景、UVTT 用官方场景导入，其余新建）→ 各图上的新层级 → 已有层级换底图 → 日志进笔记库 → 来源记录（最后一次写）。
   * 中途任何一步出错 = 地图段整个退回导入前的样子（这次新建的地图集、图、层级、笔记一起退），原件留着可重试。
   * 成功后：没分配到任何地图 / 层级的来源不进存档，它这一批新存的原件字节清掉。
   */
  interface PlaceOpts { open?: boolean; signal?: AbortSignal; /** 可以当原图的图；同一批地图包新放进来的不算。没给 = 现在的全部。 */ among?: ReadonlySet<string> }
  async function placePlan(a: ImportAnalysis, plan: ImportPlan, opts: PlaceOpts = {}): Promise<PlaceResult> {
    const release = claim(a)
    try { return await runPlan(a, plan, opts) } finally { release() }
  }
  /** 真正写的那一段；调用前已经拿到这一批的资格（placePlan 自己拿，混着地图包时由 placeAll 在写包以前拿）。 */
  async function runPlan(a: ImportAnalysis, plan: ImportPlan, opts: PlaceOpts): Promise<PlaceResult> {
    // 从这里到开写以前都是只读准备：期间别处改的记下来，核对没过、读失败、提前返回也一样要留住
    const waited = d.gap()
    try { return await placeSteps(a, plan, opts, waited) } finally { waited() }
  }
  async function placeSteps(a: ImportAnalysis, plan: ImportPlan, opts: PlaceOpts, waited: () => void): Promise<PlaceResult> {
    const svc = d.svc()
    if (!svc) throw new Error('这个环境没有地图读取后台线程')
    // 记书的那份原件不是地图资料：不参加分配，单独按笔记用途记下
    const bookDoc = a.book ? a.docs.find((x) => x.entry === a.book!.file) : undefined
    if (bookDoc) plan = { ...plan, puts: plan.puts.filter((x) => x.source !== bookDoc.id) }
    // 和战役里同源的 VTT 图：默认跳过，这张不写。选了覆盖的照预览那一份核对：目标、断开的笔记和关联有一样不同就停下
    const asked = plan, among = opts.among ?? sceneIds(), facts = await vttFacts(a, asked, among)
    const recheck = (map = blockNow()): VttBatch => approve(asked, planVtt(a, asked, map, among, facts))
    const vtt = recheck().rows
    const overwrite = vtt.filter((x) => x.action === 'overwrite')
    plan = withoutSkipped(plan, vtt)
    const kept = vtt.flatMap((x) => (x.action === 'skip' && x.existing && x.scene ? [{ source: x.scene.source, was: x.scene.id, now: x.existing }] : []))
    // 跳过的那张分不清是战役里哪一张：指向它的不接，原来写的编号留着，照实说
    const loose = vtt.filter((x) => x.action === 'skip' && !x.existing), said = (m: PlanMap): string => `「${m.name}」跳过了，又分不清是战役里的哪一张：这次新导入的图里指向它的上下级和传送没有接上`
    // 同一个模组里一样的日志已经在了：不再放一遍
    const old = await nothingNew(a), deduped = withoutRepeatedNotes(plan, old)
    const repeated = deduped !== plan
    plan = deduped
    // 全部跳过：一个字不写，这批新存的原件清掉
    if ((vtt.length || repeated) && nothingToWrite(plan)) {
      await discardAnalysis(a)
      return { first: null, maps: {}, levels: {}, atlases: {}, sources: [], dropped: [], problems: [] }
    }
    const problems = check(a, plan)
    if (problems.length) throw new Error(`导入计划有问题：${problems.join('；')}`)
    // 模组包：这次要落地的来源用到的文件，现在才逐份解出来存好
    await storePackFiles(a, plan, old, svc, opts.signal)
    const doc = (id: string): SourceDoc => a.docs.find((x) => x.id === id)!
    const imageOf = (id: string): ImageImport => sourceCan(a, doc(id)).image!
    const isImage = (id: string): boolean => !!sourceCan(a, doc(id)).image
    /** 瓦片 / 视频底图的子层编号（用途的子层设置 order 记的是这一项）。 */
    const baseItem = (key: string): string => baseItemOf(key, a.loaded[baseSource(key)]?.items)?.key ?? 'tiles'
    const basesOf = (id: string): string[] => basesIn(a.loaded[id]?.items ?? []).map((i) => i.key)
    /** 这一层的视频底图的画面尺寸（读元数据）。没有视频 / 读不出 = null。 */
    const videoOf = async (l: PlanLevel): Promise<{ width: number; height: number } | null> => {
      for (const id of l.bases ?? []) {
        const dc = doc(baseSource(id))
        if (READERS.find((r) => r.id === dc.reader)?.baseAs !== 'video') continue
        const f = dc.files.find((x) => x.path === dc.entry) ?? dc.files[0]
        if (!f) continue
        try { return await videoSize(new Blob([(await d.bytes(f)) as BlobPart], { type: videoMimeType(dc.name) })) } catch (e) { res0.problems.push(`视频「${dc.name}」读不出画面尺寸（${e instanceof Error ? e.message : String(e)}），先用默认大小`) }
      }
      return null
    }
    const levelsFor = (m: PlanMap): PlanLevel[] => plan.levels.filter((l) => isKey(l.map) && l.map.key === m.key)
    const res0: PlaceResult = { first: null, maps: {}, levels: {}, atlases: {}, sources: [], dropped: [], problems: [] }
    // ── 准备（只读） ──
    progress.value = { step: '准备', done: 0, total: 1 }
    const uvtt = new Map<string, SceneDraft>()
    for (const m of plan.maps) { const u = levelsFor(m).filter((l) => l.uvtt); if (u.length) uvtt.set(m.key, await uvttOf(a, u.map((l) => l.uvtt!))) }
    const fvtt = new Map<string, SceneDraft[]>()
    // 场景草稿：建成图的场景，和只当玩家版用的场景（单选玩家版时它的来源里没有别的场景建图）
    for (const id of new Set([...plan.maps.flatMap((m) => (m.fvtt ? [m.fvtt.source] : [])), ...plan.puts.flatMap((x) => (x.as === 'player' ? [x.source] : []))])) fvtt.set(id, await fvttDrafts(a.docs.find((x) => x.id === id)!, await svc.withItem(a.loaded[id]!, 'scenes'), packRefs(a, id)))
    const journal: Array<{ source: string; entries: Record<string, unknown>[]; folders: Record<string, unknown>[] }> = []
    for (const put of plan.puts) if (put.as === 'notes') {
      const pack = a.packs?.get(put.source)
      if (pack) {
        const x = a.docs.find((y) => y.id === put.source)!, raw = JSON.parse(pack.part.json) as { records: string[]; journal: Record<string, unknown>[] }
        const add = newEntries(raw.journal, pack.bundle.notes, storedNotes(raw), await notesAlready(pack.bundle.id))
        const got = packJournal(add.entries, add.records, pack.bundle, (path) => x.files.find((f) => f.path === packPath(pack.bundle.id, path))?.asset)
        journal.push({ source: put.source, entries: got.entries, folders: got.folders })
        continue
      }
      const l = await svc.withItem(a.loaded[put.source]!, 'journal')
      journal.push({ source: put.source, entries: fvttJournal(l), folders: l.items.some((i) => i.key === 'folders') ? fvttJournalFolders(await svc.withItem(l, 'folders')) : [] })
    }
    /** 日志收进和地图同名的文件夹；这份来源一次带来好几张图的，用地图集的名字；放进默认地图集的（几份冒险都在那里，分不清是哪份的）、没带图的，用文件名。 */
    const homeOf = (source: string): string => {
      const pack = a.packs?.get(source)
      if (pack) return pack.bundle.title
      const own = plan.maps.filter((m) => m.fvtt?.source === source), mine = own.length ? own : plan.maps
      if (mine.length === 1) return mine[0]!.name
      const at = mine[0]?.atlas, home = !at ? undefined : isKey(at) ? plan.atlases.find((x) => x.key === at.key)?.name : at.id === DEFAULT_ATLAS_ID ? undefined : d.view.value.folders.find((f) => f._id === at.id)?.name
      return (home === DEFAULT_ATLAS_NAME ? undefined : home) ?? doc(source).name.replace(/\.[^.]+$/, '')
    }
    // 模组的场景记下来自哪条记录，指向别的图和日志的地方写完以后统一改指
    for (const [id, list] of fvtt) {
      const pack = a.packs?.get(id)
      if (pack?.part.uid) fvtt.set(id, list.map((x) => ({ ...x, data: marked(x.data, pack.bundle.id, pack.part.uid!) })))
    }
    // 场景 / 日志里内嵌的带密钥地址（不分字段：底图、玩家版、图块、图钉图片、正文里的图）：导入时取一次存成本机原件，草稿里改指本机原件；
    //   取不到或不是图片 = 这次整批不落地（不写带密钥的地址，也不留半张图）。原件本身不改（导出时另有一道：原件里写着密钥 = 不许带出去）
    const stored: string[] = []
    try {
      const swap = await secureLinks([...[...fvtt.values()].flat().map((x) => x.data), ...journal.flatMap((j) => j.entries)], stored)
      if (swap.size) {
        for (const [id, list] of fvtt) fvtt.set(id, list.map((x) => ({ ...x, data: swapLinks(x.data, swap) })))
        for (const j of journal) j.entries = swapLinks(j.entries, swap)
      }
    } catch (error) {
      const used = collectAssetHashes(d.snapshot())
      const drop = stored.filter((h) => !used.has(h))
      if (drop.length) await d.discard(drop).catch((e: unknown) => console.warn('[trpg-assistant] 清理没用上的图片没成功', e))
      progress.value = null
      throw error
    }
    // 随附了附属资料、图标的来源：依赖变了，读取缓存要按新的依赖当场建好（写存档之前；建不成就整批不写），不留到打开地图才说「要重新读取」
    for (const to of new Set((plan.attach ?? []).map((x) => x.to))) {
      const x = withResources(a, plan, doc(to))
      if (x.deps.length === doc(to).deps.length) continue
      const st = await svc.state(x, [x, ...a.docs.filter((o) => o.id !== x.id)], { build: true, ...(a.hints?.[to] ? { hints: a.hints[to] } : {}) })
      if (!st.read.ok) { progress.value = null; throw new Error(`「${x.name}」连同附属资料没读成：${st.read.reason}`) }
    }
    // 地图空间：建图时定一次，以后换底图、补底图都不变（content/map-space.ts）。有图片、UVTT、FVTT 底图的 = 那张图的尺寸，不在这里
    const space = new Map<string, MapSpace>()
    for (const m of plan.maps) {
      if (m.fvtt || levelsFor(m).some((l) => l.base || l.uvtt || l.native)) continue
      const s = await spaceOf(svc, a, levelsFor(m), plan.puts.flatMap((x) => (x.as === 'data' && isKey(x.map) && x.map.key === m.key ? [x.source] : [])))
      if (s) space.set(m.key, s)
    }
    if (plan.maps.length) for (const x of loose) { const m = asked.maps.find((y) => y.key === x.map)!; if (asked.maps.some((y) => plan.maps.some((z) => z.key === y.key) && ((y.parent && isKey(y.parent) && y.parent.key === m.key) || (x.scene && y.fvtt?.source === x.scene.source)))) res0.problems.push(said(m)) }
    // 准备的这段时间里战役可能又变了：先收好别处改的，再核一遍，核完马上写，中间不等待
    waited()
    recheck()
    // ── 写 ──
    const before = d.snapshot()
    const res: PlaceResult = res0
    const atlasId = (r: Ref): string => (isKey(r) ? res.atlases[r.key]! : r.id)
    const mapId = (r: Ref): string => (isKey(r) ? res.maps[r.key]! : r.id)
    const levelId = (r: Ref): string => (isKey(r) ? res.levels[r.key]! : r.id)
    try {
      // 日志先进笔记库：编号撞了会换新编号，后面建 FVTT 场景时把场景里的地图笔记标记（Note.entryId）改指到落地编号。
      // 对照表按来源各记一份：同批两份冒险内部编号相同时，各自的图钉只指回自己那份的日志（P8-2 第三步）。
      const noteIds = new Map<string, Record<string, string>>()
      for (const { source, entries, folders: authored } of journal) if (entries.length) noteIds.set(source, (await d.importJournal(JSON.stringify(entries), source, { into: [homeOf(source)], folders: authored, ...(a.packs?.has(source) ? { keepLinks: true } : {}) })).ids)
      /** 图钉指的日志落地编号：先找同一来源（FVTT 冒险 / 同一份文件）；没有再找本批别的来源，只在恰好一份有这个编号时用；几份都有 = 分不清，不乱指。 */
      const landed = (scene: string, entry: string): string | undefined => {
        const own = noteIds.get(scene)?.[entry]
        if (own) return own
        const hits = [...noteIds].filter(([src]) => src !== scene).map(([, ids]) => ids[entry]).filter((x): x is string => !!x)
        if (hits.length > 1) res.problems.push(`图钉指的日志「${entry}」在本批几份日志里都有，分不清是哪一份，没有改指`)
        return hits.length === 1 ? hits[0] : undefined
      }
      const repin = (draft: SceneDraft, source: string): SceneDraft => {
        const notes = Array.isArray(draft.data.notes) ? draft.data.notes as Array<Record<string, unknown>> : null
        if (!notes) return draft
        const next = notes.map((n) => { const to = typeof n.entryId === 'string' ? landed(source, n.entryId) : undefined; return to && to !== n.entryId ? { ...n, entryId: to } : n })
        return next.some((n, i) => n !== notes[i]) ? { ...draft, data: { ...draft.data, notes: next } } : draft
      }
      for (const at of plan.atlases) res.atlases[at.key] = await d.createAtlas(at.name)
      // 中间文件夹：先上级后下级
      const folders = new Map<string, string>()
      const folderId = async (r: Ref): Promise<string> => {
        if (!isKey(r)) return r.id
        const f = plan.folders!.find((x) => x.key === r.key)!
        if (!folders.has(f.key)) folders.set(f.key, await d.createFolder(f.name, f.parent ? await folderId(f.parent) : atlasId(f.atlas), f.order))
        return folders.get(f.key)!
      }
      for (const f of plan.folders ?? []) await folderId({ key: f.key })
      // 先上级后下级
      const order: PlanMap[] = []
      const visit = (m: PlanMap): void => { if (order.includes(m)) return; if (m.parent && isKey(m.parent)) visit(plan.maps.find((x) => x.key === (m.parent as { key: string }).key)!); order.push(m) }
      plan.maps.forEach(visit)
      let tileFrames = new Map<string, NonNullable<ReturnType<typeof tileLevelFrame>>>()
      for (const [i, m] of order.entries()) {
        progress.value = { step: '建地图', done: i, total: order.length }
        // 途中不切当前地图：每切一次画布就去取一次它的底图，整本书的网图会一起下，把真正要看的那张堵在后面
        const target = { quiet: true, atlas: atlasId(m.atlas), folder: m.folder ? await folderId(m.folder) : null, parent: m.parent ? mapId(m.parent) : null, name: m.name }
        const mine = levelsFor(m)
        let rest = mine
        let id: string
        if (m.fvtt) {
          const draft = fvtt.get(m.fvtt.source)!.find((x) => x.data._id === m.fvtt!.scene)
          if (!draft) throw new Error(`FVTT 场景「${m.name}」没读出来`)
          ;[id] = await d.importScenes([a.packs?.has(m.fvtt.source) ? draft : repin(draft, m.fvtt.source)], target) as [string]
          const native = a.vtt[m.fvtt.source]!.scenes.find((x) => x.id === m.fvtt!.scene)!.levels
          const got = levelsOf(d.byId.value.get(id)!)
          for (const l of mine.filter((x) => x.native)) res.levels[l.key] = (got.find((x) => x._id === l.native) ?? got[native.findIndex((x) => x.id === l.native)])!._id
          rest = mine.filter((x) => !x.native)
        } else if (uvtt.has(m.key)) {
          ;[id] = await d.importScenes([uvtt.get(m.key)!], target) as [string]
          const got = levelsOf(d.byId.value.get(id)!)
          const u = mine.filter((x) => x.uvtt)
          // 同层号的几份 UVTT 落在同一层楼里（层级版本）：fileLevels[n] = 第 n 份落在第几层
          const at = (n: number): number => uvtt.get(m.key)!.fileLevels?.[n] ?? n
          u.forEach((l, n) => { res.levels[l.key] = got[at(n)]!._id })
          for (const [i, name] of uvttNames(a, uvtt.get(m.key)!, u)) await d.renameLevel(id, got[i]!._id, name)
          rest = mine.filter((x) => !x.uvtt)
        } else {
          const [head, ...more] = mine
          const sp = space.get(m.key)
          // 地理栅格（GeoTIFF 等）：场景 = 原图像素，各层各自的配准
          const tf = new Map(sp ? [] : mine.flatMap((l) => { const f = tileLevelFrame(a, l); return f ? [[l.key, f] as const] : [] }))
          // 视频底图：场景大小 = 视频的画面尺寸（读元数据，不播放；读不出来就用默认大小，原件照样保留）
          const vs = new Map<string, { width: number; height: number }>()
          for (const l of mine) { const v = l.base ? null : await videoOf(l); if (v) vs.set(l.key, v) }
          const sizes = [...[...tf.values()].map((f) => ({ width: f.width, height: f.height })), ...vs.values()]
          const tileSize = sizes.length && !head?.base ? { width: Math.max(...sizes.map((f) => f.width)), height: Math.max(...sizes.map((f) => f.height)) } : null
          id = await d.create({ quiet: true, name: m.name, parent: target.parent, atlas: target.atlas, folder: target.folder, image: head?.base ? imageOf(head.base) : null, ...(sp ? { size: { width: sp.width, height: sp.height } } : tileSize ? { size: tileSize } : {}) })
          const lv = levelsOf(d.byId.value.get(id)!)[0]!
          if (head?.georef) await d.setLevelGeoref(id, lv._id, head.georef)
          else if (sp?.georef) await d.setLevelGeoref(id, lv._id, sp.georef)
          else if (head && tf.get(head.key)?.georef) await d.setLevelGeoref(id, lv._id, tf.get(head.key)!.georef!)
          tileFrames = tf
          if (head) { res.levels[head.key] = lv._id; if (head.name.trim()) await d.renameLevel(id, lv._id, head.name.trim()) }
          rest = more
        }
        res.maps[m.key] = id
        res.first ??= id
        for (const l of rest) {
          const lv = await d.addLevel(id, l.base ? imageOf(l.base) : null)
          if (l.name.trim()) await d.renameLevel(id, lv, l.name.trim())
          if (l.georef) await d.setLevelGeoref(id, lv, l.georef)
          else if (!l.base && space.get(m.key)?.georef) await d.setLevelGeoref(id, lv, space.get(m.key)!.georef!) // 几层楼共用同一个地图空间
          else if (!l.base && tileFrames.get(l.key)?.georef) await d.setLevelGeoref(id, lv, tileFrames.get(l.key)!.georef!)
          res.levels[l.key] = lv
        }
        // 加层会切到新加的那层：导入完停在第一层
        if (rest.length) { const first = levelsOf(d.byId.value.get(id)!)[0]; if (first) d.lookAt(id, first._id) }
      }
      // 场景编号被占用换了新编号（同一份再导一次）：这一批里图和图之间的传送点跟着换，不指回上一次导的那份
      const own = new Map(plan.maps.flatMap((m) => (m.fvtt && !a.packs?.has(m.fvtt.source) ? [[res.maps[m.key]!, m.fvtt.source] as const] : [])))
      // 指向同批里跳过的那张的，接到战役里那张上
      const placedScenes = [...plan.maps.flatMap((m) => (m.fvtt ? [{ source: m.fvtt.source, was: m.fvtt.scene, now: res.maps[m.key]! }] : [])), ...kept]
      if (placedScenes.some((x) => x.was !== x.now)) {
        const movedIn = new Map([...new Set(own.values())].map((src) => [src, movedScenes(placedScenes, src)]))
        d.write((map) => { const m = map as Record<string, unknown>; return { ...m, scenes: (m.scenes as Array<Record<string, unknown>>).map((s) => { const ids = movedIn.get(own.get(String(s._id)) ?? ''); return ids?.size ? rekeySceneIds(rekeyRefs(s, [...ids].map(([a, b]): KeyPair => [`scene:${a}`, `scene:${b}`])), ids) : s }) } })
      }
      // 已有的图上加层级
      for (const l of plan.levels.filter((x) => !isKey(x.map))) {
        const scene = mapId(l.map)
        if (!d.byId.value.get(scene)) throw new Error('要放进的地图不在了')
        const lv = await d.addLevel(scene, l.base ? imageOf(l.base) : null)
        if (l.name.trim()) await d.renameLevel(scene, lv, l.name.trim())
        const tf = l.base ? null : tileLevelFrame(a, l)
        if (l.georef ?? tf?.georef) await d.setLevelGeoref(scene, lv, (l.georef ?? tf?.georef)!)
        res.levels[l.key] = lv
        res.first ??= scene
      }
      // 已有层级换底图（图片）；瓦片 / 视频底图只是给这一层多记一条底图用途，不动原来的底图
      for (const put of plan.puts) if (put.as === 'base') {
        if (isImage(put.source)) await d.setLevelImage(put.map.id, put.level.id, imageOf(put.source))
        else {
          // 瓦片 / 栅格底图放进已有的层：这一层还没有位置依据（没配准、也没有图片底图）时，按这份底图自己的头补上，不然画布找不到它的位置
          const lv = levelsOf(d.byId.value.get(put.map.id)!).find((x) => x._id === put.level.id)
          const sc = d.byId.value.get(put.map.id)!, at = { bases: [put.item === undefined ? put.source : `${put.source}#${put.item}`] }
          const range = unionRange(tileRangesOf(a, at).map((r) => r.bounds))
          const tf = range && sc.width && sc.height ? spaceOfRange(range, { size: { width: sc.width, height: sc.height } }) : tileLevelFrame(a, at)
          if (lv && tf?.georef && !readGeoref(pluginFlags(lv).georef) && !backgroundOf(lv)) await d.setLevelGeoref(put.map.id, put.level.id, tf.georef)
        }
        res.first ??= put.map.id
      }
      // 只贴过一份没写范围的链接底图、图上还什么都没摆：第一份带经纬度的数据进来时按它定空间，和两样一起导入的结果一样
      for (const scene of new Set(plan.puts.flatMap((x) => (x.as === 'data' && !isKey(x.map) ? [x.map.id] : [])))) {
        const sc = d.byId.value.get(scene), open = sc ? levelsOf(sc).filter((l) => readGeoref(pluginFlags(l).georef)?.source === OPEN_SPACE) : []
        if (!sc?.width || !sc.height || !open.length || !untouched(d.snapshot(), sc)) continue
        const size = { width: sc.width, height: sc.height }
        const s = await d.pause(() => spaceOf(svc, a, [], plan.puts.flatMap((x) => (x.as === 'data' && !isKey(x.map) && x.map.id === scene ? [x.source] : [])), size))
        if (s?.georef?.crs) for (const l of open) await d.setLevelGeoref(scene, l._id, s.georef)
      }
      // 图片放到已有层级上当玩家版 / 新版本（B1-1）：只写那一层的玩家版字段 / 版本清单，图已在图片表里
      for (const put of plan.puts) if (put.as === 'extra') {
        const scene = mapId(put.map), level = levelId(put.level)
        if (put.kind === 'player') await d.setPlayerImage(scene, level, imageOf(put.source).src)
        else await d.addLevelVersion(scene, level, { src: imageOf(put.source).src, name: doc(put.source).name })
        res.first ??= scene
      }
      // 玩家版（作者 mapParent）：那个场景的底图写进主图第一层的玩家版字段（链接 / 已在图片表的原样写；只在 FVTT 世界里的文件写明没带上）
      for (const put of plan.puts) if (put.as === 'player') {
        const draft = fvtt.get(put.source)?.find((x) => x.data._id === put.scene)
        const lv = Array.isArray(draft?.data.levels) ? (draft!.data.levels as Array<{ background?: { src?: unknown } }>)[0] : undefined
        const src = lv?.background?.src ?? (draft?.data.background as { src?: unknown } | undefined)?.src
        const id = mapId(put.map)
        const first = levelsOf(d.byId.value.get(id)!)[0]
        if (typeof src !== 'string' || !src || !first) { res.problems.push(`玩家版「${String(draft?.data.name ?? put.scene)}」没有底图，没写`); continue }
        if (!/^(https?:|trpg-asset\/)/.test(src)) { res.problems.push(`玩家版「${String(draft?.data.name)}」的底图 ${src} 是 FVTT 世界里的文件，没一起选进来`); continue }
        await d.setPlayerImage(id, first._id, src, a.vtt[put.source]?.scenes.find((x) => x.id === put.scene)?.library)
        res.first ??= id
      }
      // 来源记录：每条来源的用途 = 它被分配到的地方；工程的依赖跟着工程的数据用途走；一处都没分配 = 不写
      const uses = sourceUses(a, plan, { map: mapId, level: levelId, fvttMap: (k) => res.maps[k]!, baseItem, basesOf })
      for (const id of packExtras(a, new Set(uses.keys()), old)) uses.set(id, [{ as: 'pack' }])
      // 随附资源：交给某份来源的文件进它的原件表和依赖；资源自己没有别的去处就不单独成来源（不写存档）
      const placed = a.docs.filter((x) => uses.has(x.id)).map((x) => ({ ...withResources(a, plan, x), uses: uses.get(x.id)! }))
      const hosts = await d.pause(() => joinTables(svc, a, placed, before, new Set(Object.values(res.maps)), res))
      // 写之前核对：每个地图用途都指着真实存在的图和层级（临时编号不落存档）；进笔记库的、独立的表不挂图
      for (const s of placed) for (const u of s.uses.filter((x) => x.as !== 'notes' && x.as !== 'pack' && !(x.as === 'table' && !x.scene))) {
        const sc = u.scene ? d.byId.value.get(u.scene) : undefined
        if (!sc || (u.level && !levelsOf(sc).some((x) => x._id === u.level))) throw new Error(`「${s.name}」要挂的地图或层级没建出来`)
      }
      if (bookDoc && !placed.some((x) => x.id === bookDoc.id)) placed.push({ ...bookDoc, uses: [{ as: 'notes', view: {} }] })
      if (placed.length) d.write((map) => putSources(map, withLinks([...hosts, ...placed], chosenLinks(a.relations?.links ?? [], plan.links))))
      if (a.book && bookDoc) {
        progress.value = { step: '写笔记', done: 0, total: 1 }
        const wrote = await d.putBook(a.book, { newScenes: new Set(Object.values(res.maps)), source: bookDoc.id, ...(opts.signal ? { signal: opts.signal } : {}) })
        res.notes = wrote.notes
        res.problems.push(...wrote.problems)
      }
      // 换底图：这一层原来那份底图的用途解除（只这一处），免得一层挂两份底图
      const mine = new Set(placed.map((x) => x.id))
      for (const put of plan.puts) if (put.as === 'base' && isImage(put.source)) d.write((map) => releaseBaseUse(map, put.map.id, put.level.id, mine))
      res.sources = placed.map((x) => x.id)
      // 预览里勾着的表各放一篇笔记，和导入是同一步；勾没勾只看预览交来的（没经过预览的按清单默认）
      const notes = planTables(a, plan, undefined, tableFiles(readSources(before).sources)).filter((t) => t.included && (plan.tableNotes?.[t.key] ?? t.on)).flatMap((t) => {
        const s = placed.find((x) => x.id === t.source), use = s?.uses.find((u) => u.as === 'table')
        return !s || !use ? [] : [{ name: t.name, scene: use.scene ?? null, source: s.id, item: t.item }]
      })
      if (notes.length) await d.tableNotes(notes)
      // 覆盖原图：建好的新图搬进原来那张的编号里。写到一半别处又动了要换掉的东西 = 停下整批退回
      if (overwrite.length) {
        const fresh = new Set(Object.values(res.maps)), added = new Set(res.sources), map = blockNow(), drop = (k: string, ids: ReadonlySet<string>): unknown => (Array.isArray(map[k]) ? (map[k] as Array<{ _id?: string; id?: string }>).filter((x) => !ids.has(x._id ?? x.id ?? '')) : map[k])
        const last = recheck({ ...map, scenes: drop('scenes', fresh), sources: drop('sources', added) })
        d.write((now) => overwriteAll(now as Record<string, unknown>, { items: overwrite.map((x) => ({ plan: last.rows.find((r) => r.map === x.map)!.plan!, fresh: res.maps[x.map]! })), added, withNotes: asked.vttNotes, loss: last.loss }))
        for (const x of overwrite) { if (res.first === res.maps[x.map]) res.first = x.existing; res.maps[x.map] = x.existing! }
      }
      // 全部写好（覆盖的图也搬进原编号了）以后再改指
      const ids = (block: unknown): string[] => ((block as { journal?: Array<{ _id: string }> } | undefined)?.journal ?? []).map((j) => j._id), had = new Set(ids(before))
      const fresh = new Set([...Object.values(res.maps), ...ids(blockNow()).filter((id) => !had.has(id))])
      for (const bundle of new Set([...(a.packs?.values() ?? [])].map((x) => x.bundle))) d.write((map) => relinkPack(map as Record<string, unknown>, bundle, fresh))
    } catch (error) {
      d.restore(d.keeping(before))
      throw new Error(`导入没完成，地图已退回导入前的样子（原始文件还在，可以改了计划再导）：${error instanceof Error ? error.message : String(error)}`, { cause: error })
    } finally {
      progress.value = null
    }
    // 没分配的：不进存档，这一批新存的原件字节清掉。地图这时已经写好了：清理失败只照实写进结果，不抛错（抛了调用方会当成没导入、再导一次就重复）
    open.delete(a.batch)
    try { res.dropped = await release(a.fresh); await d.settle(a.fresh.filter((h) => !res.dropped.includes(h))) } catch (error) {
        res.cleanup = 'failed'
        res.problems.push(`地图已经导入完成，但清理这批没用上的原始文件没成功（不影响地图，不要重新导入）：${error instanceof Error ? error.message : String(error)}`)
    }
    const touched = [...new Set(Object.values(res.maps).concat(plan.puts.flatMap((x) => (x.as === 'notes' || !x.map ? [] : [mapId(x.map)]))))]
    // 一次导入几十张图时只立即预读即将打开的那一张，其余地图切过去再按需读，避免连刷 40+ 次全图层重算把界面卡住
    const eager = touched.length <= 4 ? touched : res.first ? [res.first] : touched.slice(0, 1)
    for (const s of eager) void d.ensureSources(s)
    for (const s of touched) d.judgeLater(s, res.sources)
    if (res.first && opts.open !== false) d.open(res.first)
    return res
  }

  /**
   * 表、附属资料放到已经有的图上：和图上现成的地点核对，对得上就作为附属资料交给那份地点文件，缓存当场按新依赖建好（join-existing.ts）。
   * 交回要一起写的那几份地点文件；placed 里图上已经有的列表改成不再画。编号和原来对不上就不挂，写明原因。
   */
  const relateKind = (x: SourceDoc): string | undefined => READERS.find((r) => r.id === x.reader)?.relate
  const isTableSource = (x: SourceDoc): boolean => ['records', 'tables', 'rows'].includes(relateKind(x) ?? '')
  /** 这张图上现成的地点文件（后来补的资料和它们核对）；newer = 这一次已经换过的。 */
  async function hostsOn(svc: MapContentService, scene: string, have: readonly SourceDoc[], newer: ReadonlyMap<string, SourceDoc>, problems: string[]): Promise<ExistingHost[]> {
    const hosts: ExistingHost[] = []
    for (const s0 of have.filter((x) => !x.parent && !isTableSource(x) && x.reader !== 'none' && x.uses.some((u) => u.scene === scene && (u.as === 'data' || u.as === 'base')))) {
      const s = newer.get(s0.id) ?? s0
      let l: LoadedSource
      try { l = await svc.open(s, have) } catch (e) { problems.push(`「${s.name}」现在读不了，没和它核对：${e instanceof Error ? e.message : String(e)}`); continue }
      const hint = await pageHint(s, async (path) => { const f = s.files.find((x) => x.path === path); return f ? new Blob([(await d.bytes(f)) as BlobPart], { type: f.mime }) : null }) as HostHint | undefined
      hosts.push({ doc: s, items: l.items, read: async (item) => ((await svc.withItem(l, item)).objects.get(item) ?? []).map((o) => o.value), ...(hint ? { hint } : {}) })
    }
    return hosts
  }
  /** 预览缩略图上的点位（图幅里的坐标）；太多时隔着取，看得出朝向就行。 */
  async function flipPoints(a: ImportAnalysis, source: string, items: readonly string[]): Promise<Array<[number, number]>> {
    const svc = d.svc(), l = a.loaded[source]
    if (!svc || !l) return []
    const all: Array<[number, number]> = []
    for (const item of items) for (const o of (await svc.withItem(l, item)).objects.get(item) ?? []) {
      const g = (o.value as { geometry?: { type?: string; coordinates?: unknown } } | undefined)?.geometry
      if (g?.type === 'Point' && Array.isArray(g.coordinates)) all.push([Number(g.coordinates[0]), Number(g.coordinates[1])])
    }
    const step = Math.max(1, Math.ceil(all.length / 1500))
    return all.filter((_, i) => i % step === 0)
  }
  /** 补到已有的图以前先核对一次（预览写的要和落地一样）：每份新来源在图上对上了几条。什么都不写。 */
  async function previewJoin(a: ImportAnalysis, scene: string): Promise<Map<string, number>> {
    const svc = d.svc()
    if (!svc) return new Map()
    const have = readSources(d.snapshot()).sources, docs = a.docs.filter((x) => !x.parent && isTableSource(x))
    if (!docs.length) return new Map()
    const hosts = await hostsOn(svc, scene, have, new Map(), [])
    const read = async (id: string, item: string): Promise<unknown[]> => ((await svc.withItem(a.loaded[id]!, item)).objects.get(item) ?? []).map((o) => o.value)
    return (await joinExisting(a, docs, hosts, read)).hits
  }

  async function joinTables(svc: MapContentService, a: ImportAnalysis, placed: SourceDoc[], before: unknown, made: ReadonlySet<string>, res: PlaceResult): Promise<SourceDoc[]> {
    const have = readSources(before).sources, out = new Map<string, SourceDoc>(), isTable = isTableSource
    const read = async (id: string, item: string): Promise<unknown[]> => ((await svc.withItem(a.loaded[id]!, item)).objects.get(item) ?? []).map((o) => o.value)
    for (const scene of new Set(placed.flatMap((x) => (isTable(x) ? x.uses.flatMap((u) => (u.scene && !made.has(u.scene) ? [u.scene] : [])) : [])))) {
      const mine = placed.filter((x) => isTable(x) && x.uses.some((u) => u.scene === scene)), hosts = await hostsOn(svc, scene, have, out, res.problems)
      const got = await joinExisting(a, mine, hosts, read)
      for (const h of hosts) {
        const files = got.pairs.filter((p) => p.to === h.doc.id).flatMap((p) => a.docs.find((x) => x.id === p.from)!.files)
        if (!files.length) continue
        const next = handTo(h.doc, files, have.filter((x) => x.batch === h.doc.batch).flatMap((x) => x.files))
        if (next === h.doc) continue
        progress.value = { step: `把资料挂到「${h.doc.name}」`, done: 0, total: 1 }
        const all = have.map((x) => (x.id === next.id ? next : out.get(x.id) ?? x)), l = await svc.open(next, all, { build: true, ...(h.hint ? { hints: h.hint as Record<string, unknown> } : {}) }), old = await svc.open(h.doc, have)
        const ids = async (x: LoadedSource, item: string): Promise<string> => JSON.stringify(((await svc.withItem(x, item)).objects.get(item) ?? []).map((o) => o.id))
        let same = true
        for (const it of old.items.filter((i) => i.what === 'thing')) if (await ids(old, it.key) !== await ids(l, it.key)) { same = false; break }
        if (!same) { res.problems.push(`「${h.doc.name}」重新读出来的编号和原来不一样，资料没有挂上去（表照样导入了）`); continue }
        out.set(next.id, next)
      }
      // 图上已经有的列表不再画第二遍；这份全都有了，就只当表
      for (const x of mine) {
        const matched = got.matched.get(x.id)
        if (!matched || !got.pairs.some((p) => p.from === x.id && out.has(p.to))) continue
        const drawn = a.loaded[x.id]!.items.filter((i) => i.what === 'thing' && homeOf(i) === 'feature').map((i) => i.key)
        x.uses = x.uses.flatMap((u): SourceDoc['uses'] => {
          if (u.as !== 'data' || u.scene !== scene) return [u]
          const view = { ...(u.view ?? {}), ...Object.fromEntries([...matched].map((k) => [k, { removed: true as const, purged: true as const }])) }
          return drawn.every((k) => view[k]?.purged) ? [] : [{ ...u, view }]
        })
        if (!x.uses.some((u) => u.as === 'table')) x.uses.push({ as: 'table', scene })
      }
    }
    return [...out.values()]
  }

  /**
   * 快捷选图（地图设置里的换图、加一层、玩家版）：和导入工作台同一套识别，不弹工作台。
   *   base = 换这一层的底图（同一个放置事务：原件保存、来源记录、原来那份底图的用途解除）；add = 加一层并以它当底图；
   *   player = 玩家版：同一套识别认出是图片后，只写现有的玩家版字段（不加用途类型、不动主底图）。
   * 认不出能当底图的图片：如实说原因，这一批新存的原件清掉，地图不动。
   */
  async function placeFile(file: File, t: PlaceFileTarget): Promise<void> {
    const a = await analyzeFiles([{ path: file.name, file }])
    await placeAnalyzedImage(a, file.name, t)
  }

  /** 补上的 SVG 底图自己标了地点：一起放进左栏；已有的附属资料说的就是这一批（先导了资料、后补图）时只补画面，不再列第二份。 */
  async function ownPlaces(a: ImportAnalysis, source: string, scene: string): Promise<boolean> {
    const hint = a.hints?.[source] as { places?: SvgHintPlace[]; size?: { width: number; height: number } } | undefined
    if (!a.loaded[source]?.items.some((i) => i.what === 'thing' && i.count) || !hint?.places) return false
    const figures = svgFigures(hint.places)
    for (const l of d.recordsOn(scene)) {
      const frame = (l.root as { frame?: { width: number; height: number } | null } | undefined)?.frame ?? null
      for (const it of l.items.filter((i) => i.detail.coords === 'pixel')) {
        const objs = (await d.svc()!.withItem(l, it.key)).objects.get(it.key) ?? []
        const rows = objs.map((o) => { const v = o.value as { properties: Record<string, unknown>; geometry: { coordinates: [number, number] } | null }; return { id: o.id, names: [String(v.properties._label ?? '')], ...(v.geometry ? { at: v.geometry.coordinates } : {}), value: v.properties } })
        if (figures.some((b) => matchRecords(b.figures, scaleRows(rows, frame, hint.size ?? null)).ok)) return false
      }
    }
    return true
  }

  /** 已经分析好的图片落到目标层（换文件窗先分析、给用户看尺寸，确认后走这里；失败 = 这一批新存的原件清掉）。 */
  async function placeAnalyzedImage(a: ImportAnalysis, fileName: string, t: PlaceFileTarget): Promise<void> {
    const img = imagesOf(a)[0]
    if (!img) {
      await discardAnalysis(a)
      const st = a.states[0]
      throw new Error(st && !st.read.ok ? `「${fileName}」${st.read.reason}` : `「${fileName}」不是能当底图显示的图片（原始文件可以从「导入」挂到图上保存）`)
    }
    // 层级版本（2V）：新增一个版本 / 换某个（不是第一个的）版本的底图或玩家版；图只存进图片表，不另记来源用途（和玩家版同一种存法）
    if (t.as === 'version' || t.version) {
      if (!t.level) throw new Error('要指定是哪一层的版本')
      try {
        if (t.as === 'version') await d.addLevelVersion(t.scene, t.level, { src: img.image.src, name: fileName })
        else if (t.as === 'player') await d.setLevelVersionPlayer(t.scene, t.level, t.version!, img.image.src)
        else await d.setLevelVersionImage(t.scene, t.level, t.version!, img.image)
      } catch (e) { await discardAnalysis(a); throw e }
      return
    }
    if (t.as === 'player') {
      if (!t.level) throw new Error('要指定是哪一层的玩家版')
      try { await d.setPlayerImage(t.scene, t.level, img.image.src) } catch (e) { await discardAnalysis(a); throw e }
      return
    }
    const plan: ImportPlan = t.as === 'base'
      ? { atlases: [], maps: [], levels: [], puts: [{ source: img.source, as: 'base', map: { id: t.scene }, level: { id: t.level! } }, ...(await ownPlaces(a, img.source, t.scene) ? [{ source: img.source, as: 'data' as const, map: { id: t.scene }, level: { id: t.level! } }] : [])] }
      : { atlases: [], maps: [], levels: [{ key: 'L1', map: { id: t.scene }, name: img.name, base: img.source }], puts: [] }
    await placePlan(a, plan, { open: false })
  }

  return {
    nothingNew, withoutRepeatedNotes, // 哪些笔记早就有了：预览的确认键和落地用同一个判断
    originals, loadOriginals, vttBatch, vttGuess, checkPlan, claim, runPlan, importStep: progress, sweep: release, analyzeFiles, analyzeBatch, choosePacks, analyzeFrom, libraryInputs, buildPlan: auto, planView: preview, validatePlan: check, placePlan, previewJoin, flipPoints, placeFile, placeAnalyzedImage, discardAnalysis,
    cancelImport: () => { for (const c of running.values()) c.abort(new Error('已取消导入')) },
  }
}

type Extent = [number, number, number, number]
const extentOf = (it: { detail: Record<string, unknown> }): Extent | null => {
  const g = Array.isArray(it.detail.geometryFields) ? it.detail.geometryFields as Array<{ extent?: unknown }> : []
  const e = g.map((x) => x.extent).find((x): x is Extent => Array.isArray(x) && x.length >= 4 && x.every((n) => typeof n === 'number' && Number.isFinite(n)))
  return e ?? null
}

/** 这张图上还没摆过任何带位置的东西（队伍、手绘、数据、图钉、图块、墙……）。 */
function untouched(raw: unknown, sc: SceneData): boolean {
  const { block } = mapBlockOf(raw), on = (list: readonly unknown[]): boolean => list.some((x) => (x as { scene?: unknown }).scene === sc._id)
  const some = (k: string): boolean => { const x = (sc as unknown as Record<string, unknown>)[k]; return Array.isArray(x) && x.length > 0 }
  return !on(block.positions) && !on(block.layers) && !readSources(raw).sources.some((s) => on(s.uses.filter((u) => u.as === 'data')))
    && !['notes', 'tiles', 'walls', 'drawings', 'regions', 'templates', 'lights', 'sounds', 'tokens'].some(some)
}
/**
 * 没有图片底图的地图，空间怎么定（规划 §3「地图空间」）：
 *   作者写了图幅 → 按图幅；用经纬度的 → EPSG:3857，范围先看作者写明的，没有就用地点的范围四周留一圈，再没有用底图写的；
 *   平面坐标的数据（没有底图）→ 按数据范围铺满画布（仿射、无旋转）。地理栅格、视频不在这里定（返回 null）。
 */
async function spaceOf(svc: MapContentService, a: ImportAnalysis, levels: readonly PlanLevel[], data: readonly string[], size?: { width: number; height: number }): Promise<MapSpace | null> {
  const ranges = levels.flatMap((l) => tileRangesOf(a, l).map((r) => r.bounds)), based = levels.some((l) => l.bases?.length)
  if (based && !ranges.length) return null
  const roots = [...data, ...levels.flatMap((l) => (l.bases ?? []).map(baseSource))].map((id) => a.loaded[id]?.root as { frame?: { width?: unknown; height?: unknown } | null; range?: unknown } | undefined)
  const frame = roots.map((r) => r?.frame).find((f): f is { width: number; height: number } => !!f && Number(f.width) > 0 && Number(f.height) > 0)
  if (frame && !based) return spaceOfFrame(frame)
  const stated = roots.map((r) => r?.range).find((r): r is LngLatRange => Array.isArray(r) && r.length === 4 && r.every((n) => typeof n === 'number'))
  if (stated && mercatorFits(stated)) return spaceOfRange(stated, { ...(size ? { size } : {}) })
  const u = data.length ? await dataBoxes(svc, a, data) : null
  if (u) {
    const c = u.geographic ? crsConverter(u.crs) : null
    const pts = c?.kind === 'projected' ? [c.fromCrs(u.box[0], u.box[1]), c.fromCrs(u.box[2], u.box[3])] : null
    const box: LngLatRange | null = !c ? null : pts ? [pts[0]![0]!, pts[0]![1]!, pts[1]![0]!, pts[1]![1]!] : c.kind === 'degrees' ? u.box : null
    if (box && mercatorFits(box)) { const s = spaceOfRange(box, { margin: true, ...(size ? { size } : {}) }); if (s) return s }
  }
  if (ranges.length) {
    const s = spaceOfRange(unionRange(ranges)!), pics = levels.flatMap((l) => (l.bases ?? []).map((k) => baseItemOf(k, a.loaded[baseSource(k)]?.items)))
    return s?.georef && pics.every((it) => (it?.detail.service as { open?: true } | undefined)?.open) ? { ...s, georef: { ...s.georef, source: OPEN_SPACE } } : s
  }
  if (!u) return null
  const w = u.box[2] - u.box[0] || 1, h = u.box[3] - u.box[1] || 1
  const width = CANVAS, height = Math.max(1, Math.round(CANVAS * (h / w)))
  return { width, height, georef: { kind: 'affine', a: w / width, b: 0, c: u.box[0], d: 0, e: -h / height, f: u.box[3], source: SPACE_SOURCE, ...(u.crs ? { crs: u.crs } : {}) } }
}
/**
 * 几份数据合起来的范围。优先用读取器报的（GDAL 的图层外框；工程图层看它指向的依赖文件）；报不出的才读这一层的对象算外框。
 * geographic = 每一份都写明（或按格式规范）是地球坐标；有一份是平面坐标就不算。
 */
async function dataBoxes(svc: MapContentService, a: ImportAnalysis, data: readonly string[]): Promise<{ box: Extent; crs?: string; geographic: boolean } | null> {
  const boxes: DataBox[] = []
  const want = new Set(data)
  let geographic = true
  for (const d of a.docs) if (d.parent && want.has(d.parent)) want.add(d.id)
  for (const id of want) {
    const l = a.loaded[id]
    if (!l) continue
    const earth = readerSpec(a.docs.find((d) => d.id === id)?.reader ?? 'none').frame === 'earth'
    for (const it of l.items) {
      if (it.what !== 'thing' || it.detail.target) continue // 工程图层：范围在它指向的依赖文件里（依赖也在 want 里）
      const crs = crsOf(it) ?? (typeof it.detail.frame === 'string' ? it.detail.frame : undefined)
      const e = extentOf(it)
      let box: Extent | null = e
      if (!e) {
        if (Array.isArray(it.detail.geometryFields)) continue // 报了结构但没有范围 = 没有几何
        const seen = a.extents?.[`${id}\n${it.key}`]
        const b = seen !== undefined ? seen : boundsOf((await svc.withItem(l, it.key)).objects.get(it.key)!.map((o) => (o.value as { type?: string; geometry?: Feature['geometry'] })).filter((v) => v?.type === 'Feature').map((v) => ({ geometry: v.geometry ?? null })) as never)
        box = b ? [b.minX, b.minY, b.maxX, b.maxY] : null
      }
      if (!box) continue
      if (!earth && !crs) geographic = false
      boxes.push({ box, ...(crs ? { crs } : {}), name: it.name })
    }
  }
  // 几份数据坐标系不同：先统一成经纬度再并（data-canvas.ts），不直接合并米和度
  const u = unionDataBoxes(boxes)
  return u ? { box: u.box, ...(u.crs ? { crs: u.crs } : {}), geographic } : null
}
