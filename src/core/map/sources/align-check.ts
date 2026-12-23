// 数据按求出来的位置放到底图上，对不对得齐（P8-rendering 单元 1，规划 §4.5）。纯函数，不求解，只核对最后采用的那个位置。
//   求解用过的那几片整片不算（连同它们周围看过的范围），剩下的线切成一段一段逐段看：几乎每一段都压在底图的线上，图上每一片都是这样，
//   而且整体挪到附近任何别的地方就对不上（一格一格重复的图案挪一格照样压得上，那就分不清是哪一格，不算数）。
/** 一条线在线稿里的坐标：x0, y0, x1, y1… */
export type Stroke = ArrayLike<number>
export type Affine = readonly [number, number, number, number, number, number]
/** 求解时看过的一处：底图线稿里的位置和范围。 */
export interface Spot { x: number; y: number; r: number }
export interface Fit {
  /** 拿来核对的有几段、对齐的有几段。 */
  pieces: number
  aligned: number
  /** 横竖各三等分，有线的有几片；对得最差的一片对齐了几成。 */
  regions: number
  weakest: number
  /** 挪到附近别处，最多还能对齐几成。 */
  elsewhere: number
  ok: boolean
}
/** 一段最长多少像素；短于 MIN 的看不出对没对齐，不算。 */
const PIECE = 48, MIN = 10, STEP = 2
/** 线稿长边 1,600 像素，线宽 1.5：离线不超过 2 像素算压在线上；一段里九成的点压着算这一段对齐。 */
const NEAR = 2, FULL = 0.9
const NEED = { pieces: 24, share: 0.9, regions: 4, weakest: 0.75, elsewhere: 0.5 }
/** 挪开看的范围和步子：和本位用同一把尺子（同一个容差），步子不大于容差，一格都不漏。 */
const REACH = 60, SHIFT = NEAR, APART = 8, SAMPLE = 400

/** near = 底图上每个像素离最近的线有多远（n × n）；box = 底图在线稿里占的宽高。 */
export function checkFit(near: ArrayLike<number>, n: number, box: { w: number; h: number }, strokes: readonly Stroke[], m: Affine, used: readonly Spot[]): Fit {
  const pieces: Array<{ p: number[]; x: number; y: number }> = []
  const take = (p: number[], len: number): void => {
    if (len < MIN) return
    let x = 0, y = 0
    for (let i = 0; i < p.length; i += 2) {
      const u = p[i]!, v = p[i + 1]!
      if (u < 0 || v < 0 || u >= box.w || v >= box.h) return // 画到图外的，底图上看不到
      if (used.some((s) => Math.hypot(s.x - u, s.y - v) <= s.r)) return
      x += u; y += v
    }
    pieces.push({ p, x: (x * 2) / p.length, y: (y * 2) / p.length })
  }
  for (const s of strokes) {
    let p: number[] = [], len = 0
    for (let i = 2; i < s.length; i += 2) {
      const at = (k: number): [number, number] => [m[0] * s[k]! + m[1] * s[k + 1]! + m[2], m[3] * s[k]! + m[4] * s[k + 1]! + m[5]]
      const [ax, ay] = at(i - 2), [bx, by] = at(i), d = Math.hypot(bx - ax, by - ay), c = Math.max(1, Math.ceil(d / STEP))
      for (let t = 0; t < c; t++) {
        p.push(ax + ((bx - ax) * t) / c, ay + ((by - ay) * t) / c); len += d / c
        if (len >= PIECE) { take(p, len); p = []; len = 0 }
      }
    }
    take(p, len)
  }
  const on = (p: readonly number[], dx: number, dy: number): boolean => {
    let miss = Math.floor((p.length / 2) * (1 - FULL))
    for (let i = 0; i < p.length; i += 2) {
      const u = Math.round(p[i]! + dx), v = Math.round(p[i + 1]! + dy)
      if ((u < 0 || v < 0 || u >= n || v >= n || near[v * n + u]! > NEAR) && --miss < 0) return false
    }
    return true
  }
  const x0 = Math.min(...pieces.map((q) => q.x)), x1 = Math.max(...pieces.map((q) => q.x)), y0 = Math.min(...pieces.map((q) => q.y)), y1 = Math.max(...pieces.map((q) => q.y))
  const third = (v: number, a: number, b: number): number => Math.min(2, Math.floor(((v - a) / (b - a || 1)) * 3))
  const cells = new Map<number, [all: number, good: number]>()
  let aligned = 0
  for (const q of pieces) {
    const good = on(q.p, 0, 0), k = third(q.x, x0, x1) + third(q.y, y0, y1) * 3, c = cells.get(k) ?? [0, 0]
    if (good) aligned++
    cells.set(k, [c[0] + 1, c[1] + Number(good)])
  }
  // 只有一两段的一片说明不了什么
  const real = [...cells.values()].filter((c) => c[0] >= 3), out = { pieces: pieces.length, aligned, regions: real.length, weakest: real.length ? Math.min(...real.map((c) => c[1] / c[0])) : 0, elsewhere: 0 }
  if (out.pieces < NEED.pieces || aligned / out.pieces < NEED.share || out.regions < NEED.regions || out.weakest < NEED.weakest) return { ...out, ok: false }
  const every = Math.max(1, Math.ceil(pieces.length / SAMPLE)), some = pieces.filter((_, i) => i % every === 0)
  for (let dx = -REACH; dx <= REACH; dx += SHIFT) for (let dy = -REACH; dy <= REACH; dy += SHIFT) {
    if (Math.hypot(dx, dy) < APART) continue
    let good = 0
    for (const q of some) if (on(q.p, dx, dy)) good++
    out.elsewhere = Math.max(out.elsewhere, good / some.length)
  }
  return { ...out, ok: out.elsewhere <= NEED.elsewhere }
}
