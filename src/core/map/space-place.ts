// 棋子占地与落点（P8-6A 设计稿 §2.3）：占哪几格、松手吸到哪、展开时放哪。6B 的格移直接用，不另写第二套。
// 坐标一律是插件画布坐标（= 场景坐标减底图左上角）；box = 棋子外框左上角 + 宽高（格数）+ 官方六角外形编号。
// 只看真实占地：贴图放大、旋转、镜像都不改它。
import { cellAt, cellBox, cellCenter, cellSizeOf, gridOrigin, isHex, type Cell, type GridSpec, type Pt } from './grid'

export interface TokenBox { x: number; y: number; width: number; height: number; /** 官方 TOKEN_SHAPES：0/1 椭圆、2/3 梯形、4/5 矩形。 */ shape?: number }
export interface Bounds { width: number; height: number }
export interface Segment { c: [number, number, number, number] }
/** 没有网格的图按这个大小的虚拟方格算重叠。 */
const BARE = 100

const half = (v: number): number => Math.max(0.5, Math.round((Number.isFinite(v) ? v : 1) * 2) / 2)
const sizeOf = (g: GridSpec | null): number => (g ? cellSizeOf(g) : BARE)

/** 六角多格里每一格中心（单位 = 一格外框的宽 / 高，相对棋子外框左上角）；按“行排”算，列排的转置。 */
function hexRows(w: number, h: number, shape: number): Array<[number, number]> {
  if (w <= 1 && h <= 1) return [[w / 2, h / 2]]
  const out: Array<[number, number]> = []
  const whole = Number.isInteger(w) && Number.isInteger(h)
  if (whole && shape <= 3 && (shape <= 1 ? h < 2 * w : h <= w)) {
    // 椭圆 / 梯形：最宽那一行有 w 格，往上下每远一行少一格，左右居中
    const widest = shape === 0 ? Math.floor((h - 1) / 2) : shape === 1 ? Math.floor(h / 2) : shape === 2 ? 0 : h - 1
    for (let r = 0; r < h; r++) {
      const n = w - Math.abs(r - widest)
      for (let k = 0; k < n; k++) out.push([(w - n) / 2 + 0.5 + k, 0.5 + 0.75 * r])
    }
    return out
  }
  // 矩形（和凑不成椭圆 / 梯形的尺寸）：隔行错半格，放得下几个放几个
  const rows = Math.max(1, Math.round(h)), flip = shape === 5 && rows > 1
  for (let r = 0; r < rows; r++) {
    const shifted = (r % 2 === 1) !== flip
    const start = shifted ? 1 : 0.5
    for (let x = start; x <= w - 0.5 + 1e-9; x += 1) out.push([x, 0.5 + 0.75 * r])
  }
  return out.length ? out : [[w / 2, h / 2]]
}
function hexOffsets(g: GridSpec, box: Pick<TokenBox, 'width' | 'height' | 'shape'>): Pt[] {
  const w = half(box.width), h = half(box.height), shape = box.shape ?? 0, cell = cellBox(g), columns = g.type >= 4
  const list = columns ? hexRows(h, w, shape).map(([a, b]) => [b, a] as [number, number]) : hexRows(w, h, shape)
  return list.map(([a, b]) => ({ x: a * cell.w, y: b * cell.h }))
}

/** 棋子在画布上的真实占地（像素外框）。 */
export function tokenFootprint(box: TokenBox, g: GridSpec | null): { x: number; y: number; width: number; height: number; cx: number; cy: number } {
  const w = half(box.width), h = half(box.height)
  let width = w * sizeOf(g), height = h * sizeOf(g)
  if (g && isHex(g)) {
    const cell = cellBox(g), squash = (n: number): number => 0.75 * Math.floor(n) + 0.5 * (n % 1) + 0.25
    width = (g.type >= 4 ? squash(w) : w) * cell.w
    height = (g.type >= 4 ? h : squash(h)) * cell.h
  }
  return { x: box.x, y: box.y, width, height, cx: box.x + width / 2, cy: box.y + height / 2 }
}

