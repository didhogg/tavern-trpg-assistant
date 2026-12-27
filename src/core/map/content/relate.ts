// 各读取器交关系（P8-5-R R1，规划 §4.3）。用哪一支由读取器登记自己写明（sources/registry.ts 的 relate），这里只按那个词分派。
//   不写 relate = 'file'：一份文件自己就是底图或数据。
import { boundsOf } from '../layers'
import { crsConverter } from '../crs'
import { readerSpec } from '../sources/registry'
import type { SourceDoc } from '../sources/records'
import type { CatalogItem } from '../sources/types'
import { SHARED_PART } from '../sources/readers/qgis'
import { crsOf } from './views'
import { georefFromGdal, homeOf, sourceCan, type CanBe } from './home'
import type { ImportAnalysis, LibraryMapId } from './import'
import { tileFactOf } from './facts'
import { boxOfGeoref, locate, type Eyes, type Shape } from './locate'
import { relateTables } from './relate-tables'
import { baseKey, basesIn } from './bases'
import { uvttBuildings, uvttMergeable, uvttSubject } from '../uvtt-scene'
import { sameFile } from '../sources/readers/fandom'
import { type MapRelations, type Relation, type RelEnd, type RelNode } from './relations'

type Doc = Record<string, unknown>
const isObj = (v: unknown): v is Doc => !!v && typeof v === 'object' && !Array.isArray(v)
const list = (v: unknown): Doc[] => (Array.isArray(v) ? v.filter(isObj) : [])
const str = (v: unknown): string => (typeof v === 'string' ? v : '')

/** 读一项的对象（分析时这一项可能还没读进来）。 */
export type ReadItem = (source: string, item: string) => Promise<unknown[]>
interface Ctx { a: ImportAnalysis; doc: SourceDoc; can: CanBe; items: CatalogItem[]; read: ReadItem; out: MapRelations }
type Relater = (c: Ctx) => void | Promise<void>

const dirOf = (path: string): string => path.split('/').slice(0, -1).join('/')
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
  // 一份服务说明里有好几张底图：第一张放上去，其余的用户要了再加
  const layer = can.image ? { base: id } : can.base ? { bases: [baseKey(id, basesIn(items)[0]?.key, items)] } : null
  if (layer) {
    const pictures = items.filter((i) => i.what === 'picture')
    const img = can.image, raster = pictures.find((i) => i.kind === 'raster')?.detail as { size?: number[]; geoTransform?: unknown; coordinateSystem?: { wkt?: string } } | undefined
    const size = img ? { width: img.width, height: img.height } : can.base === 'raster' ? { width: raster!.size![0]!, height: raster!.size![1]! } : undefined
    const georef = img?.georef ?? (can.base === 'raster' ? georefFromGdal(raster!.geoTransform, raster!.coordinateSystem?.wkt) : undefined)
    const frame = img || can.base === 'raster' ? (georef?.crs ? { frame: frameOfCrs(georef.crs)!, crs: georef.crs } : {}) : can.base === 'video' ? {} : frameOf(doc.reader, pictures)
    const tile = can.base === 'tiles' ? tileFactOf(basesIn(items).slice(0, 1)) : undefined
    const box = georef && size ? boxOfGeoref(georef, size) : tile?.bounds
    node(c, { end: { source: id }, role: 'layer', name, order: img ? 0 : 1, seed: { level: layer }, ...frame, ...(size ? { size } : {}), ...(box ? { box } : {}),
      ...(pictures.some((i) => i.kind === 'image/svg+xml') ? { vector: true as const } : {}), ...(can.base === 'tiles' ? { tiled: true as const } : {}), ...(basesIn(items)[0]?.detail.service ? { online: true as const } : {}), ...(can.media ? { loose: true as const } : {}) })
  }
  if (!can.data) return
  const data = items.filter((i) => i.what === 'thing')
  const table = data.every((i) => homeOf(i) === 'table' || homeOf(i) === null)
  const end: RelEnd = layer ? { source: id, item: 'data' } : { source: id }
  node(c, { end, role: 'layer', name, order: 2, ...frameOf(doc.reader, data), ...(table ? { table: true as const } : {}) })
  if (layer) rel(c, 'data', end, { source: id }, '同一份文件里的底图和数据')
}

