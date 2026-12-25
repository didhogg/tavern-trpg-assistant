// 文件放在哪里 + 对齐位置 + 数据表（P8-4 4B，store 一侧；规则和纯函数见 core/map/file-ops.ts、file-replace.ts、georef.ts）。
//   每个会改存档的动作都是：写之前留一份地图块快照 → 纯函数算出新的地图块 → 逐张交官方类洗 → 一次写入 → 6 秒提示条带 [撤销]（整块原样换回）。
//   失败什么都不写；换文件失败时这一批新存的原件字节清掉。
import type { TileService } from '../core/map/sources/builders/tiles'
import type { ComputedRef, ShallowRef } from 'vue'
import { levelsOf, type LevelData, type SceneData } from '../core/map/data'
import { fileFacts, fileRefOf, placeText, putBlocker, putFile, removeBlocker, removeFile, removeTable, deleteFile, rowKindOf, versionIdOf, type RowKind, type FileFacts, type FileRef, type Place, type PutMode, type PutTarget } from '../core/map/file-ops'
import { carryOver, defaultDecisions, heldObjects, objectFact, planReplace, replaceData, type Decisions, type ItemFacts, type ObjectFact, type ReplacePlan } from '../core/map/file-replace'
import type { KeyPair } from '../core/map/feature-keys'
import { docId } from '../core/map/ids'
import { settleGone } from '../core/map/cut'
import { baseItemOf, baseKey, basesIn } from '../core/map/content/bases'
import { AUTO_GEOREFS } from '../core/map/content/map-space'
import { tileRefOf } from '../core/map/content/eyes'
import { readerSpec } from '../core/map/sources/registry'
import { recordLists } from '../core/map/sources/readers/record-lists'
import { georefFromPoints, georefFromRanges, readGeoref, type DataRect, type Georef, type PxRect } from '../core/map/georef'
import { georefFromGdal, type ImportAnalysis } from '../core/map/content/import'
import { imagesOf, sourceCan } from '../core/map/content/home'
import { MAP_FLAG, backgroundOf, pluginFlags } from '../core/map/data'
import { nameFieldOf, type LoadedSource } from '../core/map/content/views'
import { shownUrl, patchSource, readSources, useKeyOf, type SourceDoc } from '../core/map/sources/records'
import { basePartsOn, baseUsesOn, dataUseToBase, dropBase, levelLeftovers, moveBase, orderedBases, patchBase, replaceBase, setBaseOrder, type BasePart } from '../core/map/base-combo'
import type { MapContentService } from '../core/map/content/service'
import type { MapLayer } from '../core/map/layers'
import { tileFactOf } from '../core/map/content/facts'
import { pageHint } from '../core/map/content/page-read'
import { tileLevelFrame } from '../core/map/content/tile-place'
import { iconPathOf, matchAttachments } from '../core/map/icon-resolve'
import { deleteUnreferencedBlobs } from '../core/files/blob-refs'
import { useAppStore } from './app'
import type { useMapImport, PlaceFileTarget } from './map-import'
import type { Feat } from './map-sources'
import { useToastStore } from './toast'

type Doc = Record<string, unknown>
const isObject = (v: unknown): v is Doc => !!v && typeof v === 'object' && !Array.isArray(v)

interface Deps {
  raw: ComputedRef<unknown>
  readOnly: ComputedRef<boolean>
  write: (fn: (map: unknown) => Record<string, unknown>) => void
  /** 把改过的几张图逐张交官方类洗。 */
  settle: (map: Record<string, unknown>, ids: readonly string[]) => Promise<Record<string, unknown>>
  addLevel: (id: string) => Promise<string>
  renameLevel: (id: string, levelId: string, name: string) => Promise<void>
  removeLevel: (id: string, levelId: string) => Promise<void>
  sceneOrThrow: (id: string) => SceneData
  setLevelGeoref: (id: string, levelId: string, g: Georef | null) => Promise<void>
  /** 场景大小 + 这一层的配准一次写入（位置修复用）。 */
  setSceneFrame: (id: string, levelId: string, size: { width: number; height: number }, g: Georef) => Promise<void>
  /** 队伍现在放在这张图（这一层）上吗。 */
  partyOn: (scene: string, level: string) => boolean
  ensureSources: (id: string) => Promise<void>
  importApi: ReturnType<typeof useMapImport>
  svc: () => MapContentService | undefined
  loadedSources: () => ReadonlyMap<string, LoadedSource>
  sources: () => readonly SourceDoc[]
  allLayers: ComputedRef<MapLayer[]>
  sourcePage: (layerId: string, offset: number, limit: number) => Promise<Feat[]>
  openCatalog: (scene: string) => Promise<void>
  dataExtent: (layerIds: readonly string[]) => Promise<{ minX: number; minY: number; maxX: number; maxY: number } | null>
  setSpatial: (layerIds: readonly string[], change: { coords?: 'data' | 'pixel' | undefined }) => void
  /** 对齐预览（不写存档）：当前层的配准暂时换成这一份，画布按它画；null = 没有预览。map.ts 的当前楼层读它。 */
  preview: ShallowRef<AlignPreview | null>
  /** 换文件以后对象键、图层编号变了：本机记的显隐、撤销记录、当前选中跟着换（都不进存档）；back = 撤销时换回去。 */
  rekeyLocal: (keys: ReadonlyArray<KeyPair>, layers: ReadonlyArray<KeyPair>) => void
  assetBytes: (asset: string) => Promise<Uint8Array | null>
  guide: ShallowRef<Guide | null>
}
export interface AlignPreview { scene: string; level: string; georef: Georef | null }

/**
 * 画布顶部的引导条（设计 B0 规则 10；对点选点、预览对齐、读数值点选共用）：窗口先收起，画布顶部出这一条，做完或取消回到原窗口，已填内容都在。
 * pick 给了 = 画布上点一下就把场景像素位置交给它（引导条期间其他工具暂停，队伍可见不可拖）。
 */
export interface Guide {
  kind: 'pick' | 'preview' | 'read'
  /** 一句话说明（「对点校准 · 第 3 组：先点底图上的位置」「正在预览对齐结果，还没保存 · 平均误差 2.6 像素」）。 */
  text: string
  /** 画布上点一下：交回场景像素位置。 */
  pick?: (p: { x: number; y: number }) => void
  /** 撤销 / 重做（画布上点的点）；不给 = 不显示这两个钮。 */
  undo?: { can: () => boolean; run: () => void }
  redo?: { can: () => boolean; run: () => void }
  /** 右边的按钮：done = 完成 / 应用对齐（主），cancel = 取消 / 返回调整。 */
  done?: { label: string; disabled?: () => boolean; run: () => void }
  cancel?: { label: string; run: () => void }
}

