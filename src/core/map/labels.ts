// 画布上的文字标注和避让（P8-5B2，设计 D22 第 3 条 + D23 文字规范）：纯函数，不碰界面。
//   复用：rbush（成熟的 R 树，MIT，碰撞检测）、polylabel（Mapbox 的「最大内切圆中心」，ISC：月牙形、L 形、带湖心岛的面，标签也落在区域内部）。
//   自写的只有排队规则：按设计的优先级，一个一个试 8 个方位（右 → 下 → 左 → 上 → 右下 → 右上 → 左下 → 左上），碰到已放的就换下一个方位，8 个都碰就不画（对象本身照样在、照样可搜可选）。
//   线的标注：取可见部分里最长的一段，文字沿线转、保证左到右可读；这一段屏幕长度 < 文字宽 × 1.15 就不画（不溢出乱飞）。
import RBush from 'rbush'
import polylabel from 'polylabel'

export type LabelKind = 'point' | 'line' | 'region'
/** 优先级，数字小的先放（设计 D22 第 3 条）：① 选中 ② 队伍 ③ 悬停 ④ 带图标 / 自建 ⑤ 大区域名 ⑥ 线名 ⑦ 普通点名。 */
export const PRIO = { selected: 0, party: 1, hover: 2, icon: 3, region: 4, line: 5, plain: 6 } as const
export interface LabelCand {
  key: string; text: string; kind: LabelKind; prio: number
  /** 屏幕上这个文字的宽高（调用方量好，含光晕）。 */
  w: number; h: number
  /** 点：屏幕位置 + 点本体半径（文字离开点本体一点）。 */
  x?: number; y?: number; r?: number
  /** 线：屏幕折线；面：屏幕外环（外环 + 洞，polylabel 用）。 */
  line?: Array<[number, number]>; rings?: number[][][]
  /** 面：作者给了标签位置（屏幕坐标）就用它。 */
  at?: [number, number]
  /** 排序用：面按屏幕面积大的先放。 */
  area?: number
}
export interface LabelPlaced { key: string; text: string; kind: LabelKind; x: number; y: number; w: number; h: number; /** 线标注的旋转（弧度，已翻成左到右可读）。 */ angle: number; /** 点标注选了哪个方位（0 = 右）。 */ anchor: number }

const DIRS: Array<[number, number]> = [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]] // 右 下 左 上 右下 右上 左下 左上
const GAP = 3
interface Box { minX: number; minY: number; maxX: number; maxY: number }

/** 点标注的 8 个方位的外框（中心在 (px, py)，点本体半径 r）。 */
export function pointBoxes(px: number, py: number, r: number, w: number, h: number): Box[] {
  return DIRS.map(([dx, dy]) => {
    const cx = px + dx * (r + GAP + (dx ? w / 2 : 0)), cy = py + dy * (r + GAP + (dy ? h / 2 : 0))
    return { minX: cx - w / 2, minY: cy - h / 2, maxX: cx + w / 2, maxY: cy + h / 2 }
  })
}

/** 一条折线里最长的一段（只算落在视口里的部分，按屏幕长度）。 */
export function longestVisibleSegment(line: ReadonlyArray<[number, number]>, view: Box): { a: [number, number]; b: [number, number]; len: number } | null {
  let best: { a: [number, number]; b: [number, number]; len: number } | null = null
  for (let i = 1; i < line.length; i++) {
    const a = clipPoint(line[i - 1]!, line[i]!, view)
    if (!a) continue
    const len = Math.hypot(a[1][0] - a[0][0], a[1][1] - a[0][1])
    if (!best || len > best.len) best = { a: a[0], b: a[1], len }
  }
  return best
}
/** 线段裁到视口（Liang–Barsky）；完全在外 = null。 */
function clipPoint(p: [number, number], q: [number, number], v: Box): [[number, number], [number, number]] | null {
  let t0 = 0, t1 = 1
  const dx = q[0] - p[0], dy = q[1] - p[1]
  for (const [pp, qq] of [[-dx, p[0] - v.minX], [dx, v.maxX - p[0]], [-dy, p[1] - v.minY], [dy, v.maxY - p[1]]] as const) {
    if (pp === 0) { if (qq < 0) return null } else { const r = qq / pp; if (pp < 0) { if (r > t1) return null; if (r > t0) t0 = r } else { if (r < t0) return null; if (r < t1) t1 = r } }
  }
  return [[p[0] + t0 * dx, p[1] + t0 * dy], [p[0] + t1 * dx, p[1] + t1 * dy]]
}