// ───────── 自带底图和墙门灯的场景文件（UVTT）：一份一层；同一座楼的几层、几版合成一张图 ─────────
function documentsRelate(a: ImportAnalysis, docs: readonly SourceDoc[], out: MapRelations): void {
  const groups = new Map<string, Array<{ fileName: string; doc: SourceDoc; map: { origin: { x: number; y: number }; size: { x: number; y: number }; polylines: Array<Array<{ x: number; y: number }>> } }>>()
  for (const doc of docs) {
    const res = (a.loaded[doc.id]?.root as { resolution?: { pixels_per_grid?: unknown; map_origin?: { x: number; y: number }; map_size?: { x: number; y: number } } } | undefined)?.resolution
    const lines = (a.loaded[doc.id]?.objects.get('line_of_sight') ?? []).map((o) => o.value as Array<{ x: number; y: number }>)
    const key = `${dirOf(doc.entry)}|${String(res?.pixels_per_grid ?? doc.id)}`
    groups.set(key, [...(groups.get(key) ?? []), { fileName: doc.name, doc, map: { origin: res?.map_origin ?? { x: 0, y: 0 }, size: res?.map_size ?? { x: 0, y: 0 }, polylines: lines } }])
  }
  type File = typeof groups extends Map<string, Array<infer F>> ? F : never
  const folderOf = (f: File): string => dirOf(f.doc.entry)
  // 先各文件夹各认各的（和单独导入一样）；再看并排的几个文件夹里，主体名相同的几份能不能合成几版（没有主体名的认不出是不是同一栋，不合）
  let buildings = [...groups.values()].flatMap((list) => uvttBuildings(list))
  const beside = new Map<string, File[]>()
  for (const [key, list] of groups) for (const f of list) {
    const dir = folderOf(f), subject = uvttSubject(f.fileName), at = `${dirOf(dir)}|${key.slice(key.lastIndexOf('|') + 1)}|${subject}`
    if (dir && subject) beside.set(at, [...(beside.get(at) ?? []), f])
  }
  for (const files of beside.values()) {
    if (new Set(files.map(folderOf)).size < 2) continue
    const [one, ...rest] = uvttBuildings(files)
    if (!rest.length && uvttMergeable(files, folderOf)) buildings = [...buildings.filter((b) => !files.includes(b.files[0]!)), one!]
  }
  const named = (b: (typeof buildings)[number]): string => (b.files.length > 1 ? b.name : stem(b.files[0]!.doc.name))
  const parentOf = (f: File): string => (folderOf(f) ? `${dirOf(folderOf(f))}/*` : '')
  for (const building of buildings) {
    // 几个文件夹里各建各的、名字又一样：带上文件夹名分开
    const dir = folderOf(building.files[0]!), twin = buildings.some((o) => named(o) === named(building) && parentOf(o.files[0]!) === parentOf(building.files[0]!) && folderOf(o.files[0]!) !== dir)
    const c = { out } as Ctx
    const first = building.files[0]!.doc
    const map: RelEnd = { source: first.id, item: 'map' }
    node(c, { end: map, role: 'map', name: twin ? `${named(building)} · ${dir.slice(dir.lastIndexOf('/') + 1)}` : named(building) })
    for (const { doc } of building.files) {
      const base: RelEnd = { source: doc.id, item: 'base' }
      node(c, { end: base, role: 'layer', name: stem(doc.name), seed: { level: { uvtt: doc.id } } })
      rel(c, 'base', base, map, building.files.length > 1 ? '同一张图的一层或一版' : '这份文件自带底图和墙、门、灯')
    }
  }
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
const chapterEnd = ({ set, prop, corpus }: LibraryMapId, ix?: unknown): RelEnd => ({ source: '', item: `${set}|${prop}|${corpus}${ix === undefined ? '' : `|${String(ix)}`}` })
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
  node(c, { end: chapterEnd(lib), role: 'folder', name: book })
  node(c, { end: chapterEnd(lib, head.detail.chapterIx), role: 'folder', name: chapter, order: Number(head.detail.chapterIx) || 0 })
  rel(c, 'folder', chapterEnd(lib, head.detail.chapterIx), chapterEnd(lib), '书里的章节')
  rel(c, 'folder', target.end, chapterEnd(lib, head.detail.chapterIx), '书里的章节')
}