/** 这枚棋子占了哪些格。 */
export function occupiedCells(box: TokenBox, g: GridSpec | null): Cell[] {
  const unique = (cells: Cell[]): Cell[] => [...new Map(cells.map((c) => [`${c.i},${c.j}`, c])).values()]
  if (g && isHex(g)) return unique(hexOffsets(g, box).map((o) => cellAt(g, { x: box.x + o.x, y: box.y + o.y })))
  const size = sizeOf(g), o = g && g.type !== 0 ? gridOrigin(g) : { x: 0, y: 0 }, f = tokenFootprint(box, g)
  const out: Cell[] = []
  const first = (v: number, origin: number): number => Math.floor((v - origin) / size + 1e-6)
  const last = (v: number, origin: number): number => Math.ceil((v - origin) / size - 1e-6) - 1
  for (let i = first(f.y, o.y); i <= last(f.y + f.height, o.y); i++) for (let j = first(f.x, o.x); j <= last(f.x + f.width, o.x); j++) out.push({ i, j })
  return out
}

/** 松手时吸到哪：at = 想让棋子中心落在的点；交回棋子外框左上角。无网格原样。 */
export function snapPlacement(at: Pt, box: Pick<TokenBox, 'width' | 'height' | 'shape'>, g: GridSpec | null): Pt {
  const f = tokenFootprint({ x: 0, y: 0, ...box }, g), raw = { x: at.x - f.width / 2, y: at.y - f.height / 2 }
  if (!g || g.type === 0) return raw
  if (isHex(g)) {
    const anchor = hexOffsets(g, box)[0]!
    const c = cellCenter(g, cellAt(g, { x: raw.x + anchor.x, y: raw.y + anchor.y }))
    return { x: c.x - anchor.x, y: c.y - anchor.y }
  }
  const size = sizeOf(g), o = gridOrigin(g), w = half(box.width), h = half(box.height)
  // 不满一格的站在格子正中；整格数的对齐格线；一格半这类对齐半格
  const axis = (v: number, mid: number, origin: number, n: number): number => {
    if (n < 1) return origin + Math.floor((mid - origin) / size) * size + (size - n * size) / 2
    const step = Number.isInteger(n) ? size : size / 2
    return origin + Math.round((v - origin) / step) * step
  }
  return { x: axis(raw.x, at.x, o.x, w), y: axis(raw.y, at.y, o.y, h) }
}

/** 不许拖出地图：把左上角夹回图内。 */
export function clampPlacement(topLeft: Pt, box: Pick<TokenBox, 'width' | 'height' | 'shape'>, g: GridSpec | null, bounds: Bounds): Pt {
  const f = tokenFootprint({ x: 0, y: 0, ...box }, g)
  const clamp = (v: number, size: number, limit: number): number => Math.max(0, Math.min(v, Math.max(0, limit - size)))
  return { x: clamp(topLeft.x, f.width, bounds.width), y: clamp(topLeft.y, f.height, bounds.height) }
}

type Row = Record<string, unknown>
const isRow = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
/** 挡路的墙（直接读原始 walls）：move = 20，开着的门不挡。offset = 底图左上角（换成画布坐标）。 */
export function staticBlockingWalls(scene: unknown, levelId: string | null, offset: Pt = { x: 0, y: 0 }): Segment[] {
  if (!isRow(scene) || !Array.isArray(scene.walls)) return []
  return (scene.walls as unknown[]).flatMap((w): Segment[] => {
    if (!isRow(w) || !Array.isArray(w.c) || w.c.length !== 4 || !w.c.every((n) => typeof n === 'number' && Number.isFinite(n))) return []
    if (levelId && Array.isArray(w.levels) && w.levels.length && !w.levels.includes(levelId)) return []
    if ((w.move ?? 20) !== 20 || (Number(w.door) > 0 && w.ds === 1)) return []
    const [a, b, c, d] = w.c as number[]
    return [{ c: [a! - offset.x, b! - offset.y, c! - offset.x, d! - offset.y] }]
  })
}