/** 旋转后的文字外框（中心 (cx, cy)、转角 angle）的轴对齐外接框。 */
const rotBox = (cx: number, cy: number, w: number, h: number, a: number): Box => {
  const c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a))
  const hw = (w * c + h * s) / 2, hh = (w * s + h * c) / 2
  return { minX: cx - hw, minY: cy - hh, maxX: cx + hw, maxY: cy + hh }
}

/**
 * 排队放标注：按优先级（同级按面积大的 / 输入先后）一个一个放，和已放的碰就换下一个方位；视口外的不放。
 * 选中的（PRIO.selected）永不因碰撞被丢：它先放，别人让它。blocked = 先占住的外框（队伍图钉、聚合圆等不能被文字盖住的东西）。
 */
/** avoid = false：不避让（「全显」模式，每个名字都放在它的首选位置，允许叠）。 */
export function placeLabels(cands: readonly LabelCand[], view: Box, blocked: readonly Box[] = [], avoid = true): LabelPlaced[] {
  const tree = new RBush<Box>()
  tree.load([...blocked])
  // 队伍图钉、聚合圆这些「不是标注」的东西：谁都不能压在上面（选中的标注也一样；只有选中的标注可以压别的标注）
  const wall = new RBush<Box>()
  wall.load([...blocked])
  const blockedHit = (b: Box): boolean => avoid && wall.collides({ minX: b.minX + 0.5, minY: b.minY + 0.5, maxX: b.maxX - 0.5, maxY: b.maxY - 0.5 })
  // 外框刚好挨着（边重合）不算碰：缩进 0.5 像素再查
  const hit = (b: Box): boolean => avoid && tree.collides({ minX: b.minX + 0.5, minY: b.minY + 0.5, maxX: b.maxX - 0.5, maxY: b.maxY - 0.5 })
  const inView = (b: Box): boolean => b.maxX >= view.minX && b.minX <= view.maxX && b.maxY >= view.minY && b.minY <= view.maxY
  const order = cands.map((c, i) => ({ c, i })).sort((a, b) => a.c.prio - b.c.prio || (b.c.area ?? 0) - (a.c.area ?? 0) || a.i - b.i)
  const out: LabelPlaced[] = []
  for (const { c } of order) {
    let placed: LabelPlaced | null = null
    if (c.kind === 'point' && c.x !== undefined && c.y !== undefined) {
      const boxes = pointBoxes(c.x, c.y, c.r ?? 5, c.w, c.h)
      // 选中的标注：可以压别的标注，但不压队伍图钉 / 聚合圆；8 个方位全被它们占住才回到首选方位（宁可压住也要看得见）
      const order = c.prio === PRIO.selected && boxes.some((bb) => !blockedHit(bb)) ? boxes.map((_, i) => i).filter((i) => !blockedHit(boxes[i]!)) : boxes.map((_, i) => i)
      for (const d of order) {
        const b = boxes[d]!
        if (!inView(b)) continue
        if (hit(b) && c.prio !== PRIO.selected) continue
        placed = { key: c.key, text: c.text, kind: 'point', x: (b.minX + b.maxX) / 2, y: (b.minY + b.maxY) / 2, w: c.w, h: c.h, angle: 0, anchor: d }
        tree.insert(b); break
      }
    } else if (c.kind === 'region') {
      let p: [number, number] | null = c.at ?? null
      if (!p && c.rings?.length) {
        // 面比视口大 / 一部分在视口外：只在可见那一块里找最大内切圆中心（整张面的中心可能在视口外，标注就看不见了）
        const outer = c.rings[0]!
        const xs = outer.map((q) => q[0]!), ys = outer.map((q) => q[1]!)
        const whole = Math.min(...xs) >= view.minX && Math.max(...xs) <= view.maxX && Math.min(...ys) >= view.minY && Math.max(...ys) <= view.maxY
        const ring = whole ? outer : clipRing(outer, view)
        if (ring.length >= 3) { const q = polylabel([ring, ...c.rings.slice(1)], 1); p = [q[0]!, q[1]!] }
      }
      if (p) {
        const b = { minX: p[0] - c.w / 2, minY: p[1] - c.h / 2, maxX: p[0] + c.w / 2, maxY: p[1] + c.h / 2 }
        if (inView(b) && (!hit(b) || c.prio === PRIO.selected)) { placed = { key: c.key, text: c.text, kind: 'region', x: p[0], y: p[1], w: c.w, h: c.h, angle: 0, anchor: 0 }; tree.insert(b) }
      }
    } else if (c.kind === 'line' && c.line) {
      const seg = longestVisibleSegment(c.line, view)
      if (seg && seg.len >= c.w * 1.15) {
        let a = Math.atan2(seg.b[1] - seg.a[1], seg.b[0] - seg.a[0])
        if (a > Math.PI / 2 || a < -Math.PI / 2) a += a > 0 ? -Math.PI : Math.PI // 翻成左到右可读
        const cx = (seg.a[0] + seg.b[0]) / 2, cy = (seg.a[1] + seg.b[1]) / 2
        const b = rotBox(cx, cy, c.w, c.h, a)
        if (!hit(b) || c.prio === PRIO.selected) { placed = { key: c.key, text: c.text, kind: 'line', x: cx, y: cy, w: c.w, h: c.h, angle: a, anchor: 0 }; tree.insert(b) }
      }
    }
    if (placed) out.push(placed)
  }
  return out
}