// ───────── 工程（一个工程 = 一张图） ─────────
const projectRelater: Relater = (c) => {
  const id = c.doc.id
  if (!c.can.data) return
  const map: RelEnd = { source: id, item: 'map' }
  const root = (c.a.loaded[id]!.root ?? {}) as { title?: unknown; projectWkt?: unknown }
  const frame = frameOfCrs(str(root.projectWkt))
  node(c, { end: map, role: 'map', name: str(root.title).trim() || stem(c.doc.name), ...(frame ? { frame } : {}) })
  // 楼层次序照工程图层树从上到下（不是图层在文件里的次序）
  const parts = [...new Set([...c.items].sort((x, y) => Number(x.detail.treeOrder ?? 1e9) - Number(y.detail.treeOrder ?? 1e9)).map((i) => str(i.detail.parent)).filter(Boolean))]
  if (parts.length) {
    // 互斥的几个分组 = 几层楼；组外的图层和没有几何的表是一部分，每层都有
    for (const part of parts) {
      const end: RelEnd = { source: id, item: part }, shared = part === SHARED_PART
      node(c, { end, role: 'layer', name: part.split(' / ').pop()!, order: shared ? 2 : 1, seed: { ...(shared ? {} : { level: {} }), part } })
      rel(c, shared ? 'shared' : 'floor', end, map, shared ? '在互斥分组外面，每层都显示' : '工程里互斥的分组')
    }
  } else {
    node(c, { end: { source: id }, role: 'layer', name: stem(c.doc.name), order: 2 })
    rel(c, 'data', { source: id }, map, '工程里的图层')
  }
}

// ───────── 一份文件自己就是一张地图：底图、图层都写在里面（uMap、Fandom 互动地图） ─────────
const mapRelater: Relater = async (c) => {
  const id = c.doc.id, map: RelEnd = { source: id, item: 'map' }
  const root = (c.a.loaded[id]!.root ?? {}) as { title?: unknown; wantBase?: unknown }
  const name = str(root.title).trim() || stem(c.doc.name)
  const data = c.items.filter((i) => i.what === 'thing')
  node(c, { end: map, role: 'map', name, ...frameOf(c.doc.reader, data) })
  const own = basesIn(c.items)
  if (own.length) {
    const end: RelEnd = { source: id, item: 'base' }
    node(c, { end, role: 'layer', name: own[own.length - 1]!.name, order: 1, seed: { level: { bases: own.map((i) => baseKey(id, i.key, c.items)) } } })
    rel(c, 'base', end, map, '工程写明的底图')
  }
  const want = str(root.wantBase)
  if (want) {
    // 只认写明的文件名（空格和下划线、大小写不计较）；扩展名不同、尺寸相同的别的图都不算
    const hits = c.a.docs.filter((d) => !d.parent && d.id !== id && sameFile(d.name, want) && sourceCan(c.a, d).image)
    const near = hits.length > 1 ? hits.filter((d) => dirOf(d.entry) === dirOf(c.doc.entry)) : hits
    if (near.length === 1) rel(c, 'base', { source: near[0]!.id }, map, `文件里写明底图是「${want}」`)
    else {
      for (const d of near) c.out.relations.push({ kind: 'base', from: { source: d.id }, to: map, sure: 'hint', why: `好几张图都叫「${want}」，分不清是哪一张` })
      ;(c.out.missing ??= []).push({ end: map, name: want })
    }
  }
  if (!data.length) return
  const end: RelEnd = { source: id, item: 'data' }
  node(c, { end, role: 'layer', name, order: 2, ...frameOf(c.doc.reader, data) })
  rel(c, 'data', end, map, '写在同一个文件里')
}

