// 各读取器交关系（P8-5-R R1，规划 §4.3）。用哪一支由读取器登记自己写明（sources/registry.ts 的 relate），这里只按那个词分派。
//   不写 relate = 'file'：一份文件自己就是底图或数据。
import { crsConverter } from '../crs'
import { readerSpec } from '../sources/registry'
import type { SourceDoc } from '../sources/records'
import type { CatalogItem } from '../sources/types'
import { crsOf } from './views'
import { georefFromGdal, homeOf, sourceCan, type CanBe } from './home'
import type { ImportAnalysis, LibraryMapId } from './import'
import { tileFactOf } from './facts'
import { boxOfGeoref, locate, type Eyes, type Shape } from './locate'
import { type MapRelations, type Relation, type RelEnd, type RelNode } from './relations'

type Doc = Record<string, unknown>
const isObj = (v: unknown): v is Doc => !!v && typeof v === 'object' && !Array.isArray(v)
const list = (v: unknown): Doc[] => (Array.isArray(v) ? v.filter(isObj) : [])
const str = (v: unknown): string => (typeof v === 'string' ? v : '')

/** 读一项的对象（分析时这一项可能还没读进来）。 */
export type ReadItem = (source: string, item: string) => Promise<unknown[]>
interface Ctx { a: ImportAnalysis; doc: SourceDoc; can: CanBe; items: CatalogItem[]; read: ReadItem; out: MapRelations }
type Relater = (c: Ctx) => void | Promise<void>

const stem = (name: string): string => name.replace(/\.[^.]+$/, '')
const node = (c: Ctx, n: RelNode): void => { if (!c.out.nodes.some((x) => x.role === n.role && x.end.source === n.end.source && x.end.item === n.end.item)) c.out.nodes.push(n) }
const rel = (c: Ctx, kind: Relation['kind'], from: RelEnd, to: RelEnd, why: string): void => { c.out.relations.push({ kind, from, to, sure: 'stated', why }) }

