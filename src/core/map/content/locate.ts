// 没写明关系的散件放到哪张图上（P8-5-R R1 第 2 步，规划 §4.5）。各读取器已经交了写明的关系；这里把剩下的按坐标、范围、线条、内容去对，
//   对得上的补一条「算准」的关系，只是像的补一条「建议」，没有去处的列进「没有导入」并写原因。只看坐标、范围和内容，不认格式、文件名、软件。
import type { Geometry, Position } from 'geojson'
import { crsConverter } from '../crs'
import { geoToPx, georefFromPoints, pxToGeo, type Georef } from '../georef'
import type { TilesSame } from '../sources/tiles-same'
import type { Matched } from './align'
import { endKey, type MapRelations, type Relation, type RelNode } from './relations'

type Box = [number, number, number, number]
type Size = { width: number; height: number }
export interface Shape { geometry: Geometry | null; properties: Record<string, unknown>; /** 作者分的哪一层。 */ layer?: string }
/** 要看内容时用的几双「眼睛」（浏览器里才有；没有 = 跳过那一步）。 */
export interface Eyes {
  shapes(source: string): Promise<Shape[]>
  /** 线稿对位置；picture 不是矢量图 = null。 */
  lines?(picture: string, geometries: ReadonlyArray<Geometry | null>): Promise<Matched | null>
  /** 两张图片缩成小图比内容（1 = 一样）。 */
  alike?(a: string, b: string): Promise<number | null>
  sameTiles?(a: string, b: string): Promise<TilesSame | null>
}

const INSIDE = 0.95, SPREAD = 0.25, SAME = 0.9
const EXACT_PX = 0.5, MIN_ROWS = 8, LINE_TRIES = 6

/** 一批里要找去处的一件东西。top = 最外层文件夹（零散文件算同一个），dir = 所在的文件夹。 */
interface Piece { node: RelNode; id: string; top: string; dir: string; base: boolean; table: boolean }
export const topOf = (path: string): string => (path.includes('/') ? path.split('/')[0]! : '')
const dirOf = (path: string): string => path.split('/').slice(0, -1).join('/')
const words = (name: string): string[] => name.replace(/\.[^.]+$/, '').toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []

const overlap = (a: Box, b: Box): boolean => a[0] <= b[2] && b[0] <= a[2] && a[1] <= b[3] && b[1] <= a[3]
const boxOf = (v: readonly Position[]): Box => { const b: Box = [Infinity, Infinity, -Infinity, -Infinity]; for (const p of v) { b[0] = Math.min(b[0], p[0]!); b[1] = Math.min(b[1], p[1]!); b[2] = Math.max(b[2], p[0]!); b[3] = Math.max(b[3], p[1]!) } return b }
const share = (v: readonly Position[], ok: (p: Position) => boolean): number => (v.length ? v.filter(ok).length / v.length : 0)
const within = (b: Box) => (p: Position): boolean => p[0]! >= b[0] && p[0]! <= b[2] && p[1]! >= b[1] && p[1]! <= b[3]
function vertices(shapes: readonly Shape[], crs?: string): Position[] {
  const out: Position[] = [], c = crsConverter(crs)
  const walk = (v: unknown): void => { if (Array.isArray(v)) { if (typeof v[0] === 'number') out.push(c.kind === 'projected' ? c.fromCrs(v[0], v[1] as number) : v as Position); else for (const x of v) walk(x) } }
  const go = (g: Geometry | null): void => { if (!g) return; if (g.type === 'GeometryCollection') g.geometries.forEach(go); else walk(g.coordinates) }
  for (const s of shapes) go(s.geometry)
  return out
}
/** 底图写明的范围，投影坐标先换成经纬度（四角外框）。 */
const degrees = (b: Box, crs?: string): Box => { const c = crsConverter(crs); return c.kind === 'projected' ? boxOf([c.fromCrs(b[0], b[1]), c.fromCrs(b[2], b[1]), c.fromCrs(b[0], b[3]), c.fromCrs(b[2], b[3])]) : b }

/**
 * 没有同样线条时的第二条路：数据里有两列数正好是图片像素——和自身坐标严格成线性、又都落在图幅里。一半求解，另一半核对；不看列名。
 */