// ───────── 按形状认出来的地点数据：底图可能写着图片名，可能是在线瓦片，也可能什么都没写 ─────────
const placesRelater: Relater = async (c) => {
  const id = c.doc.id, root = (c.a.loaded[id]!.root ?? {}) as { title?: unknown; wantBase?: unknown }, name = str(root.title).trim() || stem(c.doc.name), titled = str(root.title).trim() ? { titled: true as const } : {}
  const data = c.items.filter((i) => i.what === 'thing'), placed = data.filter((i) => homeOf(i) === 'feature'), tables = data.filter((i) => !placed.includes(i)), hide = tables.length ? { seed: { hide: tables.map((i) => i.key) } } : {}
  const own = basesIn(c.items)
  let host: RelEnd = { source: id }
  if (!own.length && str(root.wantBase)) await mapRelater({ ...c, items: placed })
  else if (own.length) {
    host = { source: id, item: 'data' }
    const service = own[0]!.detail.service as { open?: true; bounds?: [number, number, number, number] } | undefined
    node(c, { end: { source: id }, role: 'layer', name, ...titled, order: 1, seed: { level: { bases: [baseKey(id, own[0]!.key, c.items)] } }, frame: 'earth', tiled: true, online: true, ...(service?.bounds && !service.open ? { box: service.bounds } : {}) })
    node(c, { end: host, role: 'layer', name, ...titled, order: 2, ...frameOf(c.doc.reader, placed), ...hide })
    rel(c, 'data', host, { source: id }, '底图和地点写在同一个文件里')
  } else node(c, { end: host, role: 'layer', name, ...titled, order: 2, ...frameOf(c.doc.reader, placed), ...hide })
  const mine = c.out.nodes.find((n) => n.role === 'layer' && n.end.source === id && n.end.item === 'data')
  if (mine && tables.length) mine.seed = { ...mine.seed, ...hide.seed }
  if (tables.length) { node(c, { end: { source: id, item: 'tables' }, role: 'table', name }); rel(c, 'table', { source: id, item: 'tables' }, host, '写在同一个文件里') }
}

const RELATERS: Record<string, Relater> = { map: mapRelater, places: placesRelater, file: fileRelater, scenes: scenesRelater, project: projectRelater, entries: entriesRelater }
/** 要等别的来源先报出地图才能对上的。 */
const LATE = new Set(['entries'])
/** 表和记录文件：整批一起看才知道谁说的是谁（relate-tables.ts）。 */
const TABLES = new Set(['tables', 'rows'])

/** 整批的关系清单。 */
export async function relationsOf(a: ImportAnalysis, read?: ReadItem, eyes?: Omit<Eyes, 'shapes'>): Promise<MapRelations> {
  const out: MapRelations = { nodes: [], relations: [] }
  const get: ReadItem = read ?? (async (source, item) => (a.loaded[source]?.objects.get(item) ?? []).map((o) => o.value))
  const kindOf = (d: SourceDoc): string => readerSpec(d.reader).relate ?? 'file'
  const byName = [...a.docs].filter((d) => !d.parent).sort((x, y) => x.entry.localeCompare(y.entry, undefined, { numeric: true, sensitivity: 'base' }))
  let documents = false
  for (const doc of [...byName.filter((d) => !LATE.has(kindOf(d))), ...byName.filter((d) => LATE.has(kindOf(d)))]) {
    const can = sourceCan(a, doc)
    if (!can.none && TABLES.has(kindOf(doc))) continue
    if (can.none) { (out.left ??= []).push({ end: { source: doc.id }, why: can.none.reason }); continue }
    // 这类文件要整批一起看谁和谁是一张图：轮到第一份时一次做完，图的次序照文件名
    if (kindOf(doc) === 'document') { if (!documents) { documents = true; documentsRelate(a, byName.filter((d) => kindOf(d) === 'document' && sourceCan(a, d).scene), out) } continue }
    await RELATERS[kindOf(doc)]!({ a, doc, can, items: a.loaded[doc.id]!.items, read: get, out })
  }
  await relateTables({ a, docs: byName.filter((d) => TABLES.has(kindOf(d)) && !sourceCan(a, d).none), read: get, out, asFile: async (doc) => { await fileRelater({ a, doc, can: sourceCan(a, doc), items: a.loaded[doc.id]!.items, read: get, out }) } })
  const doc = (id: string): SourceDoc => a.docs.find((d) => d.id === id)!
  const shapes = async (id: string): Promise<Shape[]> => {
    const all: Shape[] = []
    for (const i of a.loaded[id]!.items) if (homeOf(i) === 'feature') { const from = all.length; for (const v of await get(id, i.key)) { const f = v as { type?: string; geometry?: Shape['geometry']; properties?: Doc }; if (f?.type === 'Feature') all.push({ geometry: f.geometry ?? null, properties: f.properties ?? {}, layer: i.key }) }
      (a.extents ??= {})[`${id}\n${i.key}`] = boundsOf(all.slice(from)) }
    return all
  }
  await locate({ rel: out, entryOf: (id) => doc(id).entry, nameOf: (id) => doc(id).name, eyes: { shapes, ...eyes } })
  return out
}
