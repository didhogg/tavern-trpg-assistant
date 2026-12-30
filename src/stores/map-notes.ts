// 地图 store 的笔记段（UNIT 7；整改时从 stores/map.ts 拆出来，执行文档 P8-U7_笔记关联 §1）：存放处 C = map.journal[]（官方 JournalEntry）+ 笔记文件夹，
// 加上参考图（ref-images.ts：要素 properties.images / 地图 Scene flags / 没挂接的笔记自己）。只在 useMapStore 的 setup 里调用一次，交回的动作并进 map store。
import { legacyRefsOf } from '../core/map/content/legacy-objects'
import { sceneThings, type PinFace } from '../core/map/scene-view'
import { computed, shallowRef, type ComputedRef } from 'vue'
import { sceneRectOf } from '../core/map/scene-frame'
import { MAP_FLAG, emptyMapBlock, type SceneData } from '../core/map/data'
import { featureName, type MapLayer } from '../core/map/layers'
import { setFeatureProps } from '../core/map/content/write'
import { addFolder, replaceFolder } from '../core/map/atlas'
import { embeddedIndex, withEmbedded } from '../core/map/objects'
import { docId } from '../core/map/ids'
import {
  NOTE_FOLDER_TYPE, canMoveFolder, deleteNoteFolderIn, deleteNoteIn, renamePageIn, setPageSecretIn, fileNote, findFolderPath, newFolderData, newNoteData, noteHolders, noteRefs,
  readNoteFolders, readNotes, renameNote, setNoteFlags, setNoteSecretIn, setPageEntries, unsetPageEntries, sourceFolderPlan, withTop, type Note, type NoteFolder, type SourceFolderRule,
} from '../core/map/journal'
import { bodyEnvOf } from '../core/map/note-body'
import { holds } from '../core/map/note-cover'
import { linksIn, relabel } from '../core/map/note-tags'
import { followIds, journalForFoundry, pageFromFoundry } from '../core/map/note-html'
import { heldBy, heldRows, orderHeld, setHolderScope, withUnit, type HeldRow, type Scope } from '../core/map/note-attach'
import { isBook, openBookIn, planBook } from '../core/map/note-book'
import { boxData, boxUnder, duplicateBoxIn, headBoxes, settleKids } from '../core/map/note-kids'
import { duplicateNoteIn, placeBox, placeNote, placePage, type BoxRef } from '../core/map/note-order'
import { parseKey, refKey } from '../core/map/refs'
import { noteKey } from '../core/map/note-index'
import { readNoteLinks } from '../core/map/note-links'
import { findTokenSpot, resolveNoteHolder } from '../core/map/token-data'
import { cutDead, swapCut, type CutPatch } from '../core/map/cut'
import { NoteIndexSync } from '../core/map/note-index'
import type { Sight } from '../core/map/note-visibility'
import type { HolderRef } from '../core/map/refs'
import { parseSourceLayerId, sourceLayerScene } from '../core/map/content/views'
import { DELETED, editKey, readSources, setSourceNotes } from '../core/map/sources/records'
import { originId, type OriginNote } from '../core/map/origin-notes'
import type { OriginPlace } from './map-origins'
import { planBookPlace, type BookPin } from '../core/map/book-place'
import type { BookCut } from '../core/map/book-cut'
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
  /** 原件笔记（没动过的不在存档里，stores/map-origins.ts 生成）。 */
  origins?: () => readonly OriginNote[]
  /** 限知时还没给看的地点（图层/要素）：它上面的原件笔记也不出现。 */
  hiddenPlaces?: () => ReadonlySet<string>
  /** 画在图上的地点的名字、分类（不必整层读进画面）。 */
  originPlaces?: () => ReadonlyMap<string, OriginPlace>
}