export function fromColumns(shapes: readonly Shape[], size: Size): Georef | null {
  const rows = shapes.flatMap((s) => (s.geometry?.type === 'Point' ? [{ p: s.geometry.coordinates, v: s.properties }] : []))
  if (rows.length < MIN_ROWS) return null
  const keys = [...new Set(rows.flatMap((r) => Object.keys(r.v)))]
  const fits = (axis: 0 | 1, max: number): string[] => keys.filter((k) => {
    if (!rows.every((r) => typeof r.v[k] === 'number' && (r.v[k] as number) >= 0 && (r.v[k] as number) <= max)) return false
    const xy = rows.map((r) => [r.p[axis]!, r.v[k] as number] as const), half = xy.filter((_, i) => i % 2 === 0)
    if (new Set(half.map((q) => q[0])).size < MIN_ROWS / 2) return false
    const mx = half.reduce((s, q) => s + q[0], 0) / half.length, my = half.reduce((s, q) => s + q[1], 0) / half.length
    const slope = half.reduce((s, q) => s + (q[0] - mx) * (q[1] - my), 0) / half.reduce((s, q) => s + (q[0] - mx) ** 2, 0)
    return Number.isFinite(slope) && slope !== 0 && xy.every((q) => Math.abs(my + slope * (q[0] - mx) - q[1]) <= EXACT_PX)
  })
  const xs = fits(0, size.width), ys = fits(1, size.height)
  if (xs.length !== 1 || ys.length !== 1 || xs[0] === ys[0]) return null
  try { return { ...georefFromPoints(rows.filter((_, i) => i % 2 === 0).map((r) => ({ px: { x: r.v[xs[0]!] as number, y: r.v[ys[0]!] as number }, data: { x: r.p[0]!, y: r.p[1]! } }))).georef, source: 'computed' } } catch { return null } // 点全在一条线上：解不出
}

/** 一层的形状有多复杂（顶点数）。 */
const sizeOf = (list: readonly Shape[]): number => vertices(list).length

export interface LocateInput { rel: MapRelations; entryOf(source: string): string; nameOf(source: string): string; eyes?: Eyes }