function crosses(a: Pt, b: Pt, s: Segment): boolean {
  const [x1, y1, x2, y2] = s.c
  const d = (b.x - a.x) * (y2 - y1) - (b.y - a.y) * (x2 - x1)
  if (Math.abs(d) < 1e-9) return false
  const t = ((x1 - a.x) * (y2 - y1) - (y1 - a.y) * (x2 - x1)) / d, u = ((x1 - a.x) * (b.y - a.y) - (y1 - a.y) * (b.x - a.x)) / d
  return t >= 0 && t <= 1 && u >= 0 && u <= 1
}
/** 墙是不是压在棋子身上（贴着边不算）。 */
function onWall(f: { x: number; y: number; width: number; height: number }, walls: readonly Segment[]): boolean {
  const inset = Math.min(f.width, f.height) * 0.1
  const x0 = f.x + inset, y0 = f.y + inset, x1 = f.x + f.width - inset, y1 = f.y + f.height - inset
  const corners: Pt[] = [{ x: x0, y: y0 }, { x: x1, y: y0 }, { x: x1, y: y1 }, { x: x0, y: y1 }]
  const inside = (x: number, y: number): boolean => x > x0 && x < x1 && y > y0 && y < y1
  return walls.some((w) => inside(w.c[0], w.c[1]) || inside(w.c[2], w.c[3]) || corners.some((p, i) => crosses(p, corners[(i + 1) % 4]!, w)))
}

export interface Placement extends Pt { /** 找不到空位，只能叠着放。 */ crowded: boolean }
/**
 * 自动摆放（展开、批量投放）：从 origin 往外一圈圈找。终点不出图、不压墙、尽量不重叠，且从 origin 走直线过去不被墙隔开（不放进隔壁房间）。
 * 实在没有 = 叠在合法的位置上，标 crowded。taken = 图上已经有的棋子。
 */
export function findPlacementCells(origin: Pt, count: number, sizes: ReadonlyArray<Pick<TokenBox, 'width' | 'height' | 'shape'>>, walls: readonly Segment[], g: GridSpec | null, bounds: Bounds, taken: readonly TokenBox[] = []): Placement[] {
  const used = new Set(taken.flatMap((t) => occupiedCells(t, g)).map((c) => `${c.i},${c.j}`))
  const step = g && g.type !== 0 && isHex(g) ? Math.min(cellBox(g).w, cellBox(g).h) * 0.75 : sizeOf(g)
  const out: Placement[] = []
  for (let n = 0; n < count; n++) {
    const size = sizes[n] ?? sizes[sizes.length - 1] ?? { width: 1, height: 1 }
    let fallback: Pt | null = null, found: Pt | null = null
    const seen = new Set<string>()
    for (let ring = 0; ring <= 12 && !found; ring++) {
      const around: Pt[] = []
      for (let dx = -ring; dx <= ring; dx++) for (let dy = -ring; dy <= ring; dy++) if (Math.max(Math.abs(dx), Math.abs(dy)) === ring) around.push({ x: origin.x + dx * step, y: origin.y + dy * step })
      around.sort((a, b) => Math.hypot(a.x - origin.x, a.y - origin.y) - Math.hypot(b.x - origin.x, b.y - origin.y))
      for (const want of around) {
        const at = snapPlacement(want, size, g), key = `${Math.round(at.x)},${Math.round(at.y)}`
        if (seen.has(key)) continue
        seen.add(key)
        const f = tokenFootprint({ ...at, ...size }, g)
        if (f.x < -1e-6 || f.y < -1e-6 || f.x + f.width > bounds.width + 1e-6 || f.y + f.height > bounds.height + 1e-6) continue
        if (onWall(f, walls) || walls.some((w) => crosses(origin, { x: f.cx, y: f.cy }, w))) continue
        fallback ??= at
        if (occupiedCells({ ...at, ...size }, g).some((c) => used.has(`${c.i},${c.j}`))) continue
        found = at
        break
      }
    }
    const at = found ?? fallback ?? clampPlacement(snapPlacement(origin, size, g), size, g, bounds)
    for (const c of occupiedCells({ ...at, ...size }, g)) used.add(`${c.i},${c.j}`)
    out.push({ ...at, crowded: !found })
  }
  return out
}