/** 坐标系写法 → 能不能放在一起的标记：同一颗星球上认得的都能互相换算，算一套（架空世界自己的星球按椭球大小和本初子午线分开）；认不出的只和写法完全相同的一套。 */
function frameOfCrs(crs: string | undefined): string | undefined {
  if (!crs?.trim()) return undefined
  if (crsConverter(crs).kind === 'unknown' && !/(ELLIPSOID|SPHEROID)\[/i.test(crs)) return crs
  const radius = Number(/(?:ELLIPSOID|SPHEROID)\["[^"]*",\s*([\d.]+)/i.exec(crs)?.[1] ?? NaN)
  if (!Number.isFinite(radius) || (radius > 6_350_000 && radius < 6_385_000)) return 'earth'
  return `星球 ${radius} / ${/PRIMEM\["[^"]*",\s*([-\d.]+)/i.exec(crs)?.[1] ?? '0'}`
}
function frameOf(reader: string, items: readonly CatalogItem[]): Pick<RelNode, 'frame' | 'crs' | 'assumed'> {
  const spec = readerSpec(reader).frame
  if (spec) return { frame: spec }
  for (const it of items) {
    const crs = typeof it.detail.frame === 'string' ? it.detail.frame : crsOf(it)
    const frame = frameOfCrs(crs)
    if (frame) return { frame, crs: crs!, ...(it.detail.frameBy === 'default' ? { assumed: true as const } : {}) }
  }
  return {}
}

// ───────── 一份文件自己就是底图或数据 ─────────
const fileRelater: Relater = (c) => {
  const { doc, can, items } = c
  const id = doc.id, name = stem(doc.name)
  const layer = can.image ? { base: id } : can.base ? { bases: [id] } : null
  if (layer) {
    const pictures = items.filter((i) => i.what === 'picture')
    const img = can.image, raster = pictures.find((i) => i.kind === 'raster')?.detail as { size?: number[]; geoTransform?: unknown; coordinateSystem?: { wkt?: string } } | undefined
    const size = img ? { width: img.width, height: img.height } : can.base === 'raster' ? { width: raster!.size![0]!, height: raster!.size![1]! } : undefined
    const georef = img?.georef ?? (can.base === 'raster' ? georefFromGdal(raster!.geoTransform, raster!.coordinateSystem?.wkt) : undefined)
    const frame = img || can.base === 'raster' ? (georef?.crs ? { frame: frameOfCrs(georef.crs)!, crs: georef.crs } : {}) : can.base === 'video' ? {} : frameOf(doc.reader, pictures)
    const tile = can.base === 'tiles' ? tileFactOf(items) : undefined
    const box = georef && size ? boxOfGeoref(georef, size) : tile?.bounds
    node(c, { end: { source: id }, role: 'layer', name, order: img ? 0 : 1, seed: { level: layer }, ...frame, ...(size ? { size } : {}), ...(box ? { box } : {}),
      ...(pictures.some((i) => i.kind === 'image/svg+xml') ? { vector: true as const } : {}), ...(can.base === 'tiles' ? { tiled: true as const } : {}), ...(can.media ? { loose: true as const } : {}) })
  }
  if (!can.data) return
  const data = items.filter((i) => i.what === 'thing')
  const table = data.every((i) => homeOf(i) === 'table' || homeOf(i) === null)
  const end: RelEnd = layer ? { source: id, item: 'data' } : { source: id }
  node(c, { end, role: 'layer', name, order: 2, ...frameOf(doc.reader, data), ...(table ? { table: true as const } : {}) })
  if (layer) rel(c, 'data', end, { source: id }, '同一份文件里的底图和数据')
}

// ───────── 一份文件一张图（图、墙、门、灯都在里面） ─────────
const documentRelater: Relater = (c) => {
  if (!c.can.scene) return
  const id = c.doc.id
  const map: RelEnd = { source: id, item: 'map' }
  const base: RelEnd = { source: id, item: 'base' }
  node(c, { end: map, role: 'map', name: stem(c.doc.name) })
  node(c, { end: base, role: 'layer', name: stem(c.doc.name), seed: { level: { uvtt: id } } })
  rel(c, 'base', base, map, '这份文件自带底图和墙、门、灯')
}

// ───────── 场景文档（场景、文件夹、楼层、通道、日志） ─────────
/** 官方相对编号：「..区块」= 本场景；「...场景.Region.区块」= 同一份里的另一个场景；「Scene.场景.Region.区块」= 写全的。 */
function destinationOf(uuid: string, scene: string): { scene: string; region: string } | null {
  const p = uuid.split('.')
  if (uuid.startsWith('Scene.') && p.length === 4) return { scene: p[1]!, region: p[3]! }
  if (uuid.startsWith('...') && p.length === 6) return { scene: p[3]!, region: p[5]! }
  if (uuid.startsWith('..') && p.length === 3) return { scene, region: p[2]! }
  return null
}

type Lib = { set?: unknown; prop?: unknown; corpus?: unknown; map?: unknown }
const libraryOf = (scene: Doc, map?: string): LibraryMapId | undefined => {
  const f = (isObj(scene.flags) && isObj(scene.flags['trpg-assistant']) ? scene.flags['trpg-assistant'].libraryMap : undefined) as Lib | undefined
  const own = map ?? str(f?.map)
  return f && typeof f.set === 'string' && typeof f.prop === 'string' && typeof f.corpus === 'string' && own ? { set: f.set, prop: f.prop, corpus: f.corpus, map: own } : undefined
}

const scenesRelater: Relater = async (c) => {
  const id = c.doc.id
  const vtt = c.a.vtt[id]
  if (c.can.article) node(c, { end: { source: id, item: 'journal' }, role: 'layer', name: stem(c.doc.name), seed: { notes: true } })
  if (!vtt?.scenes.length) return
  const raw = new Map(list(await c.read(id, 'scenes')).map((s) => [str(s._id), s]))
  const folders = c.items.some((i) => i.key === 'folders') ? list(await c.read(id, 'folders')).filter((f) => f.type === 'Scene') : []
  const folderIds = new Set(folders.map((f) => str(f._id)))
  for (const f of folders) {
    node(c, { end: { source: id, item: str(f._id) }, role: 'folder', name: str(f.name), order: Number(f.sort) || 0 })
    if (folderIds.has(str(f.folder))) rel(c, 'folder', { source: id, item: str(f._id) }, { source: id, item: str(f.folder) }, '作者的文件夹')
  }
  for (const s of vtt.scenes) {
    const scene = raw.get(s.id) ?? {}
    const end: RelEnd = { source: id, item: s.id }
    if (s.player && vtt.scenes.some((x) => x.id === s.player)) {
      node(c, { end, role: 'layer', name: s.name, seed: { player: s.id } })
      rel(c, 'player', end, { source: id, item: s.player }, '作者写明是这张图的玩家版')
      continue
    }
    const library = s.library ?? libraryOf(scene)
    node(c, { end, role: 'map', name: s.name, seed: { map: { fvtt: { source: id, scene: s.id } }, ...(s.playerOf ? { player: s.id } : {}) }, ...(library ? { library } : {}), ...(s.playerOf ? { mainOf: s.playerOf } : {}) })
    if (folderIds.has(str(scene.folder))) rel(c, 'folder', end, { source: id, item: str(scene.folder) }, '作者的文件夹')
    if (s.levels.length > 1) for (const l of s.levels) rel(c, 'floor', { source: id, item: `${s.id}/${l.id}` }, end, '作者写的楼层')
  }
  const regions = new Set([...raw.values()].flatMap((s) => list(s.regions).map((r) => `${str(s._id)}/${str(r._id)}`)))
  for (const [sid, scene] of raw) for (const region of list(scene.regions)) for (const b of list(region.behaviors)) {
    const sys = isObj(b.system) ? b.system : {}
    const targets = [...(Array.isArray(sys.destinations) ? sys.destinations : []), sys.destination].filter((x): x is string => typeof x === 'string' && !!x)
    for (const uuid of targets) {
      const to = destinationOf(uuid, sid)
      const from: RelEnd = { source: id, item: sid }
      if (!to || !regions.has(`${to.scene}/${to.region}`)) rel(c, 'link', from, { source: '' }, '通道的目标不在这份资料里')
      else if (to.scene !== sid) rel(c, 'link', from, { source: id, item: to.scene }, '作者写的通道')
    }
  }
}

// ───────── 按书和章节给的地图数据（区块、网格、玩家版指向） ─────────
const chapterEnd = (set: string, corpus: string, ix?: unknown): RelEnd => ({ source: '', item: `${set}|${corpus}${ix === undefined ? '' : `|${String(ix)}`}` })
const libraryKey = (l: LibraryMapId): string => `${l.set}|${l.prop}|${l.corpus.toLowerCase()}|${l.map}`

const entriesRelater: Relater = (c) => {
  const id = c.doc.id
  if (!c.can.data) return
  const pack = c.doc.location?.kind === 'library' ? c.doc.location.pack : null
  const declared = c.items.filter((i) => typeof i.detail.libraryMap === 'string')
  // 整份只对着一张图（一张主图连它的玩家版）
  const mains = declared.filter((i) => i.detail.imageType !== 'mapPlayer')
  const keys = new Set((mains.length ? mains : declared).map((i) => (pack ? libraryKey({ set: pack, prop: str(i.detail.prop), corpus: str(i.detail.corpus), map: str(i.detail.libraryMap) }) : '')))
  const maps = new Map(c.out.nodes.filter((n) => n.role === 'map' && n.library).map((n) => [libraryKey(n.library!), n]))
  const own = keys.size === 1 ? maps.get([...keys][0]!) : undefined
  // 同一幅图片在书里出现几次，只有一张地图：后几处的数据跟着先挂好的那一份走
  const image = str((mains[0] ?? declared[0])?.detail.image)
  const same = own || !image ? undefined : c.a.docs.find((d) => d.id !== id && d.location?.kind === 'library' && d.location.pack === pack && (c.a.loaded[d.id]?.items ?? []).some((i) => i.detail.image === image) && c.out.relations.some((r) => r.kind === 'data' && r.from.source === d.id))
  const to = same && c.out.relations.find((r) => r.kind === 'data' && r.from.source === same.id)!.to
  const twin = to && c.out.nodes.find((n) => n.role === 'map' && n.end.source === to.source && n.end.item === to.item)
  const target = own ?? twin
  // 写明了是哪张图、这次却没导那张：不当散数据乱挂
  if (!target && declared.length) { (c.out.left ??= []).push({ end: { source: id }, why: '它写明的那张图这次没有导入' }); return }
  node(c, { end: { source: id }, role: 'layer', name: stem(c.doc.name), order: 2 })
  if (!target) return
  rel(c, 'data', { source: id }, target.end, own ? '作者数据写明是这张图的' : '和这张图是同一幅图片')
  if (!own) return
  const head = mains[0] ?? declared[0]!
  const lib = target.library!
  const book = str(head.detail.corpusName) || lib.corpus
  const chapter = str(head.detail.chapterName)
  if (!chapter) return
  node(c, { end: chapterEnd(lib.set, lib.corpus), role: 'folder', name: book })
  node(c, { end: chapterEnd(lib.set, lib.corpus, head.detail.chapterIx), role: 'folder', name: chapter, order: Number(head.detail.chapterIx) || 0 })
  rel(c, 'folder', chapterEnd(lib.set, lib.corpus, head.detail.chapterIx), chapterEnd(lib.set, lib.corpus), '书里的章节')
  rel(c, 'folder', target.end, chapterEnd(lib.set, lib.corpus, head.detail.chapterIx), '书里的章节')
}

// ───────── 工程（一个工程 = 一张图） ─────────
const projectRelater: Relater = (c) => {
  const id = c.doc.id
  if (!c.can.data) return
  const map: RelEnd = { source: id, item: 'map' }
  const root = (c.a.loaded[id]!.root ?? {}) as { title?: unknown; projectWkt?: unknown }
  const frame = frameOfCrs(str(root.projectWkt))
  node(c, { end: map, role: 'map', name: str(root.title).trim() || stem(c.doc.name), ...(frame ? { frame } : {}) })
  const tables = c.items.filter((i) => homeOf(i) === 'table')
  const layers = c.items.filter((i) => Array.isArray(i.detail.group) && !tables.includes(i))
  // 楼层次序照工程图层树从上到下（不是图层在文件里的次序）
  const floors = [...new Set([...layers].sort((x, y) => Number(x.detail.treeOrder) - Number(y.detail.treeOrder)).map((i) => str(i.detail.parent)).filter(Boolean))]
  if (floors.length) {
    // 互斥的几个分组 = 几层楼；组外的图层没写 parent，每层都显示
    for (const f of floors) {
      const end: RelEnd = { source: id, item: f }
      node(c, { end, role: 'layer', name: f.split(' / ').pop()!, seed: { level: {}, part: f } })
      rel(c, 'floor', end, map, '工程里互斥的分组')
    }
    for (const i of layers) if (!i.detail.parent) rel(c, 'shared', { source: id, item: i.key }, map, '在互斥分组外面，每层都显示')
    // 没有几何的表：跟着整张图，不进楼层
    for (const part of new Set(tables.map((i) => str(i.detail.parent)).filter(Boolean))) {
      node(c, { end: { source: id, item: part }, role: 'layer', name: part, order: 2, seed: { part } })
      rel(c, 'data', { source: id, item: part }, map, '工程里没有几何的表')
    }
  } else {
    node(c, { end: { source: id }, role: 'layer', name: stem(c.doc.name), order: 2 })
    rel(c, 'data', { source: id }, map, '工程里的图层')
  }
}

const RELATERS: Record<string, Relater> = { file: fileRelater, document: documentRelater, scenes: scenesRelater, project: projectRelater, entries: entriesRelater }
/** 要等别的来源先报出地图才能对上的。 */
const LATE = new Set(['entries'])

/** 整批的关系清单。 */
export async function relationsOf(a: ImportAnalysis, read?: ReadItem, eyes?: Omit<Eyes, 'shapes'>): Promise<MapRelations> {
  const out: MapRelations = { nodes: [], relations: [] }
  const get: ReadItem = read ?? (async (source, item) => (a.loaded[source]?.objects.get(item) ?? []).map((o) => o.value))
  const kindOf = (d: SourceDoc): string => readerSpec(d.reader).relate ?? 'file'
  const byName = [...a.docs].filter((d) => !d.parent).sort((x, y) => x.entry.localeCompare(y.entry, undefined, { numeric: true, sensitivity: 'base' }))
  for (const doc of [...byName.filter((d) => !LATE.has(kindOf(d))), ...byName.filter((d) => LATE.has(kindOf(d)))]) {
    const can = sourceCan(a, doc)
    if (can.none) { (out.left ??= []).push({ end: { source: doc.id }, why: can.none.reason }); continue }
    await RELATERS[kindOf(doc)]!({ a, doc, can, items: a.loaded[doc.id]!.items, read: get, out })
  }
  // 书里写明的上下级（正文放在另一张图某个区块里）
  const maps = new Map(out.nodes.filter((n) => n.role === 'map' && n.library).map((n) => [libraryKey(n.library!), n]))
  for (const x of a.under ?? []) {
    const child = maps.get(libraryKey(x.map)), parent = maps.get(libraryKey(x.parent))
    if (child && parent) out.relations.push({ kind: 'child', from: child.end, to: parent.end, sure: 'stated', why: '这张图的正文写在上级图的一个区块里' })
  }
  const doc = (id: string): SourceDoc => a.docs.find((d) => d.id === id)!
  const shapes = async (id: string): Promise<Shape[]> => {
    const all: Shape[] = []
    for (const i of a.loaded[id]!.items) if (homeOf(i) === 'feature') for (const v of await get(id, i.key)) { const f = v as { type?: string; geometry?: Shape['geometry']; properties?: Doc }; if (f?.type === 'Feature') all.push({ geometry: f.geometry ?? null, properties: f.properties ?? {} }) }
    return all
  }
  await locate({ rel: out, entryOf: (id) => doc(id).entry, nameOf: (id) => doc(id).name, eyes: { shapes, ...eyes } })
  return out
}
