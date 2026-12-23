// 两张线稿对位置（P8-5-R R1 第 2 步，规划 §4.5「散件配对」）：在读取后台线程里跑。这里只有接线和判定，算法全部调 OpenCV：
//   ORB 找特征 → BFMatcher.knnMatch 配对 → estimateAffine2D（RANSAC）求变换。六成配对求解，四成留着只核对。
//   判定门槛见规划 §4.5 第 6 条，不为哪个样本调。
import type CV from '@techstark/opencv-js'
export type Cv = typeof CV

/** 线稿：灰度，n × n，白底黑线；内容从左上角画起，占 w × h。 */
export interface Lines { px: Uint8Array; w: number; h: number }
export interface LineMatch {
  /** 用的是 a 里的第几张（同一份数据的不同朝向）。 */
  pick: number
  /** a 的像素 → b 的像素：x' = m0·x + m1·y + m2，y' = m3·x + m4·y + m5。 */
  m: [number, number, number, number, number, number]
  pairs: number
  hits: number
  /** 留着核对的配对：总数和对上的数。 */
  held: number
  heldHits: number
  /** 两个方向缩放之比（1 = 没压扁）。 */
  squash: number
  /** 吻合处落在数据自己范围的几个角（数据可能只占图片的一部分，按图片切会冤枉它；挤在一小块的仍然过不了）。 */
  corners: number
  /** 第二道核对：数据的线按这个位置放上去，有多少压在底图的线上；故意挪开几处时最多压上多少。 */
  overlap?: { on: number; off: number }
  ok: boolean
}

const RATIO = 0.8, NEAR = 3, FEATURES = 6000
export const GATE = { hits: 100, share: 0.25, squash: 0.05, corners: 3, perCorner: 5 }

/**
 * 特征点太少（几百栋小房子这类重复的小形状，ORB 认不出多少）时的第二道核对，用的是没参与求解的全部线条：
 *   数据的线照求出来的位置放到底图上，几乎每一处都压在底图的线上（离线不超过 ON_PX 像素），而挪开几处就明显压不上。
 */