export function useMapNotes(d: MapNotesDeps) {
  const rawMap = (): Row => (isObject(d.raw.value) ? d.raw.value : {})
  /** 每次写完收一下带下级的那几篇（note-kids.ts）：下级拿光了的变回一篇，改了名的文件夹跟着改。撤销不走这里，原样放回。 */
  const write = (fn: (map: unknown) => Row): void => d.write((map) => settleKids(fn(map)))
  const rawJournal = computed(() => rawMap().journal)
  /** 「看笔记」：删了对象后提示条上的按钮——让左栏切到「笔记」页签、只列涉及的这几篇（n 每次加一，界面据此响应）。 */
  const spotlight = shallowRef<{ ids: string[]; n: number } | null>(null)
  const spotNotes = (ids: string[]): void => { spotlight.value = { ids, n: (spotlight.value?.n ?? 0) + 1 } }
  /** 地图块原样（笔记树整理的纯函数直接读它）。 */
  const noteRaw = computed(() => rawMap())
  /** 全部笔记（所有图共用一份）。 */
  /** 导入的日志里的链接去哪：按页编号在全部日志里找。 */
  // 对象移动会替换整张场景。只让正文解析和反向索引看到它们实际使用的场景字段。
  const rawScenes = computed(() => rawMap().scenes)
  const linkedScenes = computed<Row[]>((prev) => {
    const rows = Array.isArray(rawScenes.value) ? rawScenes.value.filter(isObject) : []
    const flagsOf = (s: Row) => isObject(s.flags) ? s.flags[MAP_FLAG] : undefined
    if (prev && rows.length === prev.length && rows.every((s, i) => {
      const old = prev[i]!
      return s._id === old._id && s.name === old.name && s.journal === old.journal
        && s.journalEntryPage === old.journalEntryPage && flagsOf(s) === flagsOf(old)
    })) return prev
    return rows.map(({ _id, name, journal, journalEntryPage, flags }) => ({ _id, name, journal, journalEntryPage, flags }))
  })
  const bodyEnv = computed(() => bodyEnvOf({ journal: rawJournal.value, scenes: linkedScenes.value }))
  // ───── 原件笔记：没动过的和存档里的笔记并在一起读；来源记过去向的（变成了哪篇、删了）不再列 ─────
  // 按字段引用隔离缓存：挪动棋子/队伍/迷雾改 scenes 或 positions 时不重跑 readSources / readNoteFolders
  const rawSources = computed(() => rawMap().sources)
  const parsedSources = computed(() => readSources({ sources: rawSources.value }).sources)
  const rawFolders = computed(() => rawMap().folders)
  const sourceNotes = computed(() => new Map(parsedSources.value.map((s) => [s.id, s.notes ?? {}])))
  const origins = computed(() => (d.origins?.() ?? []).filter((o) => { const m = sourceNotes.value.get(o.source); return !!m && m[o.key] === undefined }))
  const originById = computed(() => new Map(origins.value.map((o) => [o.id, o])))
  const originAt = computed(() => {
    const m = new Map<string, OriginNote[]>()
    for (const o of origins.value) for (const h of o.holders) { const k = refKey(h), l = m.get(k); if (l) l.push(o); else m.set(k, [o]) }
    for (const l of m.values()) l.sort((a, b) => Number(a.kind === 'row') - Number(b.kind === 'row'))
    return m
  })
  /** 同一件东西的几种写法：来源带来的图钉、绘图，原件说明还按来源那一格找。 */
  const kin = (holder: HolderRef): HolderRef[] => [holder, ...legacyRefsOf(rawMap().sources, holder)]
  const originRows = (holder: HolderRef): HeldRow[] => kin(holder).flatMap((h) => originAt.value.get(refKey(h)) ?? []).map((o) => ({ note: o.id, page: null }))
  /** 笔记文件夹（官方 type = JournalEntry）。 */
  const noteFolders = computed(() => readNoteFolders(rawFolders.value))
  const ORIGIN_FOLDER_PREFIX = 'origin-scene:'
  const sameFolderName = (a: string, b: string): boolean => a.trim().toLowerCase() === b.trim().toLowerCase()
  const topFolderFor = (folders: readonly NoteFolder[], name: string): NoteFolder | undefined => {
    const key = name.trim()
    return key ? folders.find((f) => !f.parent && !f.note && sameFolderName(f.name, key)) : undefined
  }
  // 场景更新时上层会重新拼接图层数组。归档看归属，反向索引看要素，不按数组本身判断。
  const layerSceneMap = computed<Map<string, string>>((prev) => {
    const next = new Map(d.allLayers.value.map((l) => [l.id, l.scene]))
    return prev && prev.size === next.size && [...next].every(([id, scene]) => prev.get(id) === scene) ? prev : next
  })
  const sceneNamesKey = computed(() => d.scenes.value.map((s) => `${s._id}\0${(s.name ?? '').trim()}`).join('\n'))
  const sceneNameMap = computed(() => {
    const out = new Map<string, string>()
    const key = sceneNamesKey.value
    if (!key) return out
    for (const line of key.split('\n')) {
      const i = line.indexOf('\0')
      if (i > 0) out.set(line.slice(0, i), line.slice(i + 1))
    }
    return out
  })
  const originPages = new WeakMap<OriginNote, Note['pages']>()
  function originPageList(o: OriginNote): Note['pages'] {
    let pages = originPages.get(o)
    if (!pages) {
      pages = [{ id: originPage(o), name: o.name, type: 'text', get entries(): unknown[] { return o.entries() }, imported: false, src: null, exact: true, secret: false, readable: true, plain: o.text.slice(o.name.length + 1) }]
      originPages.set(o, pages)
    }
    return pages
  }
  const originPage = (o: OriginNote): string => originId(o.source, `${o.key}#page`)
  /** 原件笔记归入所属地图的同名顶层文件夹；尚无实文件夹时提供虚拟地图文件夹节点，保证全来源笔记同权显示。 */
  const originFolderMeta = computed(() => {
    const real = noteFolders.value
    const realByName = new Map<string, string>()
    let nextSort = 0
    for (const f of real) {
      if (f.parent) continue
      if (f.sort > nextSort) nextSort = f.sort
      if (!f.note) {
        const key = f.name.trim().toLowerCase()
        if (key && !realByName.has(key)) realByName.set(key, f.id)
      }
    }
    const srcs = parsedSources.value
    const layers = layerSceneMap.value
    const sceneNames = sceneNameMap.value
    const layerToScene = new Map<string, string | null>()
    const byOrigin = new Map<string, string | null>()
    const virtualMap = new Map<string, NoteFolder>()
    for (const o of origins.value) {
      const h = o.holders[0]
      if (!h) { byOrigin.set(o.id, null); continue }
      let sid = layerToScene.get(h.layer)
      if (sid === undefined) {
        sid = layers.get(h.layer) ?? sourceLayerScene(srcs, h.layer)
        layerToScene.set(h.layer, sid)
      }
      if (!sid) { byOrigin.set(o.id, null); continue }
      const sName = sceneNames.get(sid) || '未命名地图'
      const matchedId = realByName.get(sName.toLowerCase())
      if (matchedId) { byOrigin.set(o.id, matchedId); continue }
      const vid = `${ORIGIN_FOLDER_PREFIX}${sid}`
      if (!virtualMap.has(vid)) { nextSort += 100; virtualMap.set(vid, { id: vid, name: sName, parent: null, sort: nextSort }) }
      byOrigin.set(o.id, vid)
    }
    return { byOrigin, virtual: [...virtualMap.values()] }
  })
  const allNoteFolders = computed<NoteFolder[]>(() => (originFolderMeta.value.virtual.length ? [...noteFolders.value, ...originFolderMeta.value.virtual] : noteFolders.value))
  const originNoteCache = new WeakMap<OriginNote, { folder: string | null; note: Note }>()
  const originAsNote = (o: OriginNote): Note => {
    const folder = originFolderMeta.value.byOrigin.get(o.id) ?? null
    const cached = originNoteCache.get(o)
    if (cached && cached.folder === folder) return cached.note
    const note: Note = {
      id: o.id, name: o.name, folder, sort: 0, top: false, tags: [], pinned: false, group: null, secret: false, source: '', origin: null, filed: false, images: [], pages: originPageList(o), links: [], text: o.text,
    }
    originNoteCache.set(o, { folder, note })
    return note
  }
  const originNotes = computed(() => origins.value.map(originAsNote))
  const originShown = computed(() => {
    const hidden = d.hiddenPlaces?.()
    return !hidden?.size || sightNow() === 'full' ? originNotes.value : origins.value.filter((o) => o.holders.some((h) => !hidden.has(`${h.layer}/${h.feature}`))).map(originAsNote)
  })
  /** 这一步要动到的原件笔记先存成同编号的真笔记：正文、链接照原样，归入所属地图文件夹，挂在原来的地点上，来源记一笔。和那一步同一次写入。 */
  function realize(map: Row, ids: readonly (string | null | undefined)[]): Row {
    let next = map
    const srcs = parsedSources.value
    const layers = layerSceneMap.value
    const sceneNames = sceneNameMap.value
    for (const id of new Set(ids)) {
      const o = id ? originById.value.get(id) : undefined
      if (!o) continue
      let base = blockForWrite(next)
      const journal = Array.isArray(base.journal) ? base.journal as unknown[] : []
      if (journal.some((j) => isObject(j) && j._id === o.id)) continue
      const h0 = o.holders[0]
      const sid = h0 ? (layers.get(h0.layer) ?? sourceLayerScene(srcs, h0.layer)) : null
      const sName = sid ? (sceneNames.get(sid) ?? '') : ''
      let folderId: string | null = null
      if (sName) {
        const currentFolders = readNoteFolders(base.folders)
        const matched = topFolderFor(currentFolders, sName)
        if (matched) {
          folderId = matched.id
        } else {
          folderId = docId()
          const fSort = Math.max(0, ...currentFolders.filter((f) => !f.parent).map((f) => f.sort)) + 100
          base = addFolder(base, newFolderData(folderId, sName, null, fSort)) as Row
        }
      }
      const sort = Math.max(0, ...notes.value.filter((n) => n.folder === folderId && !originById.value.has(n.id)).map((n) => n.sort)) + 100
      base = { ...base, journal: [...journal, newNoteData(o.id, originPage(o), o.name, { folder: folderId, sort, entries: structuredClone(o.entries()) })] }
      for (const h of o.holders) { try { base = setHolderScope(base, h, o.id, 'whole', { newId: docId, nativeNotes }) } catch (error) { console.warn('[trpg-assistant] 这个地点已经不在图上了，笔记没挂上去', error) } }
      next = setSourceNotes(base, [{ source: o.source, key: o.key, value: o.id }]) as Row
    }
    return next
  }
  /** 只记「这里不再出现」：原件和原表一个字不动。 */
  const forget = (map: Row, ids: readonly string[]): Row => setSourceNotes(blockForWrite(map), ids.flatMap((id) => { const o = originById.value.get(id); return o ? [{ source: o.source, key: o.key, value: DELETED }] : [] })) as Row
  const isOriginNote = (id: string): boolean => originById.value.has(id)
  /** 照资料出的那一篇（存成真笔记、还没改名的也算）。 */
  const dataNames = computed(() => new Map((d.origins?.() ?? []).map((o) => [o.id, o.name])))
  const isDataNote = (n: { id: string; name: string }): boolean => dataNames.value.get(n.id) === n.name
  /** 别处（关联、图钉、正文里插链接）要指着这几篇了：先存成真的。 */
  function keepNotes(ids: readonly string[]): void { if (ids.some(isOriginNote)) write((map) => realize(map as Row, ids)) }
  /** 这个地点上动过、删过的原件笔记，原件那几篇重新出现（真的那篇不自动删）。 */
  const restorable = (holder: HolderRef): Array<{ source: string; key: string }> => (d.origins?.() ?? []).filter((o) => sourceNotes.value.get(o.source)?.[o.key] !== undefined && o.holders.some((h) => kin(holder).some((k) => refKey(h) === refKey(k)))).map((o) => ({ source: o.source, key: o.key }))
  function restoreOrigins(holder: HolderRef): () => void {
    guard()
    const list = restorable(holder)
    return undoable(() => write((map) => setSourceNotes(blockForWrite(map), list.map((x) => ({ ...x, value: null }))) as Row))
  }
  /** 存成真的行笔记：把数据行块指着的那一行的字交给搜索。 */
  const rowWords = computed(() => new Map((d.origins?.() ?? []).filter((o) => o.kind === 'row').map((o) => [`${o.source}\n${o.key}`, o.text])))
  function withRows(list: Note[]): Note[] {
    const words = rowWords.value
    if (!words.size) return list
    const inside = (v: unknown, out: string[]): string[] => {
      if (Array.isArray(v)) { for (const x of v) inside(x, out); return out }
      if (!isObject(v)) return out
      if (v.type === 'trpgRow') { const t = words.get(`${String(v.source)}\n${editKey(String(v.item), String(v.id))}`); if (t) out.push(t) } else inside(v.entries ?? v.items, out)
      return out
    }
    return list.map((n) => { let hit = false; const pages = n.pages.map((p) => { const t = p.entries ? inside(p.entries, []) : []; if (!t.length) return p; hit = true; return { ...p, rowWords: t.join('\n') } }); return hit ? { ...n, pages } : n })
  }
  const notes = computed(() => [...withRows(readNotes(rawJournal.value, { env: bodyEnv.value })), ...originNotes.value])
  const noteById = computed(() => new Map(notes.value.map((n) => [n.id, n])))
  /** 当前视角能看到的笔记（限知：受限 / 来源未明的篇不出现，受限页和秘密段去掉）。全知 = 全部。选择器、目录、搜索、联想、聚合都读这一份。 */
  const sightNow = (): Sight => d.sight?.() ?? 'limited'
  const visibleNotes = computed(() => [...withRows(readNotes(rawJournal.value, { sight: sightNow(), env: bodyEnv.value })), ...originShown.value])
  const visibleById = computed(() => new Map(visibleNotes.value.map((n) => [n.id, n])))
  /** 笔记与对象的双向索引（内存里派生，可重建，不落盘）。 */
  const indexSync = new NoteIndexSync()
  const originLinks = computed(() => origins.value.flatMap((o) => o.holders.map((holder) => ({ holder, note: o.id }))))
  const rawLinks = computed(() => rawMap().noteLinks)
  const indexLinks = computed(() => {
    const links = rawLinks.value
    return originLinks.value.length ? [...(Array.isArray(links) ? links : []), ...originLinks.value] : links
  })
  const rawRels = computed(() => rawMap().relLinks)
  const rawLayers = computed(() => rawMap().layers)
  const indexLayers = computed<Array<Pick<MapLayer, 'id' | 'features'>>>((prev) => {
    const layers = d.allLayers.value
    if (prev && layers.length === prev.length && layers.every((l, i) => l.id === prev[i]!.id && l.features === prev[i]!.features)) return prev
    return layers.map(({ id, features }) => ({ id, features }))
  })
  const noteIndex = computed(() => indexSync.sync({
    journal: rawJournal.value, scenes: linkedScenes.value, layers: rawLayers.value,
    noteLinks: indexLinks.value, relLinks: rawRels.value,
  }, indexLayers.value, bodyEnv.value))
  /** 若是虚拟地图文件夹（origin-scene:<id>），按需落盘为同名顶层实文件夹并交回其真实 ID。 */
  async function ensureOriginFolder(id: string): Promise<string> {
    if (!id.startsWith(ORIGIN_FOLDER_PREFIX)) return id
    const sid = id.slice(ORIGIN_FOLDER_PREFIX.length)
    const sName = (d.scenes.value.find((s) => s._id === sid)?.name ?? '').trim() || '未命名地图'
    const matched = topFolderFor(noteFolders.value, sName)
    if (matched) return matched.id
    return createNoteFolder(sName, null)
  }
  /** 每条笔记挂在哪（反链，现算）。 */
  const holders = computed(() => {
    const out = noteHolders(d.allLayers.value, d.scenes.value as { _id: string; journal?: unknown }[]), layers = new Map(d.allLayers.value.map((l) => [l.id, l]))
    for (const o of origins.value) out.set(o.id, o.holders.flatMap((h) => { const layer = layers.get(h.layer); return layer ? [{ kind: 'feature' as const, key: `${h.layer}/${h.feature}`, layer, featureId: h.feature, scene: layer.scene }] : [] }))
    return out
  })
  const noteOrThrow = (id: string) => { const n = noteById.value.get(id); if (!n) throw new Error('笔记不存在'); return n }
  const guard = () => { if (d.readOnly.value) throw new Error('只读，不能改') }
  /** 视角没给（旧调用）当全知；给了而不是全知（含没读出来）= 限知。 */
  const limitedNow = (): boolean => !!d.sight && d.sight() !== 'full'
  const needFull = (): void => { if (limitedNow()) throw new Error('请切到全知后操作') }
  /** 跨异步等待写入：开始时记下落点，等完再核对，变了（切了战役 / 分支 / 进了地图库）就不写、说明原因，草稿留在界面里。 */
  const stillHere = (at: string | undefined): void => { if (d.context && d.context() !== at) throw new Error('这期间切换了战役或存档分支，这次没有写入') }
  /** ids = 这次要改的几篇（原件笔记的先存成真的，同一次写入）。 */
  const writeJournal = (fn: (journal: unknown[]) => unknown[], ...ids: string[]) => {
    guard()
    const j = rawJournal.value
    if (j !== undefined && !Array.isArray(j)) throw new Error('笔记目录损坏')
    write((map) => { const base = realize(map as Row, ids); return { ...blockForWrite(base), journal: fn(Array.isArray(base.journal) ? base.journal as unknown[] : []) } })
  }
  /** 按键找地点：建一次表，几万个地点逐个问也不用每次从头扫。 */
  const featureIndex = computed(() => { const m = new Map<string, { layer: MapLayer; feature: MapLayer['features'][number] }>(); for (const layer of d.allLayers.value) for (const feature of layer.features) { const k = `${layer.id}/${feature.id}`; if (!m.has(k)) m.set(k, { layer, feature }) } return m })
  const featureAnywhere = (key: string) => featureIndex.value.get(key) ?? null
  /** 有原件笔记的地点叫什么、归哪一类；没有原件笔记的 = null（走原来那条路）。 */
  const originPlace = (holder: HolderRef): (OriginPlace & { hidden: boolean }) | null => {
    if (holder.kind !== 'feature' || !originAt.value.has(refKey(holder))) return null
    const key = `${holder.layer}/${holder.feature}`, p = d.originPlaces?.().get(key)
    return p ? { ...p, hidden: sightNow() !== 'full' && !!d.hiddenPlaces?.().has(key) } : null
  }
  const featureOrThrow = (key: string) => { const h = featureAnywhere(key); if (!h) throw new Error('这个东西已经不在图上了'); return h }
  /** 棋子挂点统一解析：同步 personId 归 actor，否则保留原棋子；写入前校验棋子仍在图上/收拢里。 */
  const resolveHolder = (h: HolderRef): HolderRef => resolveNoteHolder(rawMap(), h)
  const checkHolderAlive = (h: HolderRef): HolderRef => {
    if (h.kind === 'feature') featureOrThrow(`${h.layer}/${h.feature}`)
    if (h.kind === 'embedded' && h.field === 'tokens' && !findTokenSpot(rawMap(), h.scene, h.id)) throw new Error('这枚棋子已经不在了')
    if (h.kind === 'embedded' && h.field === 'levels') {
      const sc = d.scenes.value.find((s) => s._id === h.scene) as { levels?: Array<{ _id?: string }> } | undefined
      if (!sc?.levels?.some((l) => l._id === h.id)) throw new Error('这一层已经不在了')
    }
    return resolveHolder(h)
  }
  const featureLabel = (key: string): string | null => { const h = featureAnywhere(key); if (h) return featureName(h.layer, h.feature); const was = lostName(key); return was === null ? null : `${was}（新文件里没有）` }
  /** 换文件以后没接上的对象：图上没有它了，名字记在来源的 lost 表里（只看在不在表里，不看编号怎么写）。 */
  function lostName(key: string): string | null {
    const i = key.indexOf('/'), at = i > 0 ? parseSourceLayerId(key.slice(0, i)) : null
    const l = at ? readSources(rawMap()).sources.find((s) => s.id === at.source)?.lost?.[editKey(at.item, key.slice(i + 1))] : undefined
    return l ? l.name : null
  }

  // ───── 笔记 ─────
  /**
   * 新建一条笔记，交回编号。attach = 同时挂到这个要素上（旧入口）；holder = 同时挂到这个持有者上（整篇，统一入口）；entries = 第一页的起稿内容。
   * 新建和挂接是同一次提交：失败不留下空笔记，也不留下孤立挂接。
   */
  interface NewPin { scene: string; id: string; x: number; y: number }
  interface NewNote { name?: string; folder?: string | null; /** 写成这一篇的下级。 */ under?: string; /** 从 ＋ 建在最外层的：记一个记号，以后放到地点上也还在「我的文件夹」里。 */ top?: boolean; attach?: string; holder?: HolderRef; entries?: unknown[]; /** 同时在地图的这个位置放一个图钉指着它（同一次写入）；id = 图钉编号，先定好。 */ pin?: NewPin; /** 自己先定好的编号（同一篇可能先后从两条路写进来，后到的不重复建）。 */ id?: string }
  async function createNote(input: NewNote = {}): Promise<string> {
    const at = d.context?.(), made = newNote(input), entry = await d.kernelJournal(made.data)
    if (made.box) made.box = await d.kernelFolder({ kind: 'clean', type: NOTE_FOLDER_TYPE, data: made.box })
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
  function newNote(input: NewNote): { id: string; data: Record<string, unknown>; box: Row | null; write: (entry: unknown) => string; put: (map: Row, entry: unknown) => Row } {
    guard()
    if (input.folder && !noteFolders.value.some((f) => f.id === input.folder)) throw new Error('文件夹不存在')
    const hit = input.attach ? featureOrThrow(input.attach) : null
    const targetHolder = input.holder ? checkHolderAlive(input.holder) : undefined
    if (input.pin && !d.scenes.value.some((s) => s._id === input.pin!.scene)) throw new Error('这张地图已经不在了')
    const id = input.id ?? docId()
    // 写在一篇下面：它还装不下就连文件夹一起建
    const have = input.under ? headBoxes(rawMap()).get(input.under) : undefined, head = input.under && !have ? noteOrThrow(input.under) : null
    const boxId = have ? String(have._id) : head ? docId() : null
    const made: { box: Row | null } = { box: head ? boxData({ _id: head.id, name: head.name, folder: head.folder, sort: head.sort }, boxId!) : null }
    const into = boxId ?? input.folder ?? null
    // 官方 JournalEntry 要有名字：没给 = 地点名 / 「新笔记」（界面上全选好，直接打字就换掉）
    const name = input.name?.trim() || (hit ? featureName(hit.layer, hit.feature) : '新笔记')
    // 新笔记排在同一个文件夹的最后（手动顺序 = 建的先后）
    const sort = Math.max(0, ...notes.value.filter((n) => (n.folder ?? null) === into).map((n) => n.sort)) + 100
    const data = newNoteData(id, docId(), name, { folder: into, sort, ...(input.entries ? { entries: input.entries } : {}), ...(input.top && !into ? { flags: { top: true } } : {}) }) as Record<string, unknown>
    const put = (map: Row, entry: unknown): Row => {
      let base = blockForWrite(map)
      if (Array.isArray(base.journal) && base.journal.some((x) => isObject(x) && x._id === id)) return map as Row
      if (hit) base = setFeatureProps(base, hit.layer.id, [hit.feature.id], { note: [...noteRefs(hit.feature.properties.note), id] })
      const j = base.journal
      if (j !== undefined && !Array.isArray(j)) throw new Error('笔记目录损坏')
      if (input.under) base = boxUnder(realize(base, [input.under]), input.under, made.box).raw
      base = { ...base, journal: [...(Array.isArray(base.journal) ? base.journal as unknown[] : []), entry] }
      return targetHolder ? setHolderScope(base, targetHolder, id, 'whole', { newId: docId, nativeNotes }) : base
    }
    const commit = (entry: unknown): string => {
      guard()
      write((map) => {
        const next = put(map as Row, entry), pin = input.pin
        return pin && next !== map ? { ...next, scenes: (next.scenes as unknown[]).map((s) => (isObject(s) && s._id === pin.scene ? withPin(s, pin, id) : s)) } : next
      })
      return id
    }
    return { id, data, put, write: commit, get box() { return made.box }, set box(v: Row | null) { made.box = v } }
  }
  // ───── 挂接（统一入口：整篇 / 指定页，持有者可以是要素、地图、图块、人物、物品、资料条目；一条关系只有一个写入位置，见 core/map/note-attach.ts） ─────
  const noteLinks = computed(() => readNoteLinks(rawMap().noteLinks))
  const nativeNotes = (h: { layer: string; feature: string }): string[] => noteRefs(featureAnywhere(`${h.layer}/${h.feature}`)?.feature.properties.note)
  /** 一个持有者现在挂着哪些笔记（原生槽 + 扩展合并读取）。 */
  const heldOf = (holder: HolderRef) => { const h = resolveHolder(holder); return [...originRows(h).map((r) => ({ note: r.note, scope: 'whole' as const })), ...heldBy(rawMap(), h, nativeNotes)] }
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
    const h = scope === null ? (holder.kind === 'feature' ? (featureOrThrow(`${holder.layer}/${holder.feature}`), holder) : resolveHolder(holder)) : checkHolderAlive(holder)
    // 原件笔记从它自己的地点上拿下来 = 这里不再出现（原件不动）；别的挂法：先存成真的
    if (scope === null && originRows(h).some((r) => r.note === note)) { write((map) => forget(map as Row, [note])); return }
    const keep = scope === null ? (map: Row): Row => map : keepsTop(note)
    write((map) => keep(setHolderScope(blockForWrite(realize(map as Row, [note])), h, note, scope, { newId: docId, nativeNotes, ...(expectPages ? { expectPages } : {}) })))
  }
  /**
   * 解除一处挂接，并交回「恢复」（没挂过 = null）：恢复只在原战役 / 分支 / 空间里、且这里还没又挂上这篇时才写，
   * 6 秒撤销窗口里换了战役、又挂了别的范围，都不覆盖。
   */
  function detachUndoable(holder: HolderRef, note: string): (() => void) | null {
    const h = resolveHolder(holder)
    if (originRows(h).some((r) => r.note === note)) return undoable(() => write((map) => forget(map as Row, [note])))
    const was = heldOf(h).find((x) => x.note === note)?.scope ?? null
    const where = d.context?.()
    attachScope(h, note, null)
    if (!was) return null
    return () => {
      guard(); stillHere(where)
      if (heldOf(h).some((x) => x.note === note)) throw new Error('这里已经又挂上这篇笔记了，不再恢复')
      attachScope(h, note, was)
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
    const undo = await undoableLater(() => d.edit(sceneId, (sc) => withEmbedded(sc, 'notes', id, { _id: id, entryId: note, pageId: page, ...official(sc, at), flags: { [MAP_FLAG]: { pin: true } } }), () => stillHere(where), (map) => keepsTop(note)(realize(map as Row, [note]))))
    return { id, undo }
  }
  /** 这张图上插件放的笔记图钉（按视角过滤：指向看不到的篇 / 页的不返回，名字也只从看得到的内容取；指向已删笔记的留着，标「已删」）。 */
  /** 图钉现在叫什么；指着的那篇 / 那页这个视角看不见 = null（整件当没有）。场景名单（sceneThings）和图钉图层都问它。 */
  /** 图钉名字只看这些：没变就还用原来那个函数，场景名单的缓存才用得上。 */
  const pinKey = computed(() => JSON.stringify([(Array.isArray(rawJournal.value) ? rawJournal.value : []).flatMap((j) => (isObject(j) ? [String(j._id)] : [])), [...visibleById.value.values()].map((n) => [n.id, n.name, n.pages.map((x) => [x.id, x.name])])]))
  const pinFace = computed((): PinFace => {
    const [ids, shown] = JSON.parse(pinKey.value) as [string[], Array<[string, string, Array<[string, string]>]>]
    const raw = new Set(ids), seen = new Map(shown.map(([id, name, pages]) => [id, { name, pages: pages.map(([pid, pname]) => ({ id: pid, name: pname })) }]))
    return (p) => {
      const note = typeof p.entryId === 'string' && p.entryId ? p.entryId : null, page = typeof p.pageId === 'string' && p.pageId ? p.pageId : null
      const rawHas = !!note && raw.has(note), vis = note ? seen.get(note) : undefined
      if (note && rawHas && (!vis || (page && !vis.pages.some((x) => x.id === page)))) return null
      const pg = vis && page ? vis.pages.find((x) => x.id === page) : undefined
      const label = typeof p.text === 'string' && p.text.trim() ? p.text.trim() : pg?.name || vis?.name || ''
      const mine = isObject(p.flags) && isObject(p.flags[MAP_FLAG]) && (p.flags[MAP_FLAG] as Row).pin === true
      return { name: label || (!mine ? '' : note && rawHas ? '笔记图钉' : '笔记图钉（笔记已删）'), gone: mine && !(note && rawHas) }
    }
  })
  /** 导入的场景图钉指着哪一篇；限知下看不到那篇 = null（和本插件自己的图钉同一套判断）。 */
  function pinnedBy(sceneId: string, id: string): { note: string; page: string | null } | null {
    const sc = d.scenes.value.find((s) => s._id === sceneId) as Row | undefined
    const p = (sc && Array.isArray(sc.notes) ? sc.notes as Row[] : []).find((x) => x._id === id)
    if (!p || typeof p.entryId !== 'string' || !p.entryId || !pinFace.value(p)) return null
    return { note: p.entryId, page: typeof p.pageId === 'string' && p.pageId ? p.pageId : null }
  }
  const pinFaces = computed(() => ({ pin: pinFace.value }))
  /** imported：导入地图自带的图钉也要（左栏分组、「出现在」、定位）；画布的图钉层和拖动不要，它们由场景物件那层画。 */
  function pinsOf(sceneId: string, opts: { imported?: boolean } = {}): Array<{ id: string; note: string | null; page: string | null; x: number; y: number; name: string; gone: boolean }> {
    const sc = d.scenes.value.find((s) => s._id === sceneId) as Row | undefined
    const out: Array<{ id: string; note: string | null; page: string | null; x: number; y: number; name: string; gone: boolean }> = []
    if (!sc) return out
    for (const t of sceneThings(sc, { limited: (d.sight?.() ?? 'limited') === 'limited' }, pinFaces.value).list) {
      if (!(t.pinned || (opts.imported && t.collection === 'notes')) || t.shape.type !== 'point') continue
      const p = (sc.notes as Row[]).find((x) => x._id === t.id)!
      out.push({ id: t.id, note: !t.gone && typeof p.entryId === 'string' ? p.entryId : null, page: typeof p.pageId === 'string' && p.pageId ? p.pageId : null, x: t.shape.x, y: t.shape.y, name: t.name, gone: !!t.gone })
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
  /** 删几个图钉（只删标记，笔记还在；withNotes = 上面的笔记也删，还放在别处的不删），它的关联断开，合成一步；交回「恢复」（放回原位置和原叠放次序）。 */
  async function deletePins(sceneId: string, ids: readonly string[], opts: { withNotes?: boolean } = {}): Promise<() => Promise<void>> {
    guard()
    const sc0 = d.scenes.value.find((s) => s._id === sceneId) as Row | undefined, was = ids.map((id) => { const p = pinRaw(sceneId, id); if (!p || !sc0) throw new Error('这个图钉已经不在了'); return { id, at: embeddedIndex(sc0, 'notes', id), keep: structuredClone(p) } }).sort((a, b) => a.at - b.at)
    const where = d.context?.()
    let cut: CutPatch | null = null
    const lost = new Set(ids.map((id) => refKey({ kind: 'embedded', scene: sceneId, field: 'notes', id })))
    await d.edit(sceneId, (sc) => was.reduce((x, p) => withEmbedded(x, 'notes', p.id, null), sc), () => stillHere(where), (map) => { const r = cutDead(rawMap() as Row, map, (x) => lost.has(refKey(x)), opts); cut = r.patch; return r.map })
    return async () => {
      guard()
      if (was.some((p) => pinRaw(sceneId, p.id))) throw new Error('这个图钉已经回来了')
      await d.edit(sceneId, (sc) => was.reduce((x, p) => withEmbedded(x, 'notes', p.id, p.keep, p.at), sc), () => stillHere(where), (map) => (cut ? swapCut(map, cut, 'before') : map))
    }
  }
  const deletePin = (sceneId: string, id: string): Promise<() => Promise<void>> => deletePins(sceneId, [id])
  /** page = 只导出好几页的日志里的这一篇：一条日志，只带这一页，名字用页名。 */
  /** 导出用：存档里的笔记，加上这几篇原件笔记照「存成真的」会有的样子（只读，不写）。 */
  const journalWith = (ids: readonly string[]): Row[] => { const j = (realize(rawMap() as Row, ids) as Row).journal; return (Array.isArray(j) ? j : []).filter(isObject) as Row[] }
  /** 把一篇笔记的原样 JournalEntry 导出成 FVTT 日志文件的文字（和「导入笔记文件」同一格式，多页、插件的标记、秘密都原样；限知下不给，免得导出过滤后的残缺副本）。 */
  function exportNoteText(id: string, page: string | null = null): string {
    if (d.sight?.() !== 'full') throw new Error('请切到全知后再导出（限知下看到的是过滤后的内容，不能当完整备份）')
    const raw = journalWith([id]).find((j) => j._id === id)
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
    if (isOriginNote(id)) return undoable(() => write((map) => forget(map as Row, [id])))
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
      write((map) => {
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
  const placeNoteAt = (id: string, to: { folder: string | null; before: string | null }): (() => void) => { guard(); noteOrThrow(id); return undoable(() => write((map) => placeNote(blockForWrite(realize(map as Row, [id])), id, to))) }
  /** 文件夹（好几页的日志也算）换位置、换上级。 */
  const placeBoxAt = (box: BoxRef, to: { parent: string | null; before: BoxRef | null }): (() => void) => { guard(); return undoable(() => write((map) => placeBox(blockForWrite(map), box, to))) }
  /** 一篇放到一个东西上（to），或从一个东西上拿下来（from），或从这里挪到那里；合成一步，交回撤销。 */
  function carryNote(u: HeldRow, o: { from?: HolderRef | null; to?: HolderRef | null; before?: HeldRow | null }): () => void {
    guard()
    if (o.from?.kind === 'feature') featureOrThrow(`${o.from.layer}/${o.from.feature}`)
    const from = o.from ? resolveHolder(o.from) : null
    const to = o.to ? checkHolderAlive(o.to) : null
    const same = !!from && !!to && refKey(from) === refKey(to)
    const deps = { newId: docId, nativeNotes }, keep = to ? keepsTop(u.note) : (map: Row): Row => map
    const own = from ? originRows(from).some((r) => r.note === u.note) : false
    if (own && !to) return undoable(() => write((map) => forget(map as Row, [u.note])))
    return undoable(() => write((map) => { const b = blockForWrite(realize(map as Row, [u.note])), on = to ? keep(withUnit(b, to, u, true, deps, o.before ?? null)) : b; return from && !same ? withUnit(on, from, u, false, deps) : on }))
  }
  /** 几篇一起放到一个东西上：一次写入，交回撤销。 */
  function carryNotes(units: readonly HeldRow[], to: HolderRef): () => void {
    guard()
    const target = checkHolderAlive(to)
    const keeps = units.map((u) => { noteOrThrow(u.note); return keepsTop(u.note) }), deps = { newId: docId, nativeNotes }
    return undoable(() => write((map) => units.reduce((b, u, i) => keeps[i]!(withUnit(b, target, u, true, deps)), blockForWrite(realize(map as Row, units.map((u) => u.note))))))
  }
  /** 一篇放到几个东西上、地图的几个位置上（各放一个图钉）：合成一步撤销，中间出错就都不放。 */
  async function putNote(u: HeldRow, o: { holders: readonly HolderRef[]; spots: ReadonlyArray<{ scene: string; x: number; y: number }> }): Promise<() => void> {
    guard(); noteOrThrow(u.note)
    const holders: HolderRef[] = [], seen = new Set<string>()
    for (const rawH of o.holders) { const h = checkHolderAlive(rawH), k = refKey(h); if (!seen.has(k)) { seen.add(k); holders.push(h) } }
    const at = d.context?.(), before = pickTouched(), keep = keepsTop(u.note), deps = { newId: docId, nativeNotes }, scenes = [...new Set(o.spots.map((s) => s.scene))]
    const on = (map: Row): Row => keep(holders.reduce((b, h) => withUnit(b, h, u, true, deps), blockForWrite(realize(map, [u.note]))))
    let wrote = false
    try {
      return await undoableLater(async () => {
        if (!scenes.length) { write((map) => on(map as Row)); return }
        for (const s of scenes) { await d.edit(s, (sc) => o.spots.filter((x) => x.scene === s).reduce((b, p) => withPin(b, { ...p, id: docId() }, u.note, u.page), sc), () => { guard(); stillHere(at) }, wrote ? undefined : on); wrote = true }
      })
    } catch (e) { if (wrote && d.context?.() === at) putBack(before); throw e }
  }
  /** 图钉换成指着另一篇；位置、名字、说明都不动。 */
  async function repointPin(sceneId: string, id: string, u: HeldRow): Promise<() => void> {
    guard(); noteOrThrow(u.note)
    const p = pinRaw(sceneId, id), at = d.context?.()
    if (!p) throw new Error('这个图钉已经不在了')
    return undoableLater(() => d.edit(sceneId, (sc) => withEmbedded(sc, 'notes', id, { ...p, entryId: u.note, pageId: u.page }), () => stillHere(at), (map) => keepsTop(u.note)(realize(map as Row, [u.note]))))
  }
  const placePageAt = (note: string, page: string, before: string | null): (() => void) => { guard(); noteOrThrow(note); return undoable(() => write((map) => placePage(blockForWrite(realize(map as Row, [note])), note, page, before))) }
  /**
   * 整理一本好几页的日志之前先拆成普通文件夹（稿 §9.1），再做 then；合成一步，交回撤销和拆出来的去处。只有一页的不拆，直接做 then。
   * 文件夹和每一篇先各过一遍官方类，都好了才一次写进去；中间出错什么都不写。then 里 noteOf(页) = 那一页现在在哪一篇。
   */
  async function tidyBook(note: string, then?: (raw: Row, at: { folder: string | null; noteOf: (page: string) => string }) => Row): Promise<{ undo: () => void; folder: string | null; noteOf: (page: string) => string }> {
    guard()
    if (isOriginNote(note)) { // 原件笔记只有一页、在最外层：和那一步同一次写入里存成真的
      const at = { folder: null, noteOf: () => note }
      return { undo: undoable(() => write((map) => { const b = blockForWrite(realize(map as Row, [note])); return then ? then(b, at) : b })), ...at }
    }
    const raw = (Array.isArray(rawJournal.value) ? rawJournal.value : []).find((j) => isObject(j) && j._id === note) as Row | undefined
    if (!raw) throw new Error('笔记不存在')
    if (!isBook(raw)) {
      const at = { folder: typeof raw.folder === 'string' && raw.folder ? raw.folder : null, noteOf: () => note }
      return { undo: undoable(() => { if (then) write((map) => then(blockForWrite(map), at)) }), ...at }
    }
    const where = d.context?.(), plan = planBook(blockForWrite(rawMap()), note, docId)
    const [folder, ...rows] = await Promise.all([d.kernelFolder({ kind: 'clean', type: NOTE_FOLDER_TYPE, data: plan.folder }), ...plan.entries.map((e) => d.kernelJournal(structuredClone(e.data)))])
    guard(); stillHere(where)
    const entries = new Map(plan.entries.map((e, i) => [e.page, rows[i]!])), at = { folder: String(folder!._id), noteOf: (page: string) => String(entries.get(page)?._id ?? note) }
    const undo = undoable(() => write((map) => { const b = openBookIn(blockForWrite(map), plan, folder!, entries); return then ? then(b, at) : b }))
    return { undo, ...at }
  }
  /** 放到一篇身上当下级：它还装不下就建文件夹，和 then 那一步同一次写入。交回撤销和装它下级的文件夹。 */
  async function underNote(note: string, then?: (raw: Row, folder: string) => Row): Promise<{ undo: () => void; folder: string }> {
    guard()
    const n = noteOrThrow(note), have = headBoxes(rawMap()).get(note), where = d.context?.()
    const made = have ? null : await d.kernelFolder({ kind: 'clean', type: NOTE_FOLDER_TYPE, data: boxData({ _id: note, name: n.name, folder: n.folder, sort: n.sort }, docId()) })
    guard(); stillHere(where)
    const folder = String((have ?? made!)._id)
    const undo = undoable(() => write((map) => { const b = boxUnder(blockForWrite(realize(map as Row, [note])), note, made).raw; return then ? then(b, folder) : b }))
    return { undo, folder }
  }
  /** 一个东西上的几篇，照存着的先后，一行一篇（整篇的 page = null）。 */
  const heldRowsOf = (holder: HolderRef): HeldRow[] => { const h = resolveHolder(holder); return [...originRows(h), ...heldRows(rawMap(), h, nativeNotes)] }
  /** 同一个东西上的几篇排先后：给看得见的那几篇的新先后，看不见的留在原位。 */
  const orderHeldAt = (holder: HolderRef, order: readonly HeldRow[]): (() => void) => { guard(); const h = checkHolderAlive(holder), own = new Set(originRows(h).map((r) => r.note)); return undoable(() => write((map) => orderHeld(blockForWrite(map), h, order.filter((r) => !own.has(r.note)), { newId: docId, nativeNotes }))) }
  /** 复制一篇成独立一份（同文件夹）；holder 给了 = 只改这一处的挂接，原文其余挂接不动。 */
  function duplicateNote(id: string, holder?: HolderRef): { note: string; undo: () => void } {
    guard(); noteOrThrow(id)
    const target = holder ? checkHolderAlive(holder) : undefined
    if (!target && headBoxes(rawMap()).has(id)) {
      let made = ''
      const undo = undoable(() => write((map) => { const r = duplicateBoxIn(blockForWrite(map), id, docId, (row, next) => { const one = duplicateNoteIn({ journal: [row] }, { note: String(row._id), newNote: next, newId: docId, suffix: '' }); return (one.raw.journal as Row[])[1]! }); made = r.note; return r.raw }))
      return { note: made, undo }
    }
    const copy = docId()
    const scope = target ? heldOf(target).find((x) => x.note === id)?.scope ?? null : null
    const undo = undoable(() => write((map) => {
      const r = duplicateNoteIn(blockForWrite(realize(map as Row, [id])), { note: id, newNote: copy, newId: docId })
      if (!target || !scope) return r.raw
      const pages = scope === 'whole' ? 'whole' : scope.map((p) => r.pages.get(p)).filter((x): x is string => !!x)
      return setHolderScope(setHolderScope(r.raw, target, id, null, { newId: docId, nativeNotes }), target, copy, pages, { newId: docId, nativeNotes })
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
  /**
   * 导出的几篇里有带下级的：连它们到 root（不给 = 最外层）的文件夹一起写进去，导回来层级和那一格都在。没有带下级的照旧只有日志。
   */
  function packed(rows: readonly Row[], root: string | null = null): string {
    const all = (Array.isArray(rawMap().folders) ? rawMap().folders as unknown[] : []).filter((f): f is Row => isObject(f) && f.type === NOTE_FOLDER_TYPE), byId = new Map(all.map((f) => [String(f._id), f])), want = new Set<string>()
    for (const r of rows) for (let id = typeof r.folder === 'string' ? r.folder : ''; id && byId.has(id) && !want.has(id); id = id === root ? '' : String(byId.get(id)!.folder ?? '')) want.add(id)
    const boxed = [...headBoxes(rawMap()).values()].some((f) => want.has(String(f._id)))
    return JSON.stringify([...(boxed ? all.filter((f) => want.has(String(f._id))).map((f) => (String(f._id) === root ? { ...f, folder: null } : f)) : []), ...journalForFoundry(rows as Row[])], null, 1)
  }
  /** 全部笔记的原样文字；限知下不给。 */
  function exportAllNotesText(): string {
    if (limitedNow()) throw new Error('请切到全知后操作')
    return packed(journalWith(origins.value.map((o) => o.id)))
  }
  /** 这几篇的原样文字（整条日志导出）；限知下不给。 */
  function exportNotesText(ids: ReadonlySet<string>): string {
    if (limitedNow()) throw new Error('请切到全知后操作')
    const rows = journalWith([...ids]).filter((j) => ids.has(String(j._id)))
    if (!rows.length) throw new Error('这里还没有笔记')
    return packed(rows)
  }
  /** 一个文件夹（含下级）里全部笔记的原样文字（和「导入笔记文件」同一格式）；限知下不给。 */
  function exportFolderText(folderId: string): { text: string; count: number } {
    if (limitedNow()) throw new Error('请切到全知后操作')
    const ids = new Set<string>([folderId])
    for (let grew = true; grew;) { grew = false; for (const f of noteFolders.value) if (f.parent && ids.has(f.parent) && !ids.has(f.id)) { ids.add(f.id); grew = true } }
    const rows = (Array.isArray(rawJournal.value) ? rawJournal.value : []).filter((j): j is Row => isObject(j) && typeof j.folder === 'string' && ids.has(j.folder))
    if (!rows.length) throw new Error('这个文件夹里还没有笔记')
    return { text: packed(rows, folderId), count: rows.length }
  }
  /** 改名，交回撤销。 */
  const renameNoteAt = (id: string, name: string): (() => void) => undoable(() => writeJournal((j) => renameNote(j, id, name), id))
  /** 删文件夹：里面的移到上一级，或连子文件夹和笔记一起删；一步撤销。 */
  const removeFolder = (id: string, withContents: boolean): (() => void) => { guard(); if (withContents) needFull(); return undoable(() => write((map) => deleteNoteFolderIn(blockForWrite(map), id, withContents))) }
  function setNoteTags(id: string, tags: string[]): void { writeJournal((j) => setNoteFlags(j, id, { tags }), id) }
  /** 整篇 / 一页标成秘密（限知看不到；两处取更严者）。 */
  function setNoteSecret(id: string, secret: boolean): void { writeJournal((j) => setNoteSecretIn(j, id, secret), id) }
  function setPageSecret(id: string, pageId: string, secret: boolean): void { writeJournal((j) => setPageSecretIn(j, id, pageId, secret), id) }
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
    // 正文里新插的链接指着原件笔记：那几篇一起存成真的
    writeJournal((j) => setPageEntries(j, id, pageId, entries), id, ...linksIn(entries).flatMap((l) => (l.target.kind === 'note' ? [l.target.note] : [])))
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
  const renameNotePage = (id: string, pageId: string, name: string): (() => void) => undoable(() => writeJournal((j) => renamePageIn(j, id, pageId, name), id))
  const renameNoteFolder = (id: string, name: string): Promise<() => void> => undoableLater(() => editNoteFolder(id, { name }))
  /** 彻底删除：同时从所有要素和地图上摘掉（参考图不动）。 */
  /** 刚在窗口里写出来、最后又清空了的一篇：连同一起放的图钉收掉，不留空的。 */
  function dropBorn(id: string, pin?: NewPin): void {
    guard()
    write((map) => { const next = deleteNoteIn(map as Row, id); return pin ? { ...next, scenes: (next.scenes as unknown[]).map((s) => (isObject(s) && s._id === pin.scene ? withEmbedded(s, 'notes', pin.id, null) : s)) } : next })
  }
  /** 从现在起记着；以后叫一下，交回「整段还原到现在」的撤销（中间换了战役、之后又有别的改动，撤销时会说明）。 */
  function markNotes(): () => () => void { const where = d.context?.(), before = pickTouched(); return () => backTo(where, before) }
  function deleteNote(id: string): void { guard(); needFull(); noteOrThrow(id); write((map) => (isOriginNote(id) ? forget(map as Row, [id]) : deleteNoteIn(map as Row, id))) }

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
    write((map) => addFolder(map, folder))
    return id
  }
  async function editNoteFolder(id: string, change: { name?: string; parent?: string | null }): Promise<void> {
    guard()
    if (change.name !== undefined && !change.name.trim()) throw new Error('文件夹名字不能为空')
    if (change.parent !== undefined && !canMoveFolder(noteFolders.value, id, change.parent)) throw new Error('不能挪到自己或自己的下级里')
    const before = noteFolderRaw(id)
    const folder = await d.kernelFolder({ kind: 'clean', type: NOTE_FOLDER_TYPE, data: { ...structuredClone(before), ...(change.name !== undefined ? { name: change.name.trim() } : {}), ...(change.parent !== undefined ? { folder: change.parent } : {}) } })
    write((map) => replaceFolder(map, folder))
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
  async function importJournal(text: string, from?: string, to: { into?: readonly string[]; at?: string | null; folders?: readonly Row[]; /** 正文里的链接原样放着，由调用方按自己的关系改（模组导入）。 */ keepLinks?: boolean } = {}): Promise<{ count: number; ids: Record<string, string> }> {
    guard()
    if (to.at && !noteFolders.value.some((f) => f.id === to.at)) throw new Error('文件夹不存在')
    let data: unknown
    try { data = JSON.parse(text) } catch { throw new Error('不是 JSON 文件') }
    const list = (Array.isArray(data) ? data : [data]).filter(isObject)
    const entries = list.filter((j) => typeof j.name === 'string' && (Array.isArray(j.pages) || typeof j.content === 'string'))
    /** 文件里自己带的文件夹（带下级的笔记导出时写进去的）。 */
    const shipped = list.filter((j) => j.type === NOTE_FOLDER_TYPE && !j.pages)
    if (!entries.length) throw new Error('文件里没有 FVTT 日志（要有 name 和 pages）')
    const taken = new Set(notes.value.map((n) => n.id))
    const at = d.context?.()
    const out: Row[] = []
    const ids: Record<string, string> = {}
    // ── 文件夹：先算好、洗好，最后和日志一起写 ──
    const made: Row[] = [], used = new Set<string>(), docs = new Map([...shipped, ...(to.folders ?? [])].filter((f) => f.type === NOTE_FOLDER_TYPE && typeof f._id === 'string').map((f) => [String(f._id), f])), landedIn = new Map<string, string | null>()
    /** head = 这个文件夹是哪一篇的下级：另建一个，不和同名的合。 */
    const folderIn = async (name: string, parent: string | null, sort?: number, head?: string): Promise<string> => {
      const old = head ? undefined : noteFolders.value.find((f) => f.parent === parent && f.name === name && !f.note && !used.has(f.id))
      const id = old?.id ?? docId()
      if (!old) { const data = newFolderData(id, name, parent, sort ?? Math.max(0, ...noteFolders.value.filter((f) => f.parent === parent).map((f) => f.sort)) + 100); made.push(await d.kernelFolder({ kind: 'clean', type: NOTE_FOLDER_TYPE, data: head ? { ...data, flags: { [MAP_FLAG]: { note: head } } } : data })) }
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
      const head = isObject(f.flags) && isObject(f.flags[MAP_FLAG]) ? ids[String((f.flags[MAP_FLAG] as Row).note ?? '')] : undefined
      const id = await folderIn(String(f.name ?? '').trim() || '没有名字的文件夹', await placeIn(f.folder, [...trail, k]), Number(f.sort) || undefined, head)
      used.add(id); landedIn.set(k, id)
      return id
    }
    const landed = entries.map((j) => { const id = typeof j._id === 'string' && j._id && !taken.has(j._id) ? j._id : docId(); taken.add(id); ids[typeof j._id === 'string' && j._id ? j._id : id] = id; return { j, id } })
    for (const { j, id } of landed) {
      const pages = Array.isArray(j.pages) ? j.pages.map(pageFromFoundry) : [{ _id: docId(), name: j.name, type: 'text', text: { content: j.content, format: 1 } }]
      const flags = isObject(j.flags) ? j.flags : {}
      const mine = isObject(flags[MAP_FLAG]) ? flags[MAP_FLAG] as Row : {}
      const { content: _c, folder: from0, ...rest } = j
      void _c
      out.push(await d.kernelJournal({ ...rest, _id: id, folder: await placeIn(from0), pages, flags: { ...flags, [MAP_FLAG]: { ...mine, ...(to.at === null ? { top: true } : {}), source: 'FVTT 日志', ...(from ? { sourceDoc: from } : {}) } } }))
    }
    stillHere(at)
    const moved = new Map(Object.entries(ids).filter(([a, b]) => a !== b))
    write((map) => { const b = blockForWrite(map); return { ...b, folders: [...(Array.isArray(b.folders) ? b.folders as unknown[] : []), ...made], journal: [...(Array.isArray(b.journal) ? b.journal as unknown[] : []), ...(to.keepLinks ? out : out.map((j) => followIds(j, moved)))] } })
    return { count: out.length, ids }
  }

  /** 这本书的正文还有没有要写的（只算不写）：都齐了 = 不用动存档。 */
  function bookDue(cut: BookCut, opts: { full: boolean; pins: readonly BookPin[] }): boolean {
    const p = planBookPlace(rawMap(), { cut, ...opts, maps: [], newScenes: new Set(), source: '' })
    return [p.folders, p.notes, p.moves, p.attaches, p.drop, p.record].some((x) => x.length)
  }
  /** 把切好的书放进笔记：缺的建上、图钉挂上、哪一节变成哪篇记在来源上，一次写完。pins = 这个战役里这本书的全部图钉。 */
  async function putBook(cut: BookCut, opts: { full: boolean; pins: readonly BookPin[]; newScenes: ReadonlySet<string>; overwritten?: ReadonlySet<string>; source: string; /** 哪张库里的图放成了哪张战役图：记下来，删掉的不再补。 */ maps: ReadonlyArray<{ map: string; scene: string }>; signal?: AbortSignal }): Promise<{ notes: number; problems: string[] }> {
    guard()
    const at = d.context?.()
    const plan = planBookPlace(rawMap(), { cut, ...opts })
    const folders: Row[] = [], notes: Row[] = []
    // 一批一批交官方类洗，几千篇时不一次全压进小窗
    for (let i = 0; i < plan.folders.length; i += 50) folders.push(...await Promise.all(plan.folders.slice(i, i + 50).map((data) => d.kernelFolder({ kind: 'clean', type: NOTE_FOLDER_TYPE, data }))))
    for (let i = 0; i < plan.notes.length; i += 50) notes.push(...await Promise.all(plan.notes.slice(i, i + 50).map((data) => d.kernelJournal(data))))
    stillHere(at)
    opts.signal?.throwIfAborted() // 写笔记这一步也能停：抛出去，导入整个退回
    write((map) => {
      let b = blockForWrite(map) as Row
      const gone = new Set(plan.drop), move = new Map(plan.moves.map((m) => [m.note, m.folder]))
      const journal = [...(Array.isArray(b.journal) ? b.journal as Row[] : []).filter((n) => !gone.has(String(n._id))).map((n) => (move.has(String(n._id)) ? { ...n, folder: move.get(String(n._id)), sort: 0 } : n)), ...notes]
      b = { ...b, folders: [...(Array.isArray(b.folders) ? b.folders as unknown[] : []), ...folders], journal }
      for (const a of plan.attaches) b = setFeatureProps(b, a.layer, [a.feature], { note: a.notes.length ? a.notes : undefined }) as Row
      const whole = new Map(plan.scenes.map((x) => [x.scene, x.note]))
      if (whole.size) b = { ...b, scenes: (b.scenes as Row[]).map((s) => (whole.has(String(s._id)) ? { ...s, journal: whole.get(String(s._id)), journalEntryPage: null } : s)) }
      return setSourceNotes(b, [...plan.record, ...opts.maps.map((m) => ({ source: opts.source, key: editKey('map', m.map), value: m.scene }))]) as Row
    })
    const missing = cut.missing.length ? [`书目里写了、正文里没有的小节 ${cut.missing.length} 个：${cut.missing.slice(0, 5).join('、')}${cut.missing.length > 5 ? ' 等' : ''}`] : []
    return { notes: notes.length, problems: missing }
  }

  /** 本机图片存进存档图片库（参考图、正文里的图），交回 trpg-asset/… 编号。 */
  async function storeImage(file: File): Promise<string> {
    if (!file.type.startsWith('image/')) throw new Error('这不是图片文件')
    const src = await d.storeBytes(new Uint8Array(await file.arrayBuffer()), file.type)
    if (!src) throw new Error('图片没存上（存档图片库不可用）')
    return src
  }

  return {
    notes, dropBorn, markNotes, carryNotes, putNote, repointPin, placeBoxAt, carryNote, deletePins, exportNotesText, exportAllNotesText, tidyBook, underNote, removeFolder, heldRowsOf, orderHeldAt, renameMentions, rawJournal, noteRaw, originPlace, isOriginNote, isDataNote, keepNotes, restorable, restoreOrigins, spotlight, spotNotes, noteById, visibleNotes, visibleById, noteIndex, noteFolders, allNoteFolders, ensureOriginFolder, holders, noteLinks, heldOf, attachScope, detachUndoable, noteDeleteImpact, exportFolderText, placeNoteAt, placePageAt, duplicateNote, createNote, createNoteNow, attachNote, detachNote, setSceneNote, renameNoteAt, setNoteTags, setNoteSecret, setPageSecret, setNotePage, deleteNoteUndoable, addNotePin, pinsOf, pinnedBy, pinFace, movePin, renamePin, deletePin, exportNoteText, renameNotePage, deleteNote,
    createNoteFolder, editNoteFolder, renameNoteFolder, putBook, bookDue, beforeEcho, fileSourceNotes, importFvttJournal, importJournal, featureAnywhere, featureLabel, lostName, storeImage,
  }
}