const clone = <T>(v: T): T => structuredClone(v)

/** 换文件窗里要用的一次分析结果（确认前不写任何东西；取消 / 失败 = 这批新存的原件清掉）。 */
export interface ReplaceDraft {
  id: number
  kind: 'data' | 'image'
  analysis: ImportAnalysis
  fileName: string
  /** 旧文件 / 新文件的显示名。 */
  oldName: string
  newName: string
  plan: ReplacePlan | null
  decisions: Decisions
  /** 图片：新旧尺寸。 */
  size: { from: { width: number; height: number } | null; to: { width: number; height: number } | null } | null
  /** 数据：新文件有哪些子层、新旧坐标范围是不是对得上（黄色提醒）。 */
  coordsChanged: boolean
  /** 换底图：新的那份是什么（链接写地址，密钥遮住），原来那张会不会留作备用。 */
  swap?: { to: string; online: boolean; kept: boolean }
  /** 给用户看的一句说明（底图：和原来那张比过内容没有、会不会留作备用；数据：附属资料带没带过去）。 */
  note?: string
}

export function useMapFiles(d: Deps) {
  const toast = useToastStore()
  const writable = (what: string): void => { if (d.readOnly.value) throw new Error(`只读模式下无法${what}（另一个窗口正在使用助手）`) }
  const snapshotOf = (): Record<string, unknown> => clone(d.raw.value) as Record<string, unknown>
  const undo = (msg: string, snapshot: Record<string, unknown>, after?: () => void): void => {
    toast.undoable(msg, () => { if (d.readOnly.value) return; try { d.write(() => snapshot); after?.() } catch (e) { toast.error(`撤销没成功：${e instanceof Error ? e.message : String(e)}`) } })
  }
  const place = (p: Place): string => placeText(d.raw.value, p)

  // ───────── 放到哪 ─────────
  /** 这一步做不了的原因（确认窗里直接显示）；能 = null。 */
  function blockerOf(key: string, at: Place, to: PutTarget, mode: PutMode): string | null {
    const ref = fileRefOf(key)
    if (!ref) return '认不出这一行是什么文件'
    return putBlocker(d.raw.value, ref, at, to, mode)
  }
  /** 移到 / 同时放到：一次写入，一步撤销。as = 'level' 时先建出新楼层。 */
  async function putTo(key: string, at: Place, to: PutTarget, mode: PutMode, name: string): Promise<{ scene: string; level: string | null }> {
    writable(mode === 'move' ? '移动文件' : '放置文件')
    const ref = fileRefOf(key)
    if (!ref) throw new Error('认不出这一行是什么文件')
    const snapshot = snapshotOf()
    let target = to
    try {
      if (to.as === 'level') {
        const why = putBlocker(d.raw.value, ref, at, to, mode)
        if (why) throw new Error(why)
        const lv = await d.addLevel(to.scene)
        const stem = name.replace(/\.[^.]+$/, '').trim()
        if (stem) await d.renameLevel(to.scene, lv, stem)
        target = { scene: to.scene, level: lv, as: 'base' }
      }
      const next = putFile(d.raw.value, ref, at, target, mode, name)
      const settled = await d.settle(next as Record<string, unknown>, [...new Set([at.scene, target.scene])])
      d.write(() => settled)
    } catch (e) {
      d.write(() => snapshot)
      throw e
    }
    void d.ensureSources(target.scene)
    const where = place({ scene: target.scene, level: target.level })
    undo(mode === 'move' ? `已把「${name}」移到「${where}」` : `已把「${name}」同时放到「${where}」`, snapshot)
    return { scene: target.scene, level: target.level }
  }

  // ───────── 从这一层移除 ─────────
  const rowKindOfKey = (key: string, at: Place): RowKind => { const ref = fileRefOf(key); return ref ? rowKindOf(d.raw.value, ref, at) : 'data' }
  const removeBlockerOf = (key: string, at: Place): string | null => { const ref = fileRefOf(key); return ref ? removeBlocker(d.raw.value, ref, at) : '认不出这一行是什么文件' }
  const factsOf = (key: string): FileFacts => { const ref = fileRefOf(key); return ref ? fileFacts(d.raw.value, ref) : { others: [], everywhere: [], last: true, edited: 0 } }
  /** 这一行是一张瓦片底图、而且这份文件还有别的用处：交回那一张。 */
  const partOf = (ref: FileRef, at: Place): BasePart | null => {
    if (ref.kind !== 'source' || !at.level || sourceUse(ref)?.as !== 'base') return null
    const p = partsOn(at.scene, at.level).find((x) => x.source.id === ref.source && (ref.item === undefined || x.item === ref.item))
    return p && (ref.item !== undefined || p.source.uses.length > 1) && basesIn(d.loadedSources().get(p.source.id)?.items ?? []).some((i) => i.key === p.item && (i.detail.service || i.detail.header)) ? p : null
  }
  async function removeFrom(key: string, at: Place, name: string, opts: { withNotes?: boolean } = {}): Promise<void> {
    writable('移除文件')
    const ref = fileRefOf(key)
    if (!ref) throw new Error('认不出这一行是什么文件')
    const snapshot = snapshotOf()
    try {
      const one = partOf(ref, at)
      const next = one ? dropBase(d.raw.value, one, itemsOf) : removeFile(d.raw.value, ref, at)
      const settled = await d.settle(settleGone(d.raw.value, next as Record<string, unknown>, opts), [at.scene])
      d.write(() => settled)
    } catch (e) { d.write(() => snapshot); throw e }
    undo(`已从「${place(at)}」移除「${name}」`, snapshot)
  }
  /** 删除：这份数据从本战役整个去掉（它放过的每一处、修改一起走）。 */
  async function deleteFrom(key: string, at: Place, name: string, opts: { withNotes?: boolean } = {}): Promise<void> {
    writable('删除')
    const ref = fileRefOf(key)
    if (!ref) throw new Error('认不出这一行是什么文件')
    const snapshot = snapshotOf()
    const scenes = new Set<string>([at.scene])
    if (ref.kind === 'source') for (const p of fileFacts(d.raw.value, ref).everywhere) scenes.add(p.scene)
    try {
      // 一份文件里好几张底图、或者这份文件还当着数据：删这一行只拿掉这一张，不动别的底图和地点
      const one = partOf(ref, at)
      const next = one ? dropBase(d.raw.value, one, itemsOf) : deleteFile(d.raw.value, ref, at)
      const settled = await d.settle(settleGone(d.raw.value, next as Record<string, unknown>, opts), [...scenes])
      d.write(() => settled)
    } catch (e) { d.write(() => snapshot); throw e }
    undo(`已删除「${name}」`, snapshot)
  }

  /** 彻底删掉一张表（同一份文件里的几张一起）：笔记里放着它的那一块、别的表指着它的列一起去掉，笔记里写的字不动。 */
  async function deleteTable(source: string, name: string, opts: { withNotes?: boolean } = {}): Promise<void> {
    writable('删除')
    const snapshot = snapshotOf(), next = removeTable(d.raw.value, source)
    try {
      const settled = await d.settle(settleGone(d.raw.value, next, opts), [])
      d.write(() => settled)
    } catch (e) { d.write(() => snapshot); throw e }
    undo(`已删除「${name}」`, snapshot)
  }

  // ───────── 换成别的文件 ─────────
  let draftSeq = 0
  interface Draft extends ReplaceDraft {
    ref: FileRef; at: Place; items: string[]
    /** 换底图：旧的那一张、新的用哪一张、比过内容是不是同一张图。 */
    base?: { part: BasePart | null; item: string; same: boolean }
    /** 换数据：对号用的事实。 */
    old?: ItemFacts[]; neu?: ItemFacts[]
    /** 新文件带上旧资料以后的来源记录（对得上才带）。 */
    docs?: SourceDoc[]
  }
  const drafts = new Map<number, Draft>()

  const roundBox = (a: readonly number[]): string => a.slice(0, 4).map((n) => Math.round(n * 1000) / 1000).join(',')
  /** 一份文件每个数据子层的对象事实（对号用，整层读出来比）。 */
  async function factsOfItems(l: LoadedSource, reader: string, doc: SourceDoc): Promise<ItemFacts[]> {
    const out: ItemFacts[] = []
    for (const it of l.items.filter((x) => x.what === 'thing')) {
      const full = await d.svc()!.withItem(l, it.key), field = nameFieldOf(doc, it), stable = !!readerSpec(reader).stableIds || it.detail.idStable === true || (typeof it.detail.list === 'string' && it.detail.idSource === 'id') // 登记过的列表，编号就是身份
      const objects = (full.objects.get(it.key) ?? []).map((o): ObjectFact => objectFact(o, field, stable))
      const pts = objects.flatMap((o) => (o.at ? [o.at] : []))
      out.push({ key: it.key, kind: it.kind, objects, size: pts.length ? roundBox([Math.min(...pts.map((x) => x[0])), Math.min(...pts.map((x) => x[1])), Math.max(...pts.map((x) => x[0])), Math.max(...pts.map((x) => x[1]))]) : null })
    }
    return out
  }
  /** 旧文件附带的附属资料对新文件重新核对：对得上的那几份带过去，对不上的说明，不硬挂。 */
  async function carryRecords(old: SourceDoc, doc: SourceDoc, a: ImportAnalysis): Promise<{ doc: SourceDoc; loaded: LoadedSource; note?: string }> {
    const loaded = a.loaded[doc.id]!, keep: SourceDoc['files'] = []
    const names: string[] = [], lostNames: string[] = []
    for (const f of old.files.filter((x) => x.path !== old.entry && /\.(json|csv|tsv|psv)$/i.test(x.path) && !doc.files.some((y) => y.path === x.path))) {
      const bytes = await d.assetBytes(f.asset)
      if (!/\.json$/i.test(f.path)) { if (bytes) keep.push(f); continue } // 分隔表：下面核对得上才留
      let raw: unknown
      try { raw = bytes ? JSON.parse(new TextDecoder().decode(bytes)) : null } catch { raw = null } // 不是 JSON：不是附属资料
      if (recordLists(raw).tables.length) keep.push(f)
    }
    if (!keep.length) return { doc, loaded }
    const next: SourceDoc = { ...doc, files: [...doc.files, ...keep], deps: [...doc.deps, ...keep.map((f) => f.path)] }
    const got = await d.svc()!.open(next, [next], { build: true, ...(a.hints?.[doc.id] ? { hints: a.hints[doc.id]! } : {}) })
    const used = new Set(got.items.flatMap((i) => (Array.isArray(i.detail.records) ? i.detail.records as string[] : [])).map((x) => x.split(' · ')[0]!))
    for (const f of keep) (used.has(f.name) ? names : lostNames).push(f.name)
    const note = [names.length ? `「${names.join('」「')}」里的资料也对得上，跟着带过来` : '', lostNames.length ? `「${lostNames.join('」「')}」和新文件对不上，没有带过来` : ''].filter(Boolean).join('；')
    if (!lostNames.length) return { doc: next, loaded: got, note }
    if (!names.length) return { doc, loaded, note }
    const only: SourceDoc = { ...doc, files: [...doc.files, ...keep.filter((f) => used.has(f.name))], deps: [...doc.deps, ...keep.filter((f) => used.has(f.name)).map((f) => f.path)] }
    return { doc: only, loaded: await d.svc()!.open(only, [only], { build: true, ...(a.hints?.[doc.id] ? { hints: a.hints[doc.id]! } : {}) }), note }
  }

  /**
   * 换文件第一步：把新文件读进来（只读，不写存档），对号，交给确认窗。from = 选的文件，或者已经读好的一份（在线地址）。
   *   数据文件：按对象身份对号（file-replace.ts）；底图：图片、瓦片包、链接都收，链接换成本地的先比内容，是同一张图才把链接留作备用。
   */
  async function prepareReplace(key: string, at: Place, from: File | ImportAnalysis, oldName: string): Promise<ReplaceDraft> {
    writable('换文件')
    const ref = fileRefOf(key)
    if (!ref) throw new Error('认不出这一行是什么文件')
    const a = from instanceof File ? await d.importApi.analyzeFiles([{ path: from.name, file: from }]) : from
    const id = ++draftSeq, fileName = from instanceof File ? from.name : a.docs.find((x) => !x.parent)?.name ?? '新底图'
    try {
      if (ref.kind === 'layer') throw new Error('旧版导入或手画的数据不能换文件')
      if (ref.kind !== 'source' || sourceUse(ref)?.as === 'base') {
        const part = ref.kind === 'source' && at.level ? basePartsOn(d.sources(), at.scene, at.level, itemsOf).find((p) => p.source.id === ref.source && (ref.item === undefined || p.item === ref.item)) ?? null : null
        const top = a.docs.filter((x) => !x.parent), tiled = (ref.kind === 'source' || ref.kind === 'base') && at.level ? top.find((x) => sourceCan(a, x).base === 'tiles' && !sourceCan(a, x).data) : undefined
        if (tiled) {
          const it = basesIn(a.loaded[tiled.id]!.items)[0]!
          if (!drawable(it)) throw new Error(`「${fileName}」里是矢量瓦片，这个版本还不能当底图画`)
          // 只有「链接换成本地」要比：两份抽几块比内容，一致才留作备用；比不了或不一致就是单纯换掉
          const was = part && baseItemOf(baseKey(part.source.id, part.item, d.loadedSources().get(part.source.id)?.items ?? []), d.loadedSources().get(part.source.id)?.items)
          const links = !!was?.detail.service, local = !it.detail.service
          let same = false
          if (part && links && local) {
            const p = tileRefOf(part.source, was!), q = tileRefOf(tiled, it)
            const r = p && q ? await d.svc()!.reader().sameTiles(a.files, [p, q]).catch(() => null) : null
            same = !!r?.ok
          }
          const note = !links || !local ? '' : same ? '和原来的链接比过内容，是同一张图：以后显示本地这份，链接留作备用（本地没有的地方、放大超过本地级别时再联网取）' : '没能证明和原来的链接是同一张图（对不上，或者现在取不到链接的内容）：直接换掉，链接不留'
          const draft: Draft = { id, kind: 'image', analysis: a, fileName, oldName, newName: fileName, plan: null, decisions: {}, size: null, coordsChanged: false, ref, at, items: [], base: { part, item: it.key, same }, swap: { to: local ? fileName : shownUrl((it.detail.service as TileService).tiles[0] ?? fileName), online: !local, kept: same }, ...(note ? { note } : {}) }
          drafts.set(id, draft)
          return draft
        }
        const img = imagesOf(a)[0]
        if (!img) { const st = a.states[0]; throw new Error(st && !st.read.ok ? `「${fileName}」${st.read.reason}` : `「${fileName}」不是能当底图显示的图片或图片瓦片`) }
        const sc = d.sceneOrThrow(at.scene)
        const draft: Draft = { swap: { to: fileName, online: false, kept: false }, id, kind: 'image', analysis: a, fileName, oldName, newName: fileName, plan: null, decisions: {}, size: { from: sc.width && sc.height ? { width: sc.width, height: sc.height } : null, to: { width: img.image.width, height: img.image.height } }, coordsChanged: false, ref, at, items: [] }
        drafts.set(id, draft)
        return draft
      }
      const top = a.docs.filter((x) => !x.parent)
      if (top.length !== 1) throw new Error(`这次选的文件读出了 ${top.length} 份，一次只能换成一份文件`)
      const can = sourceCan(a, top[0]!)
      if ((can.image && !can.data) || can.scene || can.article || !can.data) throw new Error(`「${fileName}」是底图、场景或日志，不能换成数据文件`)
      const old = d.sources().find((s) => s.id === ref.source)!, use = sourceUse(ref)!
      const carried = await carryRecords(old, top[0]!, a)
      const neu = await factsOfItems(carried.loaded, top[0]!.reader, top[0]!)
      // 旧文件的内容读不出来（缓存没了、原件不在）：没有东西可比，一个都不自动接
      let was: ItemFacts[] | null = null
      const oldLoaded = d.loadedSources().get(old.id)
      if (oldLoaded) { try { was = await factsOfItems(oldLoaded, old.reader, old) } catch (e) { console.warn('[trpg-assistant] 换文件：旧文件的内容读不出来，一个都不自动接', e) } }
      const nameOfOld = (item: string, oid: string): string | undefined => was?.find((x) => x.key === item)?.objects.find((x) => x.id === oid)?.name
      const held = heldObjects(d.raw.value, old, use, nameOfOld)
      const hash = (s: SourceDoc): string | undefined => s.files.find((f) => f.path === s.entry)?.hash
      const plan = planReplace(held, was, neu, !!hash(old) && hash(old) === hash(top[0]!) && old.reader === top[0]!.reader)
      const draft: Draft = { id, kind: 'data', analysis: a, fileName, oldName, newName: fileName, plan, decisions: defaultDecisions(plan), size: null, coordsChanged: plan.resized.length > 0, ref, at, items: neu.map((x) => x.key), ...(was ? { old: was } : {}), neu, docs: a.docs.map((x) => (x.id === top[0]!.id ? carried.doc : x)), ...(carried.note ? { note: carried.note } : {}) }
      drafts.set(id, draft)
      return draft
    } catch (e) { await d.importApi.discardAnalysis(a).catch((err: unknown) => console.warn('[trpg-assistant] 清理没用上的文件没成功', err)); throw e }
  }
  const drawable = (it: { detail: Record<string, unknown> }): boolean => !!it.detail.service || Number((it.detail.header as { tileType?: number } | undefined)?.tileType) >= 2
  const sourceUse = (ref: { source: string; use: string }) => d.sources().find((s) => s.id === ref.source)?.uses.find((u) => useKeyOf(u) === ref.use)

  /** 换文件第二步：写入（一次写入，一步撤销）。失败 = 地图退回、原件清掉、窗口不关（再点就是重试）。 */
  async function commitReplace(draftId: number, decisions: Decisions): Promise<void> {
    writable('换文件')
    const dr = drafts.get(draftId)
    if (!dr) throw new Error('这次换文件已经取消了')
    const snapshot = snapshotOf()
    const ref = dr.ref
    let moved: { keys: KeyPair[]; layers: KeyPair[] } | null = null
    // 两项接到同一个对象这类选择问题：还没动地图，说清楚让用户改，读好的新文件留着
    const carried = dr.kind === 'data' ? carryOver(d.sources().find((s) => ref.kind === 'source' && s.id === ref.source) ?? {}, dr.plan!, decisions, (item) => new Set(dr.neu!.find((x) => x.key === item)?.objects.map((o) => o.id) ?? []), (item, oid) => dr.old?.find((x) => x.key === item)?.objects.find((o) => o.id === oid), () => `lost:${docId()}`) : null
    try {
      if (dr.base) await commitBase(dr)
      else if (dr.kind === 'image') {
        const vid = versionIdOf(d.raw.value, ref, dr.at)
        const t: PlaceFileTarget = ref.kind === 'player' ? { scene: dr.at.scene, level: dr.at.level, as: 'player', ...(ref.version ? { version: ref.version } : {}) }
          : vid ? { scene: dr.at.scene, level: dr.at.level, as: 'base', version: vid }
            : { scene: dr.at.scene, level: dr.at.level, as: 'base' }
        await d.importApi.placeAnalyzedImage(dr.analysis, dr.fileName, t)
      } else {
        if (ref.kind !== 'source') throw new Error('这一行不能换数据文件')
        const docs = (dr.docs ?? dr.analysis.docs).map((x) => ({ ...x, uses: [] })) as SourceDoc[]
        const r = replaceData(d.raw.value, ref, docs, carried!, dr.items)
        // 地点文件附带的那张表换了内容：缓存按新内容先建好再写，不留到打开时才说要重新读取
        const was = new Map(d.sources().map((x) => [x.id, x])), now = readSources(r.map).sources
        for (const x of now) { const o = was.get(x.id); if (o && JSON.stringify(o.files) !== JSON.stringify(x.files)) { const hint = await pageHint(x, async (path) => { const f = x.files.find((y) => y.path === path), b = f ? await d.assetBytes(f.asset) : null; return b ? new Blob([b as BlobPart], { type: f!.mime }) : null }); await d.svc()!.open(x, now, { build: true, ...(hint ? { hints: hint } : {}) }) } }
        d.write(() => r.map)
        moved = r
        d.rekeyLocal(r.keys, r.layers)
      }
    } catch (e) {
      d.write(() => snapshot)
      await d.importApi.discardAnalysis(dr.analysis).catch((err: unknown) => console.warn('[trpg-assistant] 清理没用上的文件没成功', err))
      throw e
    }
    drafts.delete(draftId)
    void d.ensureSources(dr.at.scene)
    const back = (p: KeyPair[]): KeyPair[] => p.map(([a, b]): KeyPair => [b, a])
    undo(`已把「${dr.oldName}」换成「${dr.newName}」（${place(dr.at)}）`, snapshot, moved ? () => d.rekeyLocal(back(moved!.keys), back(moved!.layers)) : undefined)
  }
  /** 换成一张瓦片底图（本地或链接）：地图空间不动；旧的那张按比对结果留作备用或拿掉，同一份文件里的别的底图、地点都不动。 */
  async function commitBase(dr: Draft): Promise<void> {
    const { part, item, same } = dr.base!, a = dr.analysis, src = a.docs.find((x) => !x.parent)!, level = dr.at.level!
    const items = (s: SourceDoc): string | readonly string[] => (s.id === src.id ? basesIn(a.loaded[src.id]!.items).map((i) => i.key) : itemsOf(s))
    if (part) {
      // 换回来的正好是它原来的备用（同一条链接）：直接把那一张恢复成正常底图，不另加一份
      const url = (l: LoadedSource | undefined, i: string): string => JSON.stringify(((l?.items.find((x) => x.key === i)?.detail.service as { tiles?: string[] } | undefined)?.tiles) ?? null)
      const spare = basePartsOn(d.sources(), dr.at.scene, level, itemsOf).find((p) => p.backupOf === part.key && url(d.loadedSources().get(p.source.id), p.item) !== 'null' && url(d.loadedSources().get(p.source.id), p.item) === url(a.loaded[src.id], item))
      if (spare) {
        d.write((map) => replaceBase(map, part, { source: spare.source.id, item: spare.item }, false, itemsOf) as Record<string, unknown>)
        await d.importApi.discardAnalysis(a)
        return
      }
    } else {
      // 原来是图片底图：先拿掉，再放瓦片（没有配准的按瓦片的范围放进现有尺寸里）
      const next = removeFile(d.raw.value, dr.ref, dr.at)
      const settled = await d.settle(next as Record<string, unknown>, [dr.at.scene])
      d.write(() => settled)
    }
    await d.importApi.placePlan(a, { atlases: [], maps: [], levels: [], puts: [{ source: src.id, as: 'base', map: { id: dr.at.scene }, level: { id: level }, ...(basesIn(a.loaded[src.id]!.items).length > 1 ? { item } : {}) }] }, { open: false })
    if (part) d.write((map) => replaceBase(map, part, { source: src.id, item }, same, items) as Record<string, unknown>)
  }
  /** 不换掉旧的：把新文件同时放到这一处（两份都留）。数据 = 再挂一份；图片 = 加成新版本（整图共用 = 新楼层）。 */
  async function commitAlso(draftId: number): Promise<void> {
    writable('放置文件')
    const dr = drafts.get(draftId)
    if (!dr) throw new Error('这次换文件已经取消了')
    const snapshot = snapshotOf()
    try {
      if (dr.kind === 'data') {
        const top = dr.analysis.docs.filter((x) => !x.parent)
        await d.importApi.placePlan(dr.analysis, { atlases: [], maps: [], levels: [], puts: top.map((t) => ({ source: t.id, as: 'data' as const, map: { id: dr.at.scene }, level: dr.at.level ? { id: dr.at.level } : null })) }, { open: false })
      } else {
        await d.importApi.placeAnalyzedImage(dr.analysis, dr.fileName, dr.at.level ? { scene: dr.at.scene, level: dr.at.level, as: 'version' } : { scene: dr.at.scene, level: null, as: 'add' })
      }
    } catch (e) {
      d.write(() => snapshot)
      await d.importApi.discardAnalysis(dr.analysis).catch((err: unknown) => console.warn('[trpg-assistant] 清理没用上的文件没成功', err))
      throw e
    }
    drafts.delete(draftId)
    void d.ensureSources(dr.at.scene)
    undo(`已把「${dr.newName}」同时放到「${place(dr.at)}」`, snapshot)
  }
  /** 取消换文件：这一批新存的原件清掉，什么都不留。 */
  async function cancelReplace(draftId: number): Promise<void> {
    const dr = drafts.get(draftId)
    if (!dr) return
    drafts.delete(draftId)
    await d.importApi.discardAnalysis(dr.analysis)
  }

  // ───────── 对齐位置 ─────────
  const alignPreview = d.preview
  /** 这一层现在的对齐、受影响的数据、场景尺寸。 */
  function alignInfo(scene: string, levelId: string): { georef: Georef | null; size: { width: number; height: number } | null; layers: Array<{ id: string; name: string; coords: 'data' | 'pixel' }>; levelName: string; sceneName: string } {
    const sc = d.sceneOrThrow(scene)
    const lv = levelsOf(sc).find((l) => l._id === levelId)
    if (!lv) throw new Error('这一层不存在')
    const layers = d.allLayers.value.filter((l) => l.scene === scene && (l.level === levelId || !l.level) && l.caps?.coords).map((l) => ({ id: l.id, name: l.name, coords: l.space === 'px' ? 'pixel' as const : 'data' as const }))
    return { georef: readGeoref(pluginFlags(lv).georef), size: sc.width && sc.height ? { width: sc.width, height: sc.height } : null, layers, levelName: lv.name ?? '', sceneName: sc.name }
  }
  const dataExtentOf = (layerIds: readonly string[]) => d.dataExtent(layerIds)

  type AlignInput =
    | { method: 'range'; data: DataRect; px: PxRect; yDown: boolean; crs?: string }
    | { method: 'points'; pairs: ReadonlyArray<{ px: { x: number; y: number }; data: { x: number; y: number } }>; crs?: string }
  /** 算出这次对齐的配准（预览和真应用是同一次计算；不对就抛原因）。points 同时交回每个点的误差。 */
  function alignResult(i: AlignInput): { georef: Georef; residuals: number[] } {
    if (i.method === 'range') return { georef: georefFromRanges(i.data, i.px, i.yDown, i.crs), residuals: [] }
    return georefFromPoints(i.pairs, i.crs)
  }
  /** 应用对齐：替换现有的（按原始坐标重算，不在原来的基础上再缩放）；一次写入，一步撤销。 */
  async function applyAlign(scene: string, levelId: string, i: AlignInput): Promise<void> {
    writable('对齐位置')
    const { georef } = alignResult(i)
    const snapshot = snapshotOf()
    const info = alignInfo(scene, levelId)
    try { await d.setLevelGeoref(scene, levelId, georef) } catch (e) { d.write(() => snapshot); throw e }
    alignPreview.value = null
    const n = info.layers.filter((l) => l.coords === 'data').length
    undo(`已对齐「${info.levelName}」，${n} 份数据已按新位置显示`, snapshot)
  }
  /** 直接按底图位置：只改选中的这一份数据（其他数据不动）。 */
  function applyPixel(scene: string, levelId: string, layerId: string): void {
    writable('对齐位置')
    const snapshot = snapshotOf()
    const name = alignInfo(scene, levelId).layers.find((l) => l.id === layerId)?.name ?? '这份数据'
    d.setSpatial([layerId], { coords: 'pixel' })
    undo(`已让「${name}」直接按底图位置显示`, snapshot)
  }
  /** 清除对齐：数据回到对不上的状态，数据本身不删。 */
  async function clearAlign(scene: string, levelId: string): Promise<void> {
    writable('清除对齐')
    const snapshot = snapshotOf()
    const info = alignInfo(scene, levelId)
    try { await d.setLevelGeoref(scene, levelId, null) } catch (e) { d.write(() => snapshot); throw e }
    alignPreview.value = null
    undo(`已清除「${info.levelName}」的对齐`, snapshot)
  }
  const setAlignPreview = (p: { scene: string; level: string; georef: Georef | null } | null): void => { alignPreview.value = p }
  /** 预览用：把一层的配准换成预览里的那一份（当前层的 computed 用）。 */
  function withPreview(scene: string, lv: LevelData | null): LevelData | null {
    const p = alignPreview.value
    if (!p || !lv || p.scene !== scene || p.level !== lv._id) return lv
    const flags = isObject(lv.flags) ? lv.flags : {}
    const mine: Doc = { ...(isObject(flags[MAP_FLAG]) ? flags[MAP_FLAG] as Doc : {}) }
    if (p.georef) mine.georef = p.georef; else delete mine.georef
    return { ...lv, flags: { ...flags, [MAP_FLAG]: mine } } as LevelData
  }


  // ───────── 位置修复（执行规划 §2.3 C）：以前导入时被「数据范围」覆盖了底图位置的图，按底图自己的位置重新算 ─────────
  //   只在能证明的情况下提：这一层的配准来源是 data-extent（插件按数据范围算的，不是作者 / 用户给的），而这一层有瓦片 / 栅格底图，底图头里有可靠范围。
  //   用户手动对齐过的（来源是别的）不碰。有手画的像素对象 / 队伍放在这张图上时，位置没法随框架无损搬，保持现值、说明原因，不擅自挪。
  //   先试算（repairPlan，不写），用户在确认窗里看到前后差别，确认后 applyRepair 一次写入、整块快照可撤销、失败整体退回；修好后来源变成 tiles，重复执行不会再平移。
  interface RepairPlan {
    scene: string; level: string; sceneName: string; levelName: string
    before: { size: { width: number; height: number } | null; georef: Georef | null }
    after: { size: { width: number; height: number }; georef: Georef }
    /** 随坐标自动落到新位置的数据层数（经纬度 / 投影坐标的数据，原始坐标不改）。 */
    dataLayers: number
    /** 手画 / 像素坐标的层（位置没法无损随框架搬）。 */
    pixelLayers: Array<{ id: string; name: string; count: number }>
    partyHere: boolean
    /** 不能修的原因；能 = null。 */
    blocker: string | null
  }
  /** 一组底图来源按各自头里的范围算出的场景大小和配准（和导入落地同一个算法；有来源还没读到 = null）。 */
  function frameOfSources(ids: readonly string[], size?: { width: number; height: number }): ReturnType<typeof tileLevelFrame> {
    const loaded: Record<string, LoadedSource> = {}, facts: Record<string, unknown> = {}
    for (const id of ids) { const l = d.loadedSources().get(id); if (!l) return null; loaded[id] = l; const tile = tileFactOf(l.items); if (tile) facts[id] = { tile } }
    return tileLevelFrame({ loaded, facts } as unknown as ImportAnalysis, { bases: [...ids] }, size)
  }
  function repairPlan(scene: string, levelId: string): RepairPlan | null {
    const sc = d.sceneOrThrow(scene)
    const lv = levelsOf(sc).find((l) => l._id === levelId)
    if (!lv) return null
    const g = readGeoref(pluginFlags(lv).georef)
    if (!g || g.source !== 'data-extent') return null
    const bases = basesOn(scene, levelId)
    if (!bases.length) return null
    const f = frameOfSources(bases.map((s) => s.id))
    if (!f?.georef) return null
    const cur = sc.width && sc.height ? { width: sc.width, height: sc.height } : null
    const size = levelsOf(sc).length > 1 && cur ? { width: Math.max(f.width, cur.width), height: Math.max(f.height, cur.height) } : { width: f.width, height: f.height }
    const mine = d.allLayers.value.filter((l) => l.scene === scene && (l.level === levelId || !l.level))
    const pixelLayers = mine.filter((l) => l.space === 'px' && l.features.some((x) => x.geometry)).map((l) => ({ id: l.id, name: l.name, count: l.features.filter((x) => x.geometry).length }))
    const partyHere = d.partyOn(scene, levelId)
    const blocker = pixelLayers.length ? `这一层有 ${pixelLayers.length} 份按像素位置放的内容（${pixelLayers.map((x) => `「${x.name}」${x.count} 个`).join('、')}），改框架会让它们离开原来的地方，所以这次不自动修；位置保持现状` : partyHere ? '队伍现在放在这张图上，改框架会让队伍落到别的位置；请先把队伍清除再修复，位置保持现状' : null
    return { scene, level: levelId, sceneName: sc.name, levelName: lv.name ?? '', before: { size: cur, georef: g }, after: { size, georef: f.georef }, dataLayers: mine.filter((l) => l.space !== 'px' && l.caps?.coords).length, pixelLayers, partyHere, blocker }
  }
  async function applyRepair(scene: string, levelId: string): Promise<void> {
    writable('修复位置')
    const plan = repairPlan(scene, levelId)
    if (!plan) throw new Error('这一层现在不需要修复（位置依据已经变了），没有改动')
    if (plan.blocker) throw new Error(plan.blocker)
    const snapshot = snapshotOf()
    try { await d.setSceneFrame(scene, levelId, plan.after.size, plan.after.georef) } catch (e) { d.write(() => snapshot); throw e }
    void d.ensureSources(scene)
    undo(`已按底图重新定位「${plan.levelName || plan.sceneName}」，${plan.dataLayers} 份数据跟着换到新位置`, snapshot)
  }

  // ───────── 同一层的几份瓦片 / 视频底图（5B0，设计 §4.3 / §4.4）：重叠顺序、拆开、并入、旧数据改当底图。一次写入，6 秒可撤销（整块原样换回） ─────────
  /** 一份来源有哪几个底图子层；目录还没读时看存档里记过的，都没有就按格式定死的名字。 */
  function itemsOf(s: SourceDoc): string | readonly string[] {
    const own = basesIn(d.loadedSources().get(s.id)?.items ?? []).map((i) => i.key)
    if (own.length) return own
    const noted = [...new Set(s.uses.flatMap((u) => (u.as === 'base' ? Object.keys(u.view ?? {}) : [])))]
    return noted.length ? noted : readerSpec(s.reader).fixedItems?.[0] ?? 'tiles'
  }
  /** 这一层现在的底图，按重叠顺序（最上面在前）。 */
  const basesOn = (scene: string, level: string): SourceDoc[] => orderedBases(d.sources(), scene, level, itemsOf)
  const partsOn = (scene: string, level: string): BasePart[] => basePartsOn(d.sources(), scene, level, itemsOf)
  /** 一份服务说明里有好几张底图（WMTS、样式文件）、这一层只画其中一张：能换成哪几张。作者写好上下叠着的（uMap）不是几选一，不列。 */
  function basePicks(scene: string, level: string, source: string): Array<{ item: string; name: string; on: boolean }> {
    const all = basesIn(d.loadedSources().get(source)?.items ?? []), now = partsOn(scene, level).filter((p) => p.source.id === source)
    return all.length < 2 || all.some((i) => typeof i.detail.baseOrder === 'number') ? [] : all.map((i) => ({ item: i.key, name: i.name, on: now.some((p) => p.item === i.key) }))
  }
  async function pickBase(scene: string, level: string, source: string, item: string): Promise<void> {
    writable('换这一层画的底图')
    const now = partsOn(scene, level).find((p) => p.source.id === source), name = d.loadedSources().get(source)?.items.find((i) => i.key === item)?.name ?? item
    if (!now || now.item === item) return
    const snapshot = snapshotOf(), hide = { removed: true, purged: true, order: undefined }
    d.write((map) => patchBase(patchBase(map, { ...now, item }, { removed: undefined, purged: undefined, ...(now.order !== undefined ? { order: now.order } : {}) }), now, hide) as Record<string, unknown>)
    undo(`这一层改画「${name}」`, snapshot)
  }
  async function reorderBases(scene: string, level: string, order: readonly string[]): Promise<void> {
    writable('调整底图顺序')
    const snapshot = snapshotOf()
    d.write(() => setBaseOrder(snapshot, scene, level, order, itemsOf) as Record<string, unknown>)
    undo('已调整底图顺序', snapshot)
  }
  /** 把一层没有位置依据时按它的底图头补上：场景大小只增不减（不动别的层和内容）；已经有配准（含手调）的不碰，修复走位置修复预览。 */
  async function settleFrame(scene: string, level: string): Promise<void> {
    const sc = d.sceneOrThrow(scene)
    const lv = levelsOf(sc).find((l) => l._id === level)
    if (!lv || readGeoref(pluginFlags(lv).georef) || backgroundOf(lv)) return
    // 图已经有尺寸：不改，范围居中放进去
    const f = frameOfSources(basesOn(scene, level).map((s) => s.id), sc.width && sc.height ? { width: sc.width, height: sc.height } : undefined)
    if (!f?.georef) return
    await d.setSceneFrame(scene, level, { width: f.width, height: f.height }, f.georef)
  }
  /** 拆开：这一份放到这张图的新一层（层名 = 文件名），原来那一层留下其余的。新一层沿用原来那一层的位置依据（同一张图里各层位置对得上）；原来没有就按这一份自己的头算。 */
  async function splitBase(scene: string, level: string, source: string, name: string): Promise<string> {
    writable('拆开底图组合')
    const snapshot = snapshotOf()
    try {
      const from = readGeoref(pluginFlags(levelsOf(d.sceneOrThrow(scene)).find((l) => l._id === level) ?? ({} as LevelData)).georef)
      const created = await d.addLevel(scene)
      const stem = name.replace(/\.[^.]+$/, '').trim()
      if (stem) await d.renameLevel(scene, created, stem)
      const next = moveBase(d.raw.value, source, { scene, level }, { scene, level: created }, itemsOf)
      d.write(() => next as Record<string, unknown>)
      if (from) await d.setLevelGeoref(scene, created, from)
      else await settleFrame(scene, created)
      undo(`已拆开「${name}」，放成这张图的新一层`, snapshot)
      return created
    } catch (e) { d.write(() => snapshot); throw e }
  }
  /** 并入：这一份换到另一层（排在最下面），腾空的那一层去掉。 */
  async function joinBase(scene: string, from: string, to: string, source: string, name: string): Promise<void> {
    writable('组合底图')
    const snapshot = snapshotOf()
    try {
      const n = partsOn(scene, to).filter((p) => !p.backupOf).length
      const next = moveBase(d.raw.value, source, { scene, level: from }, { scene, level: to }, itemsOf, n)
      d.write(() => next as Record<string, unknown>)
      // 原来那一层腾空了（没有底图、没有数据）就去掉；还有别的内容就留着
      if (!levelLeftovers(d.raw.value, scene, from).length) await d.removeLevel(scene, from)
    } catch (e) { d.write(() => snapshot); throw e }
    undo(`已把「${name}」和这一层的底图组合`, snapshot)
  }
  /**
   * 补上图标文件（5A §4A 图标列统计「N 个找不到」→ [补上图标文件…]）：把用户挑的图片放进这份数据的原件表和依赖里，图标列写的相对路径就找得到了。
   * 对应：先按完整路径（来源目录 + 相对路径）对，再按路径结尾对（选了整个文件夹），最后按文件名对（只在没有第二个同名的缺口时）；对不上的不收（不留孤件）。
   * 一次写入，可撤销；写入失败 = 地图退回、这次新存的原件字节清掉。交回收进来几个、哪些写法还是找不到。
   */
  async function attachFiles(sourceId: string, picked: ReadonlyArray<{ path: string; file: File }>, hrefs: readonly string[]): Promise<{ added: number; stillMissing: string[] }> {
    writable('补上图标文件')
    const s = d.sources().find((x) => x.id === sourceId)
    const svc = d.svc()
    if (!s || !svc) throw new Error('找不到这份数据的来源')
    const dir = s.entry.split('/').slice(0, -1).join('/')
    const want = [...new Set(hrefs)].map((href) => ({ href, path: iconPathOf(dir, href) }))
    const have = new Set(s.files.map((f) => f.path.toLowerCase()))
    const take = new Map<string, { path: string; file: File }>()
    // 对法见 matchAttachments：三级各自验证缺口和候选都只对上一个，和挑文件的先后无关
    for (const [pi, wi] of matchAttachments(want.map((w) => w.path), picked.map((p) => p.path))) {
      const w = want[wi]
      if (!have.has(w.path.toLowerCase())) take.set(w.path, { path: w.path, file: picked[pi].file })
    }
    const left = (): string[] => want.filter((w) => !have.has(w.path.toLowerCase()) && !take.has(w.path)).map((w) => w.href)
    if (!take.size) return { added: 0, stillMissing: left() }
    const snapshot = snapshotOf()
    const { files, added } = await svc.reader().ingest([...take.values()])
    try {
      const next = patchSource(d.raw.value, sourceId, (x) => ({
        ...x,
        files: [...x.files, ...files.filter((f) => !x.files.some((y) => y.path === f.path))],
        deps: [...x.deps, ...files.map((f) => f.path).filter((p) => p !== x.entry && !x.deps.includes(p))],
      }))
      d.write(() => next as Record<string, unknown>)
    } catch (e) {
      d.write(() => snapshot)
      await deleteUnreferencedBlobs(useAppStore().svc().db, added).catch((u: unknown) => console.warn('[trpg-assistant] 补图标失败后清理新存的原件没成功', u))
      throw e
    }
    undo(`已补上 ${files.length} 个图标文件`, snapshot)
    return { added: files.length, stillMissing: left() }
  }
  /**
   * 一个文件里有好几张栅格（GeoPackage 栅格表）时，这一层画哪一张：选中的目录项记在这一层的底图用途上（part；第一张 = 不记）。
   * 位置跟着换：这一层的位置依据是自动来的（GDAL 读出的 / 瓦片头 / 数据范围）才按新表自己的尺寸和地理变换重算（场景大小只增不减）；用户手动对齐过的不碰。一次写入，可撤销。
   */
  async function setBaseItem(scene: string, level: string, source: string, item: string, name: string): Promise<void> {
    writable('换这一层画的栅格')
    const s = d.sources().find((x) => x.id === source)
    const it = d.loadedSources().get(source)?.items.find((i) => i.key === item && i.kind === 'raster')
    if (!s || !it) throw new Error('这个文件里没有这张栅格（可能还没读取，先打开一次文件）')
    const cur = s.uses.find((u) => u.as === 'base' && u.scene === scene && u.level === level)
    if (!cur) throw new Error(`「${s.name}」不是这一层的底图`)
    if ((cur.part ?? 'raster') === item) return
    const snapshot = snapshotOf()
    try {
      const next = patchSource(d.raw.value, source, (x) => ({ ...x, uses: x.uses.map((u) => { if (useKeyOf(u) !== useKeyOf(cur)) return u; const { part: _drop, ...rest } = u; return item === 'raster' ? rest : { ...rest, part: item } }) }))
      d.write(() => next as Record<string, unknown>)
      const gi = it.detail as { size?: number[]; geoTransform?: unknown; coordinateSystem?: { wkt?: string } }
      const g = georefFromGdal(gi.geoTransform, gi.coordinateSystem?.wkt)
      const sc = d.sceneOrThrow(scene)
      const lv = levelsOf(sc).find((l) => l._id === level)
      const old = lv ? readGeoref(pluginFlags(lv).georef) : null
      const auto = !old || AUTO_GEOREFS.includes(String(old.source))
      if (g && gi.size?.[0] && gi.size?.[1] && auto) await d.setSceneFrame(scene, level, { width: Math.max(gi.size[0], sc.width ?? 0), height: Math.max(gi.size[1], sc.height ?? 0) }, g)
    } catch (e) { d.write(() => snapshot); throw e }
    void d.ensureSources(scene)
    undo(`这一层改画「${name}」`, snapshot)
  }
  /** 旧数据里误挂成「数据 · 瓦片」的：就地改成这一层的底图用途（修改、引用、原件都不动），不用重导。 */
  async function adoptAsBase(source: string, at: { scene: string; level: string }, name: string): Promise<void> {
    writable('改当底图')
    const snapshot = snapshotOf()
    const n = baseUsesOn(d.sources(), at.scene, at.level).length
    try {
      d.write(() => dataUseToBase(snapshot, source, at, itemsOf, n > 0 ? n : undefined) as Record<string, unknown>)
      await settleFrame(at.scene, at.level) // 这一层原来没有位置依据：按这份底图的头补上
    } catch (e) { d.write(() => snapshot); throw e }
    undo(`已把「${name}」改成这一层的底图`, snapshot)
  }

  return { attachFiles, setBaseItem, repairPlan, applyRepair, blockerOf, putTo, rowKindOfKey, removeBlockerOf, factsOf, removeFrom, deleteFrom, deleteTable, prepareReplace, commitReplace, commitAlso, cancelReplace, alignPreview, alignInfo, alignResult, applyAlign, applyPixel, clearAlign, setAlignPreview, withPreview, dataExtentOf, placeTextOf: place, basesOn, basePartsOn: partsOn, basePicks, pickBase, reorderBases, splitBase, joinBase, adoptAsBase }
}
