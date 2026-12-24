// 地图 store 的笔记段（UNIT 7；整改时从 stores/map.ts 拆出来，执行文档 P8-U7_笔记关联 §1）：存放处 C = map.journal[]（官方 JournalEntry）+ 笔记文件夹，
// 加上参考图（ref-images.ts：要素 properties.images / 地图 Scene flags / 没挂接的笔记自己）。只在 useMapStore 的 setup 里调用一次，交回的动作并进 map store。
import { computed, shallowRef, type ComputedRef } from 'vue'
import { sceneRectOf } from '../core/map/scene-frame'
import { MAP_FLAG, emptyMapBlock, type SceneData } from '../core/map/data'
import { featureName, findFeature, type MapLayer } from '../core/map/layers'
import { setFeatureProps } from '../core/map/content/write'
import { addFolder, replaceFolder } from '../core/map/atlas'
import { withSceneFlag } from '../core/map/ops'
import { embeddedIndex, withEmbedded } from '../core/map/objects'
import { docId } from '../core/map/ids'
import {
  NOTE_FOLDER_TYPE, canMoveFolder, deleteNoteFolderIn, deleteNoteIn, renamePageIn, setPageSecretIn, fileNote, findFolderPath, newFolderData, newNoteData, noteHolders, noteRefs,
  readNoteFolders, readNotes, renameNote, setNoteFlags, setNoteSecretIn, setPageEntries, unsetPageEntries, sourceFolderPlan, withTop, type SourceFolderRule,
} from '../core/map/journal'
import { bodyEnvOf } from '../core/map/note-body'
import { holds } from '../core/map/note-cover'
import { relabel } from '../core/map/note-tags'
import { followIds, journalForFoundry, pageFromFoundry } from '../core/map/note-html'
import { mergeRefImages, readRefImages, removeRefImage, type RefImage } from '../core/map/ref-images'
import { assetsOfNote, mergeAssets, type AssetCell } from '../core/map/note-assets'
import { heldBy, heldRows, orderHeld, setHolderScope, withUnit, type HeldRow, type Scope } from '../core/map/note-attach'
import { isBook, openBookIn, planBook } from '../core/map/note-book'
import { duplicateNoteIn, placeBox, placeNote, placePage, type BoxRef } from '../core/map/note-order'
import { parseKey, refKey } from '../core/map/refs'
import { noteKey } from '../core/map/note-index'
import { readNoteLinks, readRelLink, readRelLinks, type AssetUse, type RelLink } from '../core/map/note-links'
import { aliveIn, flipGone, putBackRows, withRows } from '../core/map/rel-edit'
import { NoteIndexSync } from '../core/map/note-index'
import type { Sight } from '../core/map/note-visibility'
import type { HolderRef } from '../core/map/refs'
import { parseSourceLayerId, sourceLayerScene } from '../core/map/content/views'
import { editKey, readSources } from '../core/map/sources/records'
import type { MapFolderOp } from '../rules/kernel/frame/commands-map'

type Row = Record<string, unknown>
const isObject = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
/** 写入时拿到的地图块：新战役还没有（undefined）= 在这次有效提交里才初始化成空块；已经有但不是对象 = 损坏，不覆盖、不写。 */
function blockForWrite(map: unknown): Row {
  if (map === undefined || map === null) return emptyMapBlock() as unknown as Row
  if (!isObject(map)) throw new Error('地图数据损坏，没有写入')
  return map
}

export interface MapNotesDeps {
  raw: ComputedRef<unknown>
  readOnly: ComputedRef<boolean>
  allLayers: ComputedRef<MapLayer[]>
  scenes: ComputedRef<SceneData[]>
  write: (fn: (map: unknown) => Row) => void
  /** 改一张图的原样对象（交官方 Scene 类洗）。 */
  /** also = 同一次写入里顺带改的别的。 */
  edit: (id: string, change: (scene: Row) => Row, ensure?: () => void, also?: (map: Row) => Row) => Promise<void>
  kernelFolder: (op: MapFolderOp) => Promise<Row>
  /** 交结算小窗官方 JournalEntry 类洗。 */
  kernelJournal: (data: Row) => Promise<Row>
  storeBytes: (bytes: Uint8Array, type: string) => Promise<string | null>
  /** 这个战役现在的视角（按战役，不用地图库的临时视角）：null = 还没读出来，当成限知，不预显。 */
  sight?: () => Sight | null
  /** 当前写入落点的标识（空间 + 战役 + 分支）：跨异步等待（官方洗数据）前后对一下，变了就不写，免得写进别的战役 / 书架草稿。不给 = 不查。 */
  context?: () => string
}