/** 多边形外环裁到视口矩形（Sutherland–Hodgman，对凸的裁剪窗口；凹多边形裁出来可能带退化的边，只拿来找标注位置够用）。 */
export function clipRing(ring: number[][], v: Box): number[][] {
  let out = ring
  const edges: Array<{ inside: (p: number[]) => boolean; cut: (a: number[], b: number[]) => number[] }> = [
    { inside: (p) => p[0]! >= v.minX, cut: (a, b) => [v.minX, a[1]! + ((b[1]! - a[1]!) * (v.minX - a[0]!)) / (b[0]! - a[0]!)] },
    { inside: (p) => p[0]! <= v.maxX, cut: (a, b) => [v.maxX, a[1]! + ((b[1]! - a[1]!) * (v.maxX - a[0]!)) / (b[0]! - a[0]!)] },
    { inside: (p) => p[1]! >= v.minY, cut: (a, b) => [a[0]! + ((b[0]! - a[0]!) * (v.minY - a[1]!)) / (b[1]! - a[1]!), v.minY] },
    { inside: (p) => p[1]! <= v.maxY, cut: (a, b) => [a[0]! + ((b[0]! - a[0]!) * (v.maxY - a[1]!)) / (b[1]! - a[1]!), v.maxY] },
  ]
  for (const e of edges) {
    const input = out; out = []
    for (let i = 0; i < input.length; i++) {
      const cur = input[i]!, prev = input[(i + input.length - 1) % input.length]!
      if (e.inside(cur)) { if (!e.inside(prev)) out.push(e.cut(prev, cur)); out.push(cur) } else if (e.inside(prev)) out.push(e.cut(prev, cur))
    }
    if (!out.length) break
  }
  return out
}