export async function locate({ rel, entryOf, nameOf, eyes }: LocateInput): Promise<void> {
  const left = (rel.left ??= [])
  const add = (kind: Relation['kind'], from: RelNode, to: RelNode, sure: Relation['sure'], why: string, place?: Georef): void => { rel.relations.push({ kind, from: from.end, to: to.end, sure, why, ...(place ? { place } : {}) }) }
  const maps = rel.nodes.filter((n) => n.role === 'map')
  const mapKeys = new Set(maps.map((n) => endKey(n.end)))
  const claimed = new Set(rel.relations.filter((r) => r.sure !== 'hint' && r.kind !== 'link' && mapKeys.has(endKey(r.to))).map((r) => endKey(r.from)))
  const pieces: Piece[] = rel.nodes.filter((n) => n.role === 'layer' && !claimed.has(endKey(n.end)) && !n.seed?.notes && !n.seed?.player).map((node) => {
    const path = entryOf(node.end.source)
    return { node, id: node.end.source, top: topOf(path), dir: dirOf(path), base: !!node.seed?.level, table: !!node.table }
  })
  // 一组 = 会放在同一张图上的几件
  const group = new Map<string, string>()
  const key = (n: RelNode): string => endKey(n.end)
  for (const n of [...maps, ...pieces.map((p) => p.node)]) group.set(key(n), key(n))
  const head = (k: string): string => { let c = k; while (group.get(c) !== c) c = group.get(c)!; return c }
  const join = (a: RelNode, b: RelNode): void => { group.set(head(key(a)), head(key(b))) }
  const together = (a: RelNode, b: RelNode): boolean => head(key(a)) === head(key(b))
  for (const r of rel.relations) if (r.sure !== 'hint' && (r.kind === 'base' || r.kind === 'data') && group.has(endKey(r.from)) && group.has(endKey(r.to))) group.set(head(endKey(r.from)), head(endKey(r.to)))

  const bases = pieces.filter((p) => p.base), data = pieces.filter((p) => !p.base && !p.table), tables = pieces.filter((p) => p.table)
  const placed = (p: Piece): boolean => bases.some((b) => together(b.node, p.node)) || maps.some((m) => together(m, p.node))
  const memo = new Map<string, { shapes: Shape[]; v: Position[] }>()
  const look = async (p: Piece): Promise<{ shapes: Shape[]; v: Position[] }> => {
    if (!memo.has(p.id)) { const shapes = eyes ? await eyes.shapes(p.id) : []; memo.set(p.id, { shapes, v: vertices(shapes, p.node.crs) }) }
    return memo.get(p.id)!
  }

  // 几份瓦片：范围相同只是线索，比过内容才合
  const range = (p: Piece): Box | undefined => p.node.box && degrees(p.node.box, p.node.crs)
  const sameRange = (a: Box, b: Box): boolean => a.every((n, i) => Math.abs(n - b[i]!) <= 0.01 * Math.max(a[2] - a[0], a[3] - a[1]))
  const tiles = bases.filter((p) => p.node.tiled && p.node.box)
  for (const [i, a] of tiles.entries()) for (const b of tiles.slice(i + 1)) {
    if (a.top !== b.top || a.node.frame !== b.node.frame || !sameRange(range(a)!, range(b)!) || together(a.node, b.node)) continue
    const r = eyes?.sameTiles ? await eyes.sameTiles(a.id, b.id) : null
    // 一份本地、一份链接，内容一样 = 同一张底图的两份：本地的显示，链接的留作备用
    if (r?.ok && !!a.node.online !== !!b.node.online) { const [link, local] = a.node.online ? [a, b] : [b, a]; add('backup', link.node, local.node, 'computed', `内容核对过 ${r.n} 处，和本地那份是同一张图，没网时用本地的`); join(link.node, local.node) }
    else if (r?.ok) { add('base', b.node, a.node, 'computed', `内容核对过 ${r.n} 处，是同一张图的远景和近景`); join(b.node, a.node) }
    else { add('base', b.node, a.node, 'hint', r ? '范围相同，但内容对不上' : '范围相同，内容没法核对') }
  }

  // 1. 同一个最外层文件夹里的几份散数据，写明同一套坐标系、范围也重叠。只管散数据：能换算到同一套坐标不等于是同一张图，底图按第 2、3 条核对范围，独立的地图不参加
  const stated = data.filter((p) => p.node.frame && !p.node.assumed)
  for (const [i, a] of stated.entries()) for (const b of stated.slice(i + 1)) {
    if (a.top !== b.top || a.node.frame !== b.node.frame || together(a.node, b.node)) continue
    const va = (await look(a)).v, vb = (await look(b)).v
    if (!va.length || !vb.length || !overlap(boxOf(va), boxOf(vb))) continue
    add('data', b.node, a.node, 'computed', '写明了同一套坐标系，范围也重叠'); join(b.node, a.node)
  }

  // 2、3. 底图写明了自己盖住的范围：数据至少 95% 的点落在里面
  const inDeg = (b: Box): boolean => b[0] >= -180 && b[2] <= 180 && b[1] >= -90 && b[3] <= 90
  for (const d of data) {
    if (placed(d)) continue
    const { v } = await look(d)
    if (!v.length) continue
    const mine = boxOf(v)
    const hits = bases.filter((b) => {
      const r = range(b)
      if (!r) return false
      // 底图没写是哪套坐标系、范围又在经纬度之内：可能就是经纬度，也按平面坐标的要求（要铺得开）核对
      const same = b.node.frame === d.node.frame, maybe = !b.node.frame && d.node.frame === 'earth' && inDeg(r)
      if (!same && !maybe) return false
      // 平面坐标、猜的经纬度、不在同一个最外层文件夹的：都要铺得开，免得一张世界底图把别的世界全收进去
      const wide = (!!d.node.frame && !maybe && b.top === d.top) || ((mine[2] - mine[0]) / (r[2] - r[0]) >= SPREAD && (mine[3] - mine[1]) / (r[3] - r[1]) >= SPREAD)
      return wide && share(v, within(r)) >= INSIDE
    })
    const near = hits.length > 1 ? hits.filter((b) => b.top === d.top) : hits
    // 命中的几张已经在同一张图上 = 一个去处
    const one = near.length && near.every((b) => together(b.node, near[0]!.node)) ? near[0]! : null
    if (one) { add('data', d.node, one.node, 'computed', `${Math.round(share(v, within(range(one)!)) * 1000) / 10}% 的点落在底图写明的范围里`); join(d.node, one.node) }
    else for (const b of near) add('data', d.node, b.node, 'hint', '好几张底图都装得下，分不清是哪一张')
  }

  // 4. 底图没写范围：两列像素值，或者线条；对上一份，同一个文件夹里同一种坐标的其余几份跟着用，各自再核对
  const pictures = bases.filter((b) => b.node.size && !b.node.box)
  const open = (top: string): Piece[] => data.filter((d) => d.top === top && !placed(d))
  for (const top of new Set(pictures.map((p) => p.top))) {
    const mine = pictures.filter((p) => p.top === top).sort((a, b) => Number(!!b.node.vector) - Number(!!a.node.vector))
    for (const pic of mine) {
      const size = pic.node.size!
      let found: { place: Georef; by: Piece } | null = null
      const todo = open(top)
      for (const d of todo) {
        const g = fromColumns((await look(d)).shapes, size)
        // 尺寸一样的几张图都装得下这两列数：矢量原图只有一张就用它，否则分不清
        const rivals = mine.filter((p) => p !== pic && p.node.size!.width === size.width && p.node.size!.height === size.height && !!p.node.vector === !!pic.node.vector)
        if (g && !rivals.length) { found = { place: g, by: d }; add('data', d.node, pic.node, 'computed', '数据里有两列就是这张图上的像素位置，留一半核对过', g); join(d.node, pic.node); break }
        if (g) add('data', d.node, pic.node, 'hint', '数据里有两列像素位置，但有几张同样大小的图，分不清是哪一张')
      }
      if (!found && pic.node.vector && eyes?.lines) for (const d of [...todo].sort((a, b) => (memo.get(b.id)?.v.length ?? 0) - (memo.get(a.id)?.v.length ?? 0)).slice(0, LINE_TRIES)) {
        const { shapes } = await look(d)
        let m = await eyes.lines(pic.id, shapes.map((s) => s.geometry))
        // 整份一起对不上：作者分的层一层一层试（有的层底图上没画，混在一起会搅乱）
        const layers = [...new Set(shapes.map((s) => s.layer))]
        if (!m && layers.length > 1) for (const [, list] of layers.map((k) => [k, shapes.filter((s) => s.layer === k)] as const).sort((a, b) => sizeOf(b[1]) - sizeOf(a[1])).slice(0, LINE_TRIES)) { m = await eyes.lines(pic.id, list.map((s) => s.geometry)); if (m) break }
        if (m) { found = { place: m.georef, by: d }; add('data', d.node, pic.node, 'computed', m.match.overlap ? `和底图的线条对上了，${Math.round(m.match.overlap.on * 100)}% 的线压在底图的线上` : `和底图的线条对上了，核对过 ${m.match.hits} 处`, m.georef); join(d.node, pic.node); break }
      }
      if (!found) continue
      const px = geoToPx(found.place)
      for (const d of open(top)) {
        if (d.node.frame !== found.by.node.frame) continue
        const s = share((await look(d)).v, (p) => { const [x, y] = px(p[0]!, p[1]!); return x >= -1 && x <= size.width + 1 && y >= -1 && y <= size.height + 1 })
        if (s >= INSIDE) { add('data', d.node, pic.node, 'computed', `和「${nameOf(found.by.id)}」用同一个位置，${Math.round(s * 1000) / 10}% 的点落在图里`, found.place); join(d.node, pic.node) }
        else add('data', d.node, pic.node, 'hint', `按「${nameOf(found.by.id)}」的位置放，只有 ${Math.round(s * 100)}% 的点落在图里`)
      }
    }
  }

  // 5. 都没放上去的经纬度数据：同一个文件夹里、范围互相重叠的合成一张没有底图的图；平面坐标的各自成图（范围一样也不合）
  const alone = data.filter((d) => !placed(d) && d.node.frame)
  for (const [i, a] of alone.entries()) for (const b of alone.slice(i + 1)) {
    if (a.top !== b.top || a.node.frame !== b.node.frame || together(a.node, b.node)) continue
    const va = (await look(a)).v, vb = (await look(b)).v
    if (va.length && vb.length && overlap(boxOf(va), boxOf(vb))) { add('data', b.node, a.node, 'computed', '都是经纬度，范围互相重叠'); join(b.node, a.node) }
  }

  // 同一张图的几种图片（SVG 和它导出的 PNG、JPG）：比过内容一致的只建一张，用矢量的那份当底图（放大不糊）
  const twins = new Set<Piece>()
  if (eyes?.alike) for (const v of bases.filter((p) => p.node.vector && p.node.size)) for (const p of bases) {
    if (p === v || p.node.vector || !p.node.loose || !p.node.size || p.dir !== v.dir || twins.has(p) || pieces.some((o) => o !== p && together(o.node, p.node))) continue
    if (Math.abs(v.node.size!.width / v.node.size!.height / (p.node.size.width / p.node.size.height) - 1) > 0.01) continue
    if ((await eyes.alike(v.id, p.id) ?? 0) >= SAME) { twins.add(p); left.push({ end: p.node.end, why: `和「${nameOf(v.id)}」是同一张` }) }
  }

  // 没有文件用到的图片：同一个文件夹（含子文件夹、压缩包）里已经有一张底图和数据对上的图、或者工程写明的图
  const anchors: Array<{ dir: string; top: string; base?: Piece }> = [
    ...maps.map((m) => { const p = entryOf(m.end.source); return { dir: dirOf(p), top: topOf(p) } }),
    ...bases.filter((b) => data.some((d) => together(d.node, b.node))).map((b) => ({ dir: b.dir, top: b.top, base: b })),
  ]
  const covers = (a: { dir: string; top: string }, p: Piece): boolean => (a.dir ? p.dir === a.dir || p.dir.startsWith(`${a.dir}/`) : p.top === '')
  const out = new Set<string>([...twins].map((p) => key(p.node)))
  const drop = (n: RelNode, why: string): void => { out.add(key(n)); left.push({ end: n.end, why }) }
  for (const p of bases) {
    if (twins.has(p) || !p.node.loose || pieces.some((o) => o !== p && together(o.node, p.node)) || maps.some((m) => together(m, p.node))) continue
    const near = anchors.filter((a) => a.base !== p && covers(a, p))
    if (!near.length) continue
    let why = '没有文件用到'
    for (const a of near) {
      const s = a.base?.node.size, mine = p.node.size
      if (!a.base || !s || !mine || !eyes?.alike || Math.abs(s.width / s.height / (mine.width / mine.height) - 1) > 0.01) continue
      const r = await eyes.alike(a.base.id, p.id)
      if (r === null) continue
      if (r >= SAME) { why = `和「${nameOf(a.base.id)}」是同一张`; break }
      if (s.width === mine.width && s.height === mine.height) why = `和「${nameOf(a.base.id)}」画面范围不同`
    }
    drop(p.node, why)
  }

  // 没有位置的表：跟着同一个文件夹里唯一的那张图；分不清跟哪张就不自动进。整批只有表格时照旧自己成一份
  const heads = (top: string): Set<string> => new Set([...maps.filter((m) => topOf(entryOf(m.end.source)) === top), ...[...bases, ...data].filter((p) => p.top === top && !out.has(key(p.node))).map((p) => p.node)].map((n) => head(key(n))))
  const loneTables = !maps.length && !bases.length && !data.length
  for (const t of tables) {
    if (placed(t) || data.some((d) => together(d.node, t.node))) continue
    if (loneTables) { if (t !== tables[0]) { add('data', t.node, tables[0]!.node, 'stated', '同一批的表格'); join(t.node, tables[0]!.node) } continue }
    const h = [...heads(t.top)]
    const to = h.length === 1 ? rel.nodes.find((n) => n.role !== 'folder' && key(n) === h[0]) : undefined
    if (to) { add('data', t.node, to, 'computed', '同一个文件夹里只有这一张图'); join(t.node, to) }
    else drop(t.node, h.length ? '表格没写跟哪张图是一套' : '同一个文件夹里没有地图')
  }

  // 像同一张图的另一版：同一个文件夹、尺寸相同、名字只多几个词 → 都指到名字最短的那张，只给建议
  const shown = bases.filter((p) => p.node.loose && p.node.size && !out.has(key(p.node)))
  for (const p of shown) {
    const w = words(nameOf(p.id))
    const shorter = shown.filter((q) => {
      if (q === p || q.top !== p.top || q.node.size!.width !== p.node.size!.width || q.node.size!.height !== p.node.size!.height) return false
      const v = words(nameOf(q.id))
      let i = 0
      for (const x of w) if (x === v[i]) i++
      return v.length > 0 && v.length < w.length && i === v.length
    }).sort((a, b) => words(nameOf(a.id)).length - words(nameOf(b.id)).length || nameOf(a.id).localeCompare(nameOf(b.id)))
    if (shorter[0]) add('version', p.node, shorter[0].node, 'hint', '像同一张图的另一版：尺寸相同，名字只多几个词')
  }
}

/** 图片像素范围 → 坐标范围（配准写明的）。 */
export function boxOfGeoref(g: Georef, size: Size): Box {
  const to = pxToGeo(g)
  return boxOf([to(0, 0), to(size.width, 0), to(0, size.height), to(size.width, size.height)])
}