const OVERLAP = { tries: 8, on: 0.97, gap: 0.2, inside: 0.9 }, ON_PX = 2, SHIFTS = [[15, 0], [0, 15], [-20, 20], [30, 30], [-40, 10], [25, -35]] as const
export function matchLines(cv: Cv, a: readonly Lines[], b: Lines, n: number): LineMatch | null {
  const trash: Array<{ delete(): void }> = []
  const keep = <T extends { delete(): void }>(x: T): T => { trash.push(x); return x }
  const features = (px: Uint8Array) => {
    const m = keep(cv.matFromArray(n, n, cv.CV_8UC1, px as never)), orb = keep(new cv.ORB(FEATURES)), points = keep(new cv.KeyPointVector()), desc = keep(new cv.Mat())
    orb.detectAndCompute(m, keep(new cv.Mat()), points, desc)
    return { points, desc }
  }
  const solve = (p: number[], q: number[]): number[] | null => {
    if (p.length < 16) return null
    const rows = p.length / 2
    const M = keep(cv.estimateAffine2D(keep(cv.matFromArray(rows, 1, cv.CV_32FC2, p)), keep(cv.matFromArray(rows, 1, cv.CV_32FC2, q)), keep(new cv.Mat()), cv.RANSAC, NEAR))
    return M.rows ? [...M.data64F] : null
  }
  try {
    const fb = features(b.px)
    let far: Float32Array | null = null
    /** 底图上每个像素离最近的线有多远（OpenCV 距离变换），只在要用时算一次。 */
    const distance = (): Float32Array => {
      if (far) return far
      const bin = keep(new cv.Mat()), out = keep(new cv.Mat())
      cv.threshold(keep(cv.matFromArray(n, n, cv.CV_8UC1, b.px as never)), bin, 160, 255, cv.THRESH_BINARY)
      cv.distanceTransform(bin, out, cv.DIST_L2, 3)
      return (far = new Float32Array(out.data32F))
    }
    const overlapOf = (px: Uint8Array, m: readonly number[]): { on: number; off: number } | null => {
      const near = distance(), ink: number[] = []
      for (let i = 0; i < px.length; i += 3) if (px[i]! < 128) ink.push(i)
      const share = (dx: number, dy: number): { hit: number; inside: number } => {
        let hit = 0, inside = 0
        for (const i of ink) {
          const x = i % n, y = (i / n) | 0, u = Math.round(m[0]! * x + m[1]! * y + m[2]! + dx), v = Math.round(m[3]! * x + m[4]! * y + m[5]! + dy)
          if (u < 0 || v < 0 || u >= n || v >= n) continue
          inside++
          if (near[v * n + u]! <= ON_PX) hit++
        }
        return { hit: hit / Math.max(1, inside), inside: inside / Math.max(1, ink.length) }
      }
      const at = share(0, 0)
      return at.inside < OVERLAP.inside ? null : { on: at.hit, off: Math.max(...SHIFTS.map(([x, y]) => share(x, y).hit)) }
    }
    let best: LineMatch | null = null
    for (const [pick, one] of a.entries()) {
      const fa = features(one.px)
      if (!fa.desc.rows || !fb.desc.rows) continue
      const found = keep(new cv.DMatchVectorVector())
      keep(new cv.BFMatcher(cv.NORM_HAMMING, false)).knnMatch(fa.desc, fb.desc, found, 2)
      const pairs: Array<[number, number, number, number]> = []
      for (let i = 0; i < found.size(); i++) {
        const two = found.get(i)
        if (two.size() >= 2) {
          const x = two.get(0), y = two.get(1)
          if (x.distance < RATIO * y.distance) { const p = fa.points.get(x.queryIdx).pt, q = fb.points.get(x.trainIdx).pt; pairs.push([p.x, p.y, q.x, q.y]) }
        }
        two.delete()
      }
      const mine = pairs.filter((_, i) => i % 5 < 3), rest = pairs.filter((_, i) => i % 5 >= 3)
      const m = solve(mine.flatMap((x) => [x[0], x[1]]), mine.flatMap((x) => [x[2], x[3]]))
      if (!m) continue
      const fits = (k: readonly number[]) => ([x, y, u, v]: [number, number, number, number]): boolean => Math.hypot(k[0]! * x + k[1]! * y + k[2]! - u, k[3]! * x + k[4]! * y + k[5]! - v) <= NEAR
      const hits = pairs.filter(fits(m)), heldHits = rest.filter(fits(m)).length
      const squash = Math.hypot(m[0]!, m[3]!) / Math.hypot(m[1]!, m[4]!)
      const quarter = [0, 0, 0, 0]
      for (const h of hits) quarter[(h[0] > one.w / 2 ? 1 : 0) + (h[1] > one.h / 2 ? 2 : 0)]!++
      const corners = quarter.filter((x) => x >= GATE.perCorner).length
      const first = hits.length >= GATE.hits && hits.length / pairs.length >= GATE.share && heldHits / Math.max(1, rest.length) >= GATE.share && Math.abs(squash - 1) <= GATE.squash && corners >= GATE.corners
      const overlap = !first && hits.length >= OVERLAP.tries && Math.abs(squash - 1) <= GATE.squash ? overlapOf(one.px, m) : null
      const ok = first || (!!overlap && overlap.on >= OVERLAP.on && overlap.on - overlap.off >= OVERLAP.gap)
      if (best && (best.ok && !ok || (best.ok === ok && best.hits >= hits.length))) continue
      // 核对过了，再用全部吻合的配对求一次，位置更细
      const fine: number[] = ok ? solve(hits.flatMap((x) => [x[0], x[1]]), hits.flatMap((x) => [x[2], x[3]])) ?? m : m
      best = { pick, m: fine as LineMatch['m'], pairs: pairs.length, hits: hits.length, held: rest.length, heldHits, squash, corners, ...(overlap ? { overlap } : {}), ok }
    }
    return best
  } finally { for (const x of trash.reverse()) x.delete() }
}

let loading: Promise<Cv> | null = null
/** OpenCV 约 13 MB，用到才加载；加载失败下次再试。 */
export function loadCv(url: URL): Promise<Cv> {
  loading ??= (async () => {
    await import(/* @vite-ignore */ url.href)
    const g = globalThis as { cv?: Cv | Promise<Cv> }
    const cv = await g.cv
    if (!cv?.Mat) throw new Error('OpenCV 没有加载起来')
    return cv
  })().catch((e: unknown) => { loading = null; throw e })
  return loading
}