export function useMapNotes(d: MapNotesDeps) {
  const rawMap = (): Row => (isObject(d.raw.value) ? d.raw.value : {})
  const rawJournal = computed(() => rawMap().journal)
  /** 「看笔记」：删了对象后提示条上的按钮——让左栏切到「笔记」页签、只列涉及的这几篇（n 每次加一，界面据此响应）。 */
  const spotlight = shallowRef<{ ids: string[]; n: number } | null>(null)
  const spotNotes = (ids: string[]): void => { spotlight.value = { ids, n: (spotlight.value?.n ?? 0) + 1 } }
  /** 地图块原样（笔记树整理的纯函数直接读它）。 */
  const noteRaw = computed(() => rawMap())
  /** 全部笔记（所有图共用一份）。 */
  /** 导入的日志里的链接去哪：按页编号在全部日志里找。 */
  const bodyEnv = computed(() => bodyEnvOf(rawMap()))
  const notes = computed(() => readNotes(rawJournal.value, { env: bodyEnv.value }))
  const noteById = computed(() => new Map(notes.value.map((n) => [n.id, n])))
  /** 当前视角能看到的笔记（限知：受限 / 来源未明的篇不出现，受限页和秘密段去掉）。全知 = 全部。选择器、目录、搜索、联想、聚合都读这一份。 */
  const sightNow = (): Sight => d.sight?.() ?? 'limited'
  const visibleNotes = computed(() => readNotes(rawJournal.value, { sight: sightNow(), env: bodyEnv.value }))
  const visibleById = computed(() => new Map(visibleNotes.value.map((n) => [n.id, n])))
  /** 笔记与对象的双向索引（内存里派生，可重建，不落盘）。 */
  const indexSync = new NoteIndexSync()
  const noteIndex = computed(() => indexSync.sync(rawMap(), d.allLayers.value, bodyEnv.value))
  /** 笔记文件夹（官方 type = JournalEntry）。 */
  const noteFolders = computed(() => readNoteFolders(rawMap().folders))
  /** 每条笔记挂在哪（反链，现算）。 */
  const holders = computed(() => noteHolders(d.allLayers.value, d.scenes.value as { _id: string; journal?: unknown }[]))
  const noteOrThrow = (id: string) => { const n = noteById.value.get(id); if (!n) throw new Error('笔记不存在'); return n }
  const guard = () => { if (d.readOnly.value) throw new Error('只读，不能改') }
  /** 视角没给（旧调用）当全知；给了而不是全知（含没读出来）= 限知。 */
  const limitedNow = (): boolean => !!d.sight && d.sight() !== 'full'
  const needFull = (): void => { if (limitedNow()) throw new Error('请切到全知后操作') }
  /** 跨异步等待写入：开始时记下落点，等完再核对，变了（切了战役 / 分支 / 进了地图库）就不写、说明原因，草稿留在界面里。 */
  const stillHere = (at: string | undefined): void => { if (d.context && d.context() !== at) throw new Error('这期间切换了战役或存档分支，这次没有写入') }
  const writeJournal = (fn: (journal: unknown[]) => unknown[]) => {
    guard()
    const j = rawJournal.value
    if (j !== undefined && !Array.isArray(j)) throw new Error('笔记目录损坏')
    d.write((map) => ({ ...blockForWrite(map), journal: fn(Array.isArray(j) ? j : []) }))
  }
  const featureAnywhere = (key: string) => findFeature(d.allLayers.value, key)
  const featureOrThrow = (key: string) => { const h = featureAnywhere(key); if (!h) throw new Error('这个东西已经不在图上了'); return h }
  const featureLabel = (key: string): string | null => { const h = featureAnywhere(key); if (h) return featureName(h.layer, h.feature); const was = lostName(key); return was === null ? null : `${was}（新文件里没有）` }
  /** 换文件以后没接上的对象：图上没有它了，名字记在来源的 lost 表里（只看在不在表里，不看编号怎么写）。 */
  function lostName(key: string): string | null {
    const i = key.indexOf('/'), at = i > 0 ? parseSourceLayerId(key.slice(0, i)) : null
    const l = at ? readSources(rawMap()).sources.find((s) => s.id === at.source)?.lost?.[editKey(at.item, key.slice(i + 1))] : undefined
    return l ? l.name : null
  }

  // ───── 参考图 ─────
  const featureImages = (key: string): RefImage[] => readRefImages(featureAnywhere(key)?.feature.properties.images)
  const sceneImages = (id: string): RefImage[] => {
    const s = d.scenes.value.find((x) => x._id === id) as Row | undefined
    const f = s && isObject(s.flags) ? s.flags[MAP_FLAG] : null
    return readRefImages(isObject(f) ? f.images : null)
  }
  function setFeatureImages(key: string, images: RefImage[]): void {
    guard()
    const h = featureOrThrow(key)
    d.write((map) => setFeatureProps(map, h.layer.id, [h.feature.id], { images: images.length ? images : undefined }))
  }
  async function setSceneImages(id: string, images: RefImage[]): Promise<void> {
    guard()
    await d.edit(id, (sc) => withSceneFlag(sc, 'images', images.length ? images : undefined))
  }
  const addFeatureImages = (key: string, add: RefImage[]) => { const next = mergeRefImages(featureImages(key), add); if (next.length !== featureImages(key).length) setFeatureImages(key, next) }
  const removeFeatureImage = (key: string, src: string) => setFeatureImages(key, removeRefImage(featureImages(key), src))
  // ───── 对象自己的参考图和附件，以及「图片与附件」汇总（设计 E10；不再把笔记里的图自动收进参考图，改为现算汇总并标来源） ─────
  const relRows = (): RelLink[] => readRelLinks(rawMap().relLinks)
  const writeRelRows = (fn: (rows: unknown[]) => unknown[]): void => { guard(); d.write((map) => { const b = blockForWrite(map); return { ...b, relLinks: fn(Array.isArray(b.relLinks) ? b.relLinks : []) } }) }
  /** 自己的参考图 / 附件：要素、地图的参考图在原生槽，其余（人物、物品、资料条目、图块…的参考图，和所有附件）在 map.relLinks 的 asset 行。 */
  function ownAssets(h: HolderRef): AssetCell[] {
    const out: AssetCell[] = []
    const native = h.kind === 'feature' ? featureImages(`${h.layer}/${h.feature}`) : h.kind === 'scene' ? sceneImages(h.scene) : []
    for (const i of native) out.push({ src: i.src, kind: 'image', name: i.title ?? '', origin: 'own', store: 'native' })
    const hk = refKey(h)
    for (const r of relRows()) if (r.type === 'asset' && refKey(r.holder) === hk) out.push({ src: r.src, kind: r.use === 'attachment' ? 'attachment' : 'image', name: r.name ?? '', ...(r.mime ? { mime: r.mime } : {}), origin: 'own', store: 'rel' })
    return out
  }
  /** 加一条自己的参考图 / 附件（同一个文件不重复；文件按哈希共用，不复制）。 */
  async function addOwnAsset(h: HolderRef, a: { src: string; use: AssetUse; name?: string; mime?: string }): Promise<void> {
    guard()
    if (a.use === 'reference' && h.kind === 'feature') { featureOrThrow(`${h.layer}/${h.feature}`); addFeatureImages(`${h.layer}/${h.feature}`, [{ src: a.src, ...(a.name ? { title: a.name } : {}) }]); return }
    if (a.use === 'reference' && h.kind === 'scene') { await setSceneImages(h.scene, mergeRefImages(sceneImages(h.scene), [{ src: a.src, ...(a.name ? { title: a.name } : {}) }])); return }
    if (relRows().some((r) => r.type === 'asset' && refKey(r.holder) === refKey(h) && r.src === a.src && r.use === a.use)) return
    writeRelRows((rows) => [...rows, { holder: h, type: 'asset', src: a.src, use: a.use, ...(a.name ? { name: a.name } : {}), ...(a.mime ? { mime: a.mime } : {}) }])
  }
  async function removeOwnAsset(h: HolderRef, src: string, use: AssetUse): Promise<void> {
    guard()
    if (use === 'reference' && h.kind === 'feature') { removeFeatureImage(`${h.layer}/${h.feature}`, src); return }
    if (use === 'reference' && h.kind === 'scene') { await setSceneImages(h.scene, removeRefImage(sceneImages(h.scene), src)); return }
    const hk = refKey(h)
    writeRelRows((rows) => rows.filter((x) => { const r = readRelLink(x); return !(r?.type === 'asset' && refKey(r.holder) === hk && r.src === src && r.use === use) }))
  }
  /** 汇总：自己的 + 挂着的笔记里可见页的（按挂接范围；限知只算看得见的页）+ 调用方给的资料主图（📖）。 */
  function assetSummary(h: HolderRef, fromEntries: readonly AssetCell[] = []): AssetCell[] {
    const groups: AssetCell[][] = [ownAssets(h)]
    for (const held of heldOf(h)) {
      const n = visibleById.value.get(held.note)
      if (n) groups.push(assetsOfNote(n, held.scope))
    }
    groups.push([...fromEntries])
    return mergeAssets(groups)
  }

  // ───── 笔记 ─────
  /**
   * 新建一条笔记，交回编号。attach = 同时挂到这个要素上（旧入口）；holder = 同时挂到这个持有者上（整篇，统一入口）；entries = 第一页的起稿内容。
   * 新建和挂接是同一次提交：失败不留下空笔记，也不留下孤立挂接。
   */
  interface NewPin { scene: string; id: string; x: number; y: number }
  interface NewNote { name?: string; folder?: string | null; /** 从 ＋ 建在最外层的：记一个记号，以后放到地点上也还在「我的文件夹」里。 */ top?: boolean; attach?: string; holder?: HolderRef; entries?: unknown[]; /** 同时在地图的这个位置放一个图钉指着它（同一次写入）；id = 图钉编号，先定好。 */ pin?: NewPin; /** 自己先定好的编号（同一篇可能先后从两条路写进来，后到的不重复建）。 */ id?: string }
  async function createNote(input: NewNote = {}): Promise<string> {
    const at = d.context?.(), made = newNote(input), entry = await d.kernelJournal(made.data)
    stillHere(at)
    const pin = input.pin
    if (!pin) return made.write(entry)
    // 图钉照 addNotePin 走场景的官方校验，笔记在同一次写入里放进去：要么都有，要么都没有
    await d.edit(pin.scene, (sc) => withPin(sc, pin, made.id), () => { guard(); stillHere(at) }, (map) => made.put(map, entry))
    return made.id
  }
  /** 页面要关了，等不及官方那一遍整理：当场写进去（内容一样，少的只是官方补的默认格子）。 */
  function createNoteNow(input: NewNote): string { const made = newNote(input); return made.write(made.data) }
  const withPin = (sc: Row, pin: NewPin, note: string, page: string | null = null): Row => withEmbedded(sc, 'notes', pin.id, { _id: pin.id, entryId: note, pageId: page, ...official(sc, pin), flags: { [MAP_FLAG]: { pin: true } } })
  function newNote(input: NewNote): { id: string; data: Record<string, unknown>; write: (entry: unknown) => string; put: (map: Row, entry: unknown) => Row } {
    guard()
    if (input.folder && !noteFolders.value.some((f) => f.id === input.folder)) throw new Error('文件夹不存在')
    const hit = input.attach ? featureOrThrow(input.attach) : null
    if (input.holder?.kind === 'feature') featureOrThrow(`${input.holder.layer}/${input.holder.feature}`)
    if (input.pin && !d.scenes.value.some((s) => s._id === input.pin!.scene)) throw new Error('这张地图已经不在了')
    const id = input.id ?? docId()
    // 官方 JournalEntry 要有名字：没给 = 地点名 / 「新笔记」（界面上全选好，直接打字就换掉）
    const name = input.name?.trim() || (hit ? featureName(hit.layer, hit.feature) : '新笔记')
    // 新笔记排在同一个文件夹的最后（手动顺序 = 建的先后）
    const sort = Math.max(0, ...notes.value.filter((n) => (n.folder ?? null) === (input.folder ?? null)).map((n) => n.sort)) + 100
    const data = newNoteData(id, docId(), name, { folder: input.folder ?? null, sort, ...(input.entries ? { entries: input.entries } : {}), ...(input.top && !input.folder ? { flags: { top: true } } : {}) }) as Record<string, unknown>
    const put = (map: Row, entry: unknown): Row => {
      let base = blockForWrite(map)
      if (Array.isArray(base.journal) && base.journal.some((x) => isObject(x) && x._id === id)) return map as Row
      if (hit) base = setFeatureProps(base, hit.layer.id, [hit.feature.id], { note: [...noteRefs(hit.feature.properties.note), id] })
      const j = base.journal
      if (j !== undefined && !Array.isArray(j)) throw new Error('笔记目录损坏')
      base = { ...base, journal: [...(Array.isArray(j) ? j : []), entry] }
      return input.holder ? setHolderScope(base, input.holder, id, 'whole', { newId: docId, nativeNotes }) : base
    }
    const write = (entry: unknown): string => {
      guard()
      d.write((map) => {
        const next = put(map as Row, entry), pin = input.pin
        return pin && next !== map ? { ...next, scenes: (next.scenes as unknown[]).map((s) => (isObject(s) && s._id === pin.scene ? withPin(s, pin, id) : s)) } : next
      })
      return id
    }
    return { id, data, write, put }
  }
  // ───── 挂接（统一入口：整篇 / 指定页，持有者可以是要素、地图、图块、人物、物品、资料条目；一条关系只有一个写入位置，见 core/map/note-attach.ts） ─────
  const noteLinks = computed(() => readNoteLinks(rawMap().noteLinks))
  const nativeNotes = (h: { layer: string; feature: string }): string[] => noteRefs(featureAnywhere(`${h.layer}/${h.feature}`)?.feature.properties.note)
  /** 一个持有者现在挂着哪些笔记（原生槽 + 扩展合并读取）。 */
  const heldOf = (holder: HolderRef) => heldBy(rawMap(), holder, nativeNotes)
  /**
   * 在「我的文件夹」最外层、哪都没放的一篇，第一次放到别处：同一次写入里记上 top，文件夹里也还在（稿 §5.3.6）。
   * 直接写在地点上的、好几页的日志不用记；东西已经没了的不算放着。
   */
  function keepsTop(id: string): (map: Row) => Row {
    const n = noteById.value.get(id), raw = (Array.isArray(rawJournal.value) ? rawJournal.value : []).find((j): j is Row => isObject(j) && j._id === id)
    if (!n || !raw || n.folder || n.top || (Array.isArray(raw.pages) && raw.pages.length > 1)) return (map) => map
    const there = (source: string): boolean => { const h = parseKey(source); return !!h && (h.kind !== 'feature' || !!featureAnywhere(`${h.layer}/${h.feature}`) || (sourceLayerScene(readSources(rawMap()).sources, h.layer) !== null && lostName(`${h.layer}/${h.feature}`) === null)) }
    const placed = [undefined, ...n.pages.map((p) => p.id)].some((p) => noteIndex.value.incoming(noteKey(id, p)).some((c) => c.reason === 'attach' && there(c.source)))
      || d.scenes.value.some((s) => Array.isArray(s.notes) && (s.notes as unknown[]).some((p) => isObject(p) && p.entryId === id))
    return placed ? (map) => map : (map) => ({ ...map, journal: (map.journal as unknown[]).map((j) => (isObject(j) && j._id === id ? withTop(j) : j)) })
  }
  /** 挂上 / 换范围 / 解除（scope：'whole' 整篇；页编号数组 = 指定页；null = 解除）。一次提交；不复制正文，也不往对象上摊写图片。 */
  function attachScope(holder: HolderRef, note: string, scope: Scope, expectPages?: readonly string[]): void {
    guard()
    if (holder.kind === 'feature') featureOrThrow(`${holder.layer}/${holder.feature}`)
    const keep = scope === null ? (map: Row): Row => map : keepsTop(note)
    d.write((map) => keep(setHolderScope(blockForWrite(map), holder, note, scope, { newId: docId, nativeNotes, ...(expectPages ? { expectPages } : {}) })))
  }
  /**
   * 解除一处挂接，并交回「恢复」（没挂过 = null）：恢复只在原战役 / 分支 / 空间里、且这里还没又挂上这篇时才写，
   * 6 秒撤销窗口里换了战役、又挂了别的范围，都不覆盖。
   */
  function detachUndoable(holder: HolderRef, note: string): (() => void) | null {
    const was = heldOf(holder).find((x) => x.note === note)?.scope ?? null
    const where = d.context?.()
    attachScope(holder, note, null)
    if (!was) return null
    return () => {
      guard(); stillHere(where)
      if (heldOf(holder).some((x) => x.note === note)) throw new Error('这里已经又挂上这篇笔记了，不再恢复')
      attachScope(holder, note, was)
    }
  }
  /** 旧入口（要素整篇挂接）：转到统一入口。 */
  function attachNote(featureKey: string, id: string): void { const h = featureOrThrow(featureKey); attachScope({ kind: 'feature', layer: h.layer.id, feature: h.feature.id }, id, 'whole') }
  /** 取消挂接（不删笔记本身）。 */
  function detachNote(featureKey: string, id: string): void { const h = featureOrThrow(featureKey); attachScope({ kind: 'feature', layer: h.layer.id, feature: h.feature.id }, id, null) }
  /** 地图的说明笔记：转到统一入口（主槽空 / 同一篇写 Scene.journal，主槽被占 = 追加到扩展，不覆盖首篇）。id = null 清掉主笔记。 */
  async function setSceneNote(sceneId: string, id: string | null): Promise<void> {
    guard()
    if (id) { attachScope({ kind: 'scene', scene: sceneId }, id, 'whole'); return }
    const main = d.scenes.value.find((s) => s._id === sceneId)?.journal
    if (typeof main === 'string' && main) attachScope({ kind: 'scene', scene: sceneId }, main, null)
  }
  /** 画布上的点 → 官方画布坐标（图钉和墙、图块存同一种，校准网格时一起跟着底图走）。 */
  const official = (sc: unknown, at: { x: number; y: number }): { x: number; y: number } => { const r = sceneRectOf(sc as never); return { x: Math.round(at.x + r.x), y: Math.round(at.y + r.y) } }
  /**
   * 在地图上放一枚笔记图钉（官方 Scene.notes：entryId / pageId + 位置）：位置归场景对象，指向归笔记；删图钉不删笔记。
   * 写入走场景的官方校验（edit），失败不留半个图钉。交回图钉编号和撤销。
   */
  async function addNotePin(sceneId: string, note: string, page: string | null, at: { x: number; y: number }): Promise<{ id: string; undo: () => void }> {
    guard(); noteOrThrow(note)
    if (page && !noteOrThrow(note).pages.some((p) => p.id === page)) throw new Error('这一页不在这篇笔记里了')
    const id = docId()
    const where = d.context?.()
    const undo = await undoableLater(() => d.edit(sceneId, (sc) => withEmbedded(sc, 'notes', id, { _id: id, entryId: note, pageId: page, ...official(sc, at), flags: { [MAP_FLAG]: { pin: true } } }), () => stillHere(where), keepsTop(note)))
    return { id, undo }
  }
  /** 这张图上插件放的笔记图钉（按视角过滤：指向看不到的篇 / 页的不返回，名字也只从看得到的内容取；指向已删笔记的留着，标「已删」）。 */
  function pinsOf(sceneId: string): Array<{ id: string; note: string | null; page: string | null; x: number; y: number; name: string; gone: boolean }> {
    const sc = d.scenes.value.find((s) => s._id === sceneId) as Row | undefined
    const out: Array<{ id: string; note: string | null; page: string | null; x: number; y: number; name: string; gone: boolean }> = []
    const at = sceneRectOf((sc ?? {}) as never)
    for (const p of Array.isArray(sc?.notes) ? sc!.notes as unknown[] : []) {
      if (!isObject(p)) continue
      const f = isObject(p.flags) && isObject(p.flags[MAP_FLAG]) ? p.flags[MAP_FLAG] as Row : {}
      if (f.pin !== true || typeof p._id !== 'string' || typeof p.x !== 'number' || typeof p.y !== 'number') continue
      const note = typeof p.entryId === 'string' && p.entryId ? p.entryId : null
      const page = typeof p.pageId === 'string' && p.pageId ? p.pageId : null
      const rawHas = !!note && (Array.isArray(rawJournal.value) ? rawJournal.value : []).some((j) => isObject(j) && j._id === note)
      const vis = note ? visibleById.value.get(note) : undefined
      if (note && rawHas && (!vis || (page && !vis.pages.some((x) => x.id === page)))) continue // 指向看不到的篇 / 页：不画、不能选
      const pg = vis && page ? vis.pages.find((x) => x.id === page) : undefined
      const label = typeof p.text === 'string' && p.text.trim() ? p.text.trim() : pg?.name || vis?.name || ''
      out.push({ id: p._id, note: note && rawHas ? note : null, page, x: p.x - at.x, y: p.y - at.y, name: label || (note && rawHas ? '笔记图钉' : '笔记图钉（笔记已删）'), gone: !(note && rawHas) })
    }
    return out
  }
  const pinRaw = (sceneId: string, id: string): Row | null => { const sc = d.scenes.value.find((s) => s._id === sceneId) as Row | undefined; const p = (Array.isArray(sc?.notes) ? sc!.notes as unknown[] : []).find((x) => isObject(x) && x._id === id); return isObject(p) ? p : null }
  /** 搬图钉：松手才写，一次提交。 */
  async function movePin(sceneId: string, id: string, at: { x: number; y: number }): Promise<void> {
    guard()
    const p = pinRaw(sceneId, id)
    if (!p) throw new Error('这个图钉已经不在了')
    const where = d.context?.()
    await d.edit(sceneId, (sc) => withEmbedded(sc, 'notes', id, { ...p, ...official(sc, at) }), () => stillHere(where))
  }
  async function renamePin(sceneId: string, id: string, name: string): Promise<void> {
    guard()
    const p = pinRaw(sceneId, id)
    if (!p) throw new Error('这个图钉已经不在了')
    const where = d.context?.()
    await d.edit(sceneId, (sc) => withEmbedded(sc, 'notes', id, { ...p, text: name.trim() }), () => stillHere(where))
  }
  /** 删几个图钉（只删标记，笔记还在），合成一步；交回「恢复」（放回原位置和原叠放次序）。 */
  async function deletePins(sceneId: string, ids: readonly string[]): Promise<() => Promise<void>> {
    guard()
    const sc0 = d.scenes.value.find((s) => s._id === sceneId) as Row | undefined, was = ids.map((id) => { const p = pinRaw(sceneId, id); if (!p || !sc0) throw new Error('这个图钉已经不在了'); return { id, at: embeddedIndex(sc0, 'notes', id), keep: structuredClone(p) } }).sort((a, b) => a.at - b.at)
    const where = d.context?.()
    // 关联记在图钉上的翻过来，让还在的那头记着（同一次写入）
    let rels: { before: unknown; after: unknown } | null = null
    const lost = new Set(ids.map((id) => refKey({ kind: 'embedded', scene: sceneId, field: 'notes', id })))
    await d.edit(sceneId, (sc) => was.reduce((x, p) => withEmbedded(x, 'notes', p.id, null), sc), () => stillHere(where), (map) => { const after = flipGone(map.relLinks, (r) => lost.has(refKey(r)), aliveIn(map), []); if (after !== map.relLinks) rels = { before: map.relLinks, after }; return withRows(map, after) })
    return async () => {
      guard()
      if (was.some((p) => pinRaw(sceneId, p.id))) throw new Error('这个图钉已经回来了')
      await d.edit(sceneId, (sc) => was.reduce((x, p) => withEmbedded(x, 'notes', p.id, p.keep, p.at), sc), () => stillHere(where), (map) => (rels ? withRows(map, putBackRows(map.relLinks, rels.after, rels.before)) : map))
    }
  }
  const deletePin = (sceneId: string, id: string): Promise<() => Promise<void>> => deletePins(sceneId, [id])
  /** 把一篇笔记的原样 JournalEntry 导出成 FVTT 日志文件的文字（和「导入笔记文件」同一格式，多页、插件的标记、秘密都原样；限知下不给，免得导出过滤后的残缺副本）。 */
  /** page = 只导出好几页的日志里的这一篇：一条日志，只带这一页，名字用页名。 */
  function exportNoteText(id: string, page: string | null = null): string {
    if (d.sight?.() !== 'full') throw new Error('请切到全知后再导出（限知下看到的是过滤后的内容，不能当完整备份）')
    const raw = (Array.isArray(rawJournal.value) ? rawJournal.value : []).find((j) => isObject(j) && j._id === id)
    if (!raw) throw new Error('笔记不存在')
    const one = page === null ? raw as Row : { ...raw as Row, pages: ((raw as Row).pages as Row[]).filter((p) => p._id === page) }
    if (page !== null) { const p = (one.pages as Row[])[0]; if (!p) throw new Error('这一篇已经不在了'); one.name = String(p.name ?? '') || (raw as Row).name }
    return JSON.stringify(journalForFoundry([one]), null, 1)
  }
  /**
   * 删笔记，并交回「恢复」：只把这一次摘掉的东西放回去（笔记原文、各处挂接的范围、地图主槽 / 图钉的指向），别处同时发生的改动原样保留；
   * 笔记编号已经又被占用 / 已经恢复过 = 抛错说明失效，不覆盖。不用整档快照回滚。
   */
  function deleteNoteUndoable(id: string): () => void {
    guard(); needFull(); noteOrThrow(id)
    const entry = (Array.isArray(rawJournal.value) ? rawJournal.value : []).find((j) => isObject(j) && j._id === id)
    if (!entry) throw new Error('笔记不存在')
    const holders = new Map<string, HolderRef>()
    const pageIds = [undefined, ...noteOrThrow(id).pages.map((p) => p.id)]
    for (const pid of pageIds) for (const c of noteIndex.value.incoming(noteKey(id, pid))) if (c.reason === 'attach') { const info = parseKey(c.source); if (info && 'kind' in info && info.kind !== 'note' && info.kind !== 'page' && info.kind !== 'ext') holders.set(c.source, info) }
    const attaches = [...holders.values()].map((h) => ({ holder: h, scope: heldOf(h).find((x) => x.note === id)?.scope ?? null }))
    const pins = d.scenes.value.flatMap((s) => (Array.isArray(s.notes) ? (s.notes as Row[]).filter((p) => isObject(p) && p.entryId === id).map((p) => ({ scene: s._id, pin: String(p._id ?? ''), page: p.pageId ?? null })) : []))
    const where = d.context?.(), before = pickTouched()
    deleteNote(id)
    const after = pickTouched()
    return () => {
      guard()
      stillHere(where) // 6 秒撤销窗口里换了战役 / 分支 / 空间：不写
      if ((Array.isArray(rawJournal.value) ? rawJournal.value : []).some((j) => isObject(j) && j._id === id)) throw new Error('这篇笔记已经回来了，不用再恢复')
      // 之后没有别的改动：整段还原，先后、位置都和原来一样；有别的改动：只把这一篇和它放着的地方补回来，不盖掉那些改动
      if (unchangedSince(after)) { putBack(before); return }
      d.write((map) => {
        let b: Row = { ...blockForWrite(map), journal: [...(Array.isArray(blockForWrite(map).journal) ? blockForWrite(map).journal as unknown[] : []), entry] }
        for (const a of attaches) if (a.scope) { try { b = setHolderScope(b, a.holder, id, a.scope, { newId: docId, nativeNotes }) } catch { /* 持有者已经不在了：这一条不恢复，其余照常 */ } }
        b = { ...b, scenes: (Array.isArray(b.scenes) ? b.scenes as unknown[] : []).map((s) => (isObject(s) && Array.isArray(s.notes) && pins.some((p) => p.scene === s._id) ? { ...s, notes: s.notes.map((p) => { const was = pins.find((x) => x.scene === s._id && isObject(p) && x.pin === String(p._id ?? '')); return was && isObject(p) && p.entryId === null ? { ...p, entryId: id, pageId: was.page } : p }) } : s)) }
        return b
      })
    }
  }
  // ───── 笔记树整理（位置、拆分、并入、复制）：一次提交，交回「撤销」（只在原落点、之后没人再改这些数据时才写回，不覆盖别处同时发生的改动） ─────
  const TOUCHED = ['journal', 'folders', 'noteLinks', 'relLinks', 'scenes', 'layers', 'sources'] as const
  const pickTouched = (): Row => Object.fromEntries(TOUCHED.map((k) => [k, rawMap()[k]]))
  /** 做一件事，并交回它的撤销：撤销前核对落点没变、这些数据自从这件事之后没被改过，才写回做之前的样子。 */
  function undoable(fn: () => void): () => void {
    const where = d.context?.(), before = pickTouched()
    fn()
    return backTo(where, before)
  }
  async function undoableLater(fn: () => Promise<void>): Promise<() => void> {
    const where = d.context?.(), before = pickTouched()
    await fn()
    return backTo(where, before)
  }
  function backTo(where: string | undefined, before: Row): () => void {
    const after = pickTouched()
    return () => {
      guard(); stillHere(where)
      if (!unchangedSince(after)) throw new Error('这之后又有别的改动，不能整体撤销了')
      putBack(before)
    }
  }
  /** 改了名，正文里提到它的字会自己跟着换。那一下不是用户改的，不能因为它就不让撤销：比之前先扣掉。 */
  const echoes: Array<{ from: string; to: string }> = []
  function beforeEcho(journal: unknown): unknown {
    let text = JSON.stringify(journal), hit = false
    for (const e of [...echoes].reverse()) if (e.to === text) { text = e.from; hit = true }
    return hit ? JSON.parse(text) as unknown : journal
  }
  /** 引用相同最快；组合层重算过（内容没变、引用换了）就按内容比：只有这几项真的又被改过才算变了。 */
  function unchangedSince(after: Row): boolean { const now = pickTouched(); return !TOUCHED.some((k) => now[k] !== after[k] && JSON.stringify(now[k]) !== JSON.stringify(after[k]) && !(k === 'journal' && JSON.stringify(beforeEcho(now[k])) === JSON.stringify(after[k]))) }
  function putBack(before: Row): void { d.write((map) => { const b = blockForWrite(map); const next: Row = { ...b }; for (const k of TOUCHED) if (before[k] === undefined) delete next[k]; else next[k] = before[k]; return next }) }
  const placeNoteAt = (id: string, to: { folder: string | null; before: string | null }): (() => void) => { guard(); noteOrThrow(id); return undoable(() => d.write((map) => placeNote(blockForWrite(map), id, to))) }
  /** 文件夹（好几页的日志也算）换位置、换上级。 */
  const placeBoxAt = (box: BoxRef, to: { parent: string | null; before: BoxRef | null }): (() => void) => { guard(); return undoable(() => d.write((map) => placeBox(blockForWrite(map), box, to))) }
  /** 一篇放到一个东西上（to），或从一个东西上拿下来（from），或从这里挪到那里；合成一步，交回撤销。 */
  function carryNote(u: HeldRow, o: { from?: HolderRef | null; to?: HolderRef | null; before?: HeldRow | null }): () => void {
    guard()
    for (const h of [o.from, o.to]) if (h?.kind === 'feature') featureOrThrow(`${h.layer}/${h.feature}`)
    const deps = { newId: docId, nativeNotes }, keep = o.to ? keepsTop(u.note) : (map: Row): Row => map
    return undoable(() => d.write((map) => { const b = blockForWrite(map), on = o.to ? keep(withUnit(b, o.to, u, true, deps, o.before ?? null)) : b; return o.from ? withUnit(on, o.from, u, false, deps) : on }))
  }
  /** 几篇一起放到一个东西上：一次写入，交回撤销。 */
  function carryNotes(units: readonly HeldRow[], to: HolderRef): () => void {
    guard()
    if (to.kind === 'feature') featureOrThrow(`${to.layer}/${to.feature}`)
    const keeps = units.map((u) => { noteOrThrow(u.note); return keepsTop(u.note) }), deps = { newId: docId, nativeNotes }
    return undoable(() => d.write((map) => units.reduce((b, u, i) => keeps[i]!(withUnit(b, to, u, true, deps)), blockForWrite(map))))
  }
  /** 一篇放到几个东西上、地图的几个位置上（各放一个图钉）：合成一步撤销，中间出错就都不放。 */
  async function putNote(u: HeldRow, o: { holders: readonly HolderRef[]; spots: ReadonlyArray<{ scene: string; x: number; y: number }> }): Promise<() => void> {
    guard(); noteOrThrow(u.note)
    for (const h of o.holders) if (h.kind === 'feature') featureOrThrow(`${h.layer}/${h.feature}`)
    const at = d.context?.(), before = pickTouched(), keep = keepsTop(u.note), deps = { newId: docId, nativeNotes }, scenes = [...new Set(o.spots.map((s) => s.scene))]
    const on = (map: Row): Row => keep(o.holders.reduce((b, h) => withUnit(b, h, u, true, deps), blockForWrite(map)))
    let wrote = false
    try {
      return await undoableLater(async () => {
        if (!scenes.length) { d.write((map) => on(map as Row)); return }
        for (const s of scenes) { await d.edit(s, (sc) => o.spots.filter((x) => x.scene === s).reduce((b, p) => withPin(b, { ...p, id: docId() }, u.note, u.page), sc), () => { guard(); stillHere(at) }, wrote ? undefined : on); wrote = true }
      })
    } catch (e) { if (wrote && d.context?.() === at) putBack(before); throw e }
  }
  /** 图钉换成指着另一篇；位置、名字、说明都不动。 */
  async function repointPin(sceneId: string, id: string, u: HeldRow): Promise<() => void> {
    guard(); noteOrThrow(u.note)
    const p = pinRaw(sceneId, id), at = d.context?.()
    if (!p) throw new Error('这个图钉已经不在了')
    return undoableLater(() => d.edit(sceneId, (sc) => withEmbedded(sc, 'notes', id, { ...p, entryId: u.note, pageId: u.page }), () => stillHere(at), keepsTop(u.note)))
  }
  const placePageAt = (note: string, page: string, before: string | null): (() => void) => { guard(); noteOrThrow(note); return undoable(() => d.write((map) => placePage(blockForWrite(map), note, page, before))) }
  /**
   * 整理一本好几页的日志之前先拆成普通文件夹（稿 §9.1），再做 then；合成一步，交回撤销和拆出来的去处。只有一页的不拆，直接做 then。
   * 文件夹和每一篇先各过一遍官方类，都好了才一次写进去；中间出错什么都不写。then 里 noteOf(页) = 那一页现在在哪一篇。
   */
  async function tidyBook(note: string, then?: (raw: Row, at: { folder: string | null; noteOf: (page: string) => string }) => Row): Promise<{ undo: () => void; folder: string | null; noteOf: (page: string) => string }> {
    guard()
    const raw = (Array.isArray(rawJournal.value) ? rawJournal.value : []).find((j) => isObject(j) && j._id === note) as Row | undefined
    if (!raw) throw new Error('笔记不存在')
    if (!isBook(raw)) {
      const at = { folder: typeof raw.folder === 'string' && raw.folder ? raw.folder : null, noteOf: () => note }
      return { undo: undoable(() => { if (then) d.write((map) => then(blockForWrite(map), at)) }), ...at }
    }
    const where = d.context?.(), plan = planBook(blockForWrite(rawMap()), note, docId)
    const [folder, ...rows] = await Promise.all([d.kernelFolder({ kind: 'clean', type: NOTE_FOLDER_TYPE, data: plan.folder }), ...plan.entries.map((e) => d.kernelJournal(structuredClone(e.data)))])
    guard(); stillHere(where)
    const entries = new Map(plan.entries.map((e, i) => [e.page, rows[i]!])), at = { folder: String(folder!._id), noteOf: (page: string) => String(entries.get(page)?._id ?? note) }
    const undo = undoable(() => d.write((map) => { const b = openBookIn(blockForWrite(map), plan, folder!, entries); return then ? then(b, at) : b }))
    return { undo, ...at }
  }
  /** 一个东西上的几篇，照存着的先后，一行一篇（整篇的 page = null）。 */
  const heldRowsOf = (holder: HolderRef): HeldRow[] => heldRows(rawMap(), holder, nativeNotes)
  /** 同一个东西上的几篇排先后：给看得见的那几篇的新先后，看不见的留在原位。 */
  const orderHeldAt = (holder: HolderRef, order: readonly HeldRow[]): (() => void) => { guard(); return undoable(() => d.write((map) => orderHeld(blockForWrite(map), holder, order, { newId: docId, nativeNotes }))) }
  /** 复制一篇成独立一份（同文件夹）；holder 给了 = 只改这一处的挂接，原文其余挂接不动。 */
  function duplicateNote(id: string, holder?: HolderRef): { note: string; undo: () => void } {
    guard(); noteOrThrow(id)
    const copy = docId()
    const scope = holder ? heldOf(holder).find((x) => x.note === id)?.scope ?? null : null
    const undo = undoable(() => d.write((map) => {
      const r = duplicateNoteIn(blockForWrite(map), { note: id, newNote: copy, newId: docId })
      if (!holder || !scope) return r.raw
      const pages = scope === 'whole' ? 'whole' : scope.map((p) => r.pages.get(p)).filter((x): x is string => !!x)
      return setHolderScope(setHolderScope(r.raw, holder, id, null, { newId: docId, nativeNotes }), holder, copy, pages, { newId: docId, nativeNotes })
    }))
    return { note: copy, undo }
  }
  /** 删之前的影响（确认窗列出来）：几处挂接、几个笔记图钉、几处正文链接会变成「找不到了」。来自索引全量（含限知看不到的来源），所以整篇删除只有全知能做。 */
  function noteDeleteImpact(id: string, page?: string): { attaches: number; pins: number; links: number } {
    const keys = page ? [noteKey(id, page)] : [noteKey(id), ...(noteOrThrow(id).pages.map((p) => noteKey(id, p.id)))]
    const attach = new Set<string>(), mention = new Set<string>()
    for (const k of keys) for (const c of noteIndex.value.incoming(k)) { if (c.reason === 'attach') attach.add(c.source); else if (c.reason === 'mention') mention.add(c.source) }
    const pins = d.scenes.value.reduce((n, sc) => n + (Array.isArray(sc.notes) ? (sc.notes as Row[]).filter((p) => isObject(p) && p.entryId === id && (!page || p.pageId === page)).length : 0), 0)
    return { attaches: attach.size, pins, links: mention.size }
  }
  /** 一个文件夹（含下级）里全部笔记的原样文字（和「导入笔记文件」同一格式）；限知下不给。 */
  /** 全部笔记的原样文字；限知下不给。 */
  function exportAllNotesText(): string {
    if (limitedNow()) throw new Error('请切到全知后操作')
    return JSON.stringify(journalForFoundry((Array.isArray(rawJournal.value) ? rawJournal.value : []).filter(isObject) as Row[]), null, 1)
  }
  /** 这几篇的原样文字（整条日志导出）；限知下不给。 */
  function exportNotesText(ids: ReadonlySet<string>): string {
    if (limitedNow()) throw new Error('请切到全知后操作')
    const rows = (Array.isArray(rawJournal.value) ? rawJournal.value : []).filter((j) => isObject(j) && ids.has(String(j._id)))
    if (!rows.length) throw new Error('这里还没有笔记')
    return JSON.stringify(journalForFoundry(rows as Row[]), null, 1)
  }
  function exportFolderText(folderId: string): { text: string; count: number } {
    if (limitedNow()) throw new Error('请切到全知后操作')
    const ids = new Set<string>([folderId])
    for (let grew = true; grew;) { grew = false; for (const f of noteFolders.value) if (f.parent && ids.has(f.parent) && !ids.has(f.id)) { ids.add(f.id); grew = true } }
    const rows = (Array.isArray(rawJournal.value) ? rawJournal.value : []).filter((j) => isObject(j) && typeof j.folder === 'string' && ids.has(j.folder))
    if (!rows.length) throw new Error('这个文件夹里还没有笔记')
    return { text: JSON.stringify(journalForFoundry(rows as Row[]), null, 1), count: rows.length }
  }
  /** 改名，交回撤销。 */
  const renameNoteAt = (id: string, name: string): (() => void) => undoable(() => writeJournal((j) => renameNote(j, id, name)))
  /** 删文件夹：里面的移到上一级，或连子文件夹和笔记一起删；一步撤销。 */
  const removeFolder = (id: string, withContents: boolean): (() => void) => { guard(); if (withContents) needFull(); return undoable(() => d.write((map) => deleteNoteFolderIn(blockForWrite(map), id, withContents))) }
  function setNoteTags(id: string, tags: string[]): void { writeJournal((j) => setNoteFlags(j, id, { tags })) }
  /** 整篇 / 一页标成秘密（限知看不到；两处取更严者）。 */
  function setNoteSecret(id: string, secret: boolean): void { writeJournal((j) => setNoteSecretIn(j, id, secret)) }
  function setPageSecret(id: string, pageId: string, secret: boolean): void { writeJournal((j) => setPageSecretIn(j, id, pageId, secret)) }
  const firsts = new Map<string, { was: Row; text: string }>()
  /** whole = 给的是完整的正文（笔记窗口、右栏都是：限知下盖着的在存以前已经换回来了）。 */
  function setNotePage(id: string, pageId: string, entries: unknown[], whole = false): void {
    if (holds(entries)) throw new Error('正文里还有盖着的占位，没有存')
    // 限知：给的不是完整的，就只有「读到的和原文一模一样」的页才能改，不拿被过滤掉一部分的内容覆盖原文
    if (!whole && limitedNow() && !visibleById.value.get(id)?.pages.find((p) => p.id === pageId)?.exact) throw new Error('这一页里有限知看不到的内容，请切到全知后再改')
    const key = `${id}|${pageId}`, now = JSON.stringify(entries), first = noteById.value.get(id)?.pages.find((p) => p.id === pageId)
    // 导入的页第一次改：记住改以前的样子。撤销到底就整个还原，存档和没动过一样
    if (first?.imported && first.entries) firsts.set(key, { was: (rawJournal.value as unknown[]).find((j) => isObject(j) && j._id === id) as Row, text: JSON.stringify(first.entries) })
    const before = firsts.get(key)
    if (before?.text === now) { if (!first?.imported) writeJournal((j) => unsetPageEntries(j, id, pageId, before.was)); return }
    writeJournal((j) => setPageEntries(j, id, pageId, entries))
  }
  /** 提到的东西改了名：没另写过字的地方换成新名字。导入来的、还没改过的页不动；一处都没有就不写。 */
  function renameMentions(fn: (key: string, text: string) => string | undefined): void {
    const rows = Array.isArray(rawJournal.value) ? rawJournal.value as unknown[] : []
    const next = rows.map((j) => {
      if (!isObject(j) || !Array.isArray(j.pages)) return j
      let hit = false
      const pages = j.pages.map((p: unknown) => {
        const f = isObject(p) && isObject(p.flags) && isObject(p.flags[MAP_FLAG]) ? p.flags[MAP_FLAG] as Row : null
        if (!f || !Array.isArray(f.entries)) return p
        const entries = relabel(f.entries, fn)
        if (entries === f.entries) return p
        hit = true
        return { ...(p as Row), flags: { ...((p as Row).flags as Row), [MAP_FLAG]: { ...f, entries } } }
      })
      return hit ? { ...j, pages } : j
    })
    if (!next.some((j, i) => j !== rows[i])) return
    const from = rawJournal.value
    writeJournal(() => next)
    echoes.push({ from: JSON.stringify(from), to: JSON.stringify(rawJournal.value) }); if (echoes.length > 8) echoes.shift()
  }
  const renameNotePage = (id: string, pageId: string, name: string): (() => void) => undoable(() => writeJournal((j) => renamePageIn(j, id, pageId, name)))
  const renameNoteFolder = (id: string, name: string): Promise<() => void> => undoableLater(() => editNoteFolder(id, { name }))
  /** 彻底删除：同时从所有要素和地图上摘掉（参考图不动）。 */
  /** 刚在窗口里写出来、最后又清空了的一篇：连同一起放的图钉收掉，不留空的。 */
  function dropBorn(id: string, pin?: NewPin): void {
    guard()
    d.write((map) => { const next = deleteNoteIn(map as Row, id); return pin ? { ...next, scenes: (next.scenes as unknown[]).map((s) => (isObject(s) && s._id === pin.scene ? withEmbedded(s, 'notes', pin.id, null) : s)) } : next })
  }
  /** 从现在起记着；以后叫一下，交回「整段还原到现在」的撤销（中间换了战役、之后又有别的改动，撤销时会说明）。 */
  function markNotes(): () => () => void { const where = d.context?.(), before = pickTouched(); return () => backTo(where, before) }
  function deleteNote(id: string): void { guard(); needFull(); noteOrThrow(id); d.write((map) => deleteNoteIn(map as Row, id)) }

  // ───── 文件夹 ─────
  const noteFolderRaw = (id: string): Row => {
    const f = (Array.isArray(rawMap().folders) ? rawMap().folders as unknown[] : []).find((x) => isObject(x) && x._id === id && x.type === NOTE_FOLDER_TYPE)
    if (!f) throw new Error('文件夹不存在')
    return f as Row
  }
  async function createNoteFolder(name: string, parent: string | null = null): Promise<string> {
    guard()
    const n = name.trim()
    if (!n) throw new Error('文件夹名字不能为空')
    if (parent && !noteFolders.value.some((f) => f.id === parent)) throw new Error('上级文件夹不存在')
    const id = docId()
    const top = Math.max(0, ...noteFolders.value.filter((f) => f.parent === parent).map((f) => f.sort), ...notes.value.filter((n) => n.folder === parent && n.pages.length > 1).map((n) => n.sort))
    const folder = await d.kernelFolder({ kind: 'clean', type: NOTE_FOLDER_TYPE, data: newFolderData(id, n, parent, top + 100) })
    d.write((map) => addFolder(map, folder))
    return id
  }
  async function editNoteFolder(id: string, change: { name?: string; parent?: string | null }): Promise<void> {
    guard()
    if (change.name !== undefined && !change.name.trim()) throw new Error('文件夹名字不能为空')
    if (change.parent !== undefined && !canMoveFolder(noteFolders.value, id, change.parent)) throw new Error('不能挪到自己或自己的下级里')
    const before = noteFolderRaw(id)
    const folder = await d.kernelFolder({ kind: 'clean', type: NOTE_FOLDER_TYPE, data: { ...structuredClone(before), ...(change.name !== undefined ? { name: change.name.trim() } : {}), ...(change.parent !== undefined ? { folder: change.parent } : {}) } })
    d.write((map) => replaceFolder(map, folder))
  }

  /**
   * 来源笔记归档（驾驶员 12-13：真文件夹）：还没归过档的来源笔记按登记的规则（体系登记在前，通用「来源 · 地图名」兜底）收进文件夹，缺的文件夹交官方 Folder 类洗后建出来。
   * 归过的记上 filed，用户之后挪走不再挪回。交回归档了几条。
   */
  let filing: Promise<number> | null = null
  function fileSourceNotes(rules: readonly SourceFolderRule[]): Promise<number> {
    if (d.readOnly.value) return Promise.resolve(0)
    filing ??= (async () => {
      const sceneName = (id: string) => d.scenes.value.find((s) => s._id === id)?.name ?? ''
      const plan = sourceFolderPlan(notes.value, d.allLayers.value, sceneName, rules)
      if (!plan.length) return 0
      const target = new Map<string, string>()
      for (const { path } of plan) {
        const k = JSON.stringify(path)
        if (target.has(k)) continue
        const found = findFolderPath(noteFolders.value, path)
        let parent = found.parent
        for (const name of found.missing) parent = await createNoteFolder(name, parent)
        if (parent) target.set(k, parent)
      }
      writeJournal((j) => plan.reduce((acc, p) => { const f = target.get(JSON.stringify(p.path)); return f ? fileNote(acc, p.id, f) : acc }, j))
      return plan.length
    })().finally(() => { filing = null })
    return filing
  }

  /**
   * 导入 FVTT 日志（.json，FVTT 日志右键「导出数据」的文件；7b ⑩，U7 决定 3）：一条或一组 JournalEntry 原样收进来（多页、页权限、秘密段原样存），
   * 交官方 JournalEntry 类洗；编号撞了换新编号，放最外层，来源记「FVTT 日志」。v9 老格式（正文在 content、没有 pages）原样收成一页。交回导入了几条。
   * to：放进哪里——into 是从最外层起的文件夹名字（有同名的就用它，没有就建），at 是已有的文件夹编号；folders 是作者自己的日志文件夹，照样建在里面。文件夹和日志一次写进去。
   * from：从单一导入入口来时，日志原件所在的来源记录编号，记在插件扩展字段 sourceDoc 上（原件留在那条来源里，以后存进全局笔记库时一起带走）。
   */
  async function importFvttJournal(text: string, from?: string): Promise<number> { return (await importJournal(text, from)).count }
  /** 同上，交回「原编号 → 落地编号」（编号撞了换新编号时，场景里的 FVTT 地图笔记标记要跟着改指，见 stores/map-import.ts）。 */
  async function importJournal(text: string, from?: string, to: { into?: readonly string[]; at?: string | null; folders?: readonly Row[] } = {}): Promise<{ count: number; ids: Record<string, string> }> {
    guard()
    if (to.at && !noteFolders.value.some((f) => f.id === to.at)) throw new Error('文件夹不存在')
    let data: unknown
    try { data = JSON.parse(text) } catch { throw new Error('不是 JSON 文件') }
    const list = (Array.isArray(data) ? data : [data]).filter(isObject)
    const entries = list.filter((j) => typeof j.name === 'string' && (Array.isArray(j.pages) || typeof j.content === 'string'))
    if (!entries.length) throw new Error('文件里没有 FVTT 日志（要有 name 和 pages）')
    const taken = new Set(notes.value.map((n) => n.id))
    const at = d.context?.()
    const out: Row[] = []
    const ids: Record<string, string> = {}
    // ── 文件夹：先算好、洗好，最后和日志一起写 ──
    const made: Row[] = [], used = new Set<string>(), docs = new Map((to.folders ?? []).filter((f) => f.type === NOTE_FOLDER_TYPE && typeof f._id === 'string').map((f) => [String(f._id), f])), landedIn = new Map<string, string | null>()
    const folderIn = async (name: string, parent: string | null, sort?: number): Promise<string> => {
      const old = noteFolders.value.find((f) => f.parent === parent && f.name === name && !used.has(f.id))
      const id = old?.id ?? docId()
      if (!old) made.push(await d.kernelFolder({ kind: 'clean', type: NOTE_FOLDER_TYPE, data: newFolderData(id, name, parent, sort ?? Math.max(0, ...noteFolders.value.filter((f) => f.parent === parent).map((f) => f.sort)) + 100) }))
      return id
    }
    let root: string | null = to.at ?? null
    for (const name of (to.into ?? []).map((x) => x.trim()).filter(Boolean)) root = await folderIn(name, root)
    /** 作者写在哪个文件夹里 → 这里的哪个文件夹；作者没带文件夹清单的，直接放进要放的那个。 */
    const placeIn = async (v: unknown, trail: readonly string[] = []): Promise<string | null> => {
      const f = typeof v === 'string' ? docs.get(v) : undefined
      if (!f || trail.includes(String(f._id))) return root
      const k = String(f._id), hit = landedIn.get(k)
      if (hit !== undefined) return hit
      const id = await folderIn(String(f.name ?? '').trim() || '没有名字的文件夹', await placeIn(f.folder, [...trail, k]), Number(f.sort) || undefined)
      used.add(id); landedIn.set(k, id)
      return id
    }
    for (const j of entries) {
      const pages = Array.isArray(j.pages) ? j.pages.map(pageFromFoundry) : [{ _id: docId(), name: j.name, type: 'text', text: { content: j.content, format: 1 } }]
      const id = typeof j._id === 'string' && j._id && !taken.has(j._id) ? j._id : docId()
      taken.add(id)
      ids[typeof j._id === 'string' && j._id ? j._id : id] = id
      const flags = isObject(j.flags) ? j.flags : {}
      const mine = isObject(flags[MAP_FLAG]) ? flags[MAP_FLAG] as Row : {}
      const { content: _c, folder: from0, ...rest } = j
      void _c
      out.push(await d.kernelJournal({ ...rest, _id: id, folder: await placeIn(from0), pages, flags: { ...flags, [MAP_FLAG]: { ...mine, ...(to.at === null ? { top: true } : {}), source: 'FVTT 日志', ...(from ? { sourceDoc: from } : {}) } } }))
    }
    stillHere(at)
    const moved = new Map(Object.entries(ids).filter(([a, b]) => a !== b))
    d.write((map) => { const b = blockForWrite(map); return { ...b, folders: [...(Array.isArray(b.folders) ? b.folders as unknown[] : []), ...made], journal: [...(Array.isArray(b.journal) ? b.journal as unknown[] : []), ...out.map((j) => followIds(j, moved))] } })
    return { count: out.length, ids }
  }

  /** 本机图片存进存档图片库（参考图、正文里的图），交回 trpg-asset/… 编号。 */
  async function storeImage(file: File): Promise<string> {
    if (!file.type.startsWith('image/')) throw new Error('这不是图片文件')
    const src = await d.storeBytes(new Uint8Array(await file.arrayBuffer()), file.type)
    if (!src) throw new Error('图片没存上（存档图片库不可用）')
    return src
  }

  return {
    notes, dropBorn, markNotes, carryNotes, putNote, repointPin, placeBoxAt, carryNote, deletePins, exportNotesText, exportAllNotesText, tidyBook, removeFolder, heldRowsOf, orderHeldAt, renameMentions, rawJournal, noteRaw, spotlight, spotNotes, noteById, visibleNotes, visibleById, noteIndex, noteFolders, holders, noteLinks, heldOf, attachScope, detachUndoable, noteDeleteImpact, exportFolderText, placeNoteAt, placePageAt, duplicateNote, createNote, createNoteNow, attachNote, detachNote, setSceneNote, renameNoteAt, setNoteTags, setNoteSecret, setPageSecret, setNotePage, deleteNoteUndoable, addNotePin, pinsOf, movePin, renamePin, deletePin, exportNoteText, renameNotePage, deleteNote,
    createNoteFolder, editNoteFolder, renameNoteFolder, beforeEcho, fileSourceNotes, importFvttJournal, importJournal, featureAnywhere, featureLabel, lostName, storeImage,
    featureImages, sceneImages, setFeatureImages, setSceneImages, removeFeatureImage, ownAssets, addOwnAsset, removeOwnAsset, assetSummary,
  }
}
