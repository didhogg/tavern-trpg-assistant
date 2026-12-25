// 两张线稿对位置（P8-5-R R1 第 2 步，规划 §4.5「散件配对」）：在读取后台线程里跑。求位置全部调 OpenCV：
//   ORB 找特征 → BFMatcher.knnMatch 配对 → estimateAffine2D（RANSAC）先求个大概；
//   按大概的位置把数据线稿摆正（warpAffine），和底图一样大小再配一遍，吻合的多得多、也铺得开，求出细的。吻合点只说明「可能在这里」，不决定放不放行；
//   放不放行看 align-check.ts：用最后采用的这个变换，逐段核对没参与求解的线（离线远近用 OpenCV 的 distanceTransform）。
import type CV from '@techstark/opencv-js'
import { checkFit, type Affine, type Fit, type Spot, type Stroke } from './align-check'
export type Cv = typeof CV

/** 线稿：灰度，n × n，白底黑线；内容从左上角画起，占 w × h。 */
export interface Lines { px: Uint8Array; w: number; h: number }
/** 数据的线稿：多带一份线本身的坐标，核对时用。 */
export interface Drawn extends Lines { strokes: Stroke[] }
export interface LineMatch {
  /** 用的是 a 里的第几张（同一份数据的不同朝向）。 */
  pick: number
  /** a 的像素 → b 的像素：x' = m0·x + m1·y + m2，y' = m3·x + m4·y + m5。核对的和交回去用的是同一个。 */
  m: [number, number, number, number, number, number]
  pairs: number
  hits: number
  fit: Fit
  ok: boolean
  /** 两个朝向都核对得上、位置却不一样：分不清，ok = false。 */
  rival?: true
}

const RATIO = 0.8, NEAR = 3, FEATURES = 6000
/**
 * 最多抽几轮：重复的小房子多的图，真的吻合不到一成，一轮要三对全是真的才求得对。按 RANSAC 的公式 ln(1 − 0.999) / ln(1 − 0.08³) ≈ 13,500 轮才有 99.9% 的把握，
 * OpenCV 默认的 2,000 轮要靠运气；吻合多的图它自己会提前停。
 */
const ROUNDS = 20_000
/** 够不够格去核对：点太少求出来的变换没有意义。 */
const TRY = 8
/** 摆正以后再配，同一处不会差出这么远（像素）。棋盘格一格多大：黑格里的吻合拿来求，白格里的线留着核对。 */
const CLOSE = 12, TILE = 160
type Pair = { p: [number, number]; q: [number, number]; r: number }

/** 去掉求解带出来的一点点斜拉，只留整体放大、旋转、平移（吻合点的中心不动）：吻合都在图中间时，斜拉一点点到图角就偏出去很多。 */
function unskewed(m: readonly number[], at: ReadonlyArray<readonly [number, number]>): number[] {
  const c = (m[0]! + m[4]!) / 2, d = (m[3]! - m[1]!) / 2, x = at.reduce((s, p) => s + p[0], 0) / at.length, y = at.reduce((s, p) => s + p[1], 0) / at.length
  return [c, -d, m[0]! * x + m[1]! * y + m[2]! - (c * x - d * y), d, c, m[3]! * x + m[4]! * y + m[5]! - (d * x + c * y)]
}
/** 底图上每个像素离最近的线有多远。 */
function distanceOf(cv: Cv, b: Lines, n: number, keep: <T extends { delete(): void }>(x: T) => T): Float32Array {
  const bin = keep(new cv.Mat()), out = keep(new cv.Mat())
  cv.threshold(keep(cv.matFromArray(n, n, cv.CV_8UC1, b.px as never)), bin, 160, 255, cv.THRESH_BINARY)
  cv.distanceTransform(bin, out, cv.DIST_L2, 3)
  return new Float32Array(out.data32F)
}
/** 两边写明的图幅一样大：位置是写明的，不用找，正着、翻过来各按它核对一次（和找出来的位置用同一把尺子）。都没过 = null；两个朝向都过 = 分不清。 */
export function checkPlaced(cv: Cv, a: readonly Drawn[], b: Lines, n: number, m: Affine): LineMatch | null {
  const trash: Array<{ delete(): void }> = []
  try {
    const near = distanceOf(cv, b, n, (x) => { trash.push(x); return x })
    const good = a.flatMap((one, pick): LineMatch[] => { const fit = checkFit(near, n, b, one.strokes, m, []); return fit.ok ? [{ pick, m: [...m] as LineMatch['m'], pairs: 0, hits: 0, fit, ok: true }] : [] })
    return good.length > 1 ? { ...good[0]!, ok: false, rival: true } : good[0] ?? null
  } finally { for (const x of trash.reverse()) x.delete() }
}
export function matchLines(cv: Cv, a: readonly Drawn[], b: Lines, n: number): LineMatch | null {
  const trash: Array<{ delete(): void }> = []
  const keep = <T extends { delete(): void }>(x: T): T => { trash.push(x); return x }
  const features = (px: Uint8Array) => {
    const m = keep(cv.matFromArray(n, n, cv.CV_8UC1, px as never)), orb = keep(new cv.ORB(FEATURES)), points = keep(new cv.KeyPointVector()), desc = keep(new cv.Mat())
    orb.detectAndCompute(m, keep(new cv.Mat()), points, desc)
    return { points, desc }
  }
  const solve = (list: readonly Pair[]): number[] | null => {
    if (list.length < TRY) return null
    const at = (v: number[]) => keep(cv.matFromArray(list.length, 1, cv.CV_32FC2, v))
    const M = keep(cv.estimateAffine2D(at(list.flatMap((x) => x.p)), at(list.flatMap((x) => x.q)), keep(new cv.Mat()), cv.RANSAC, NEAR, ROUNDS, 0.999))
    return M.rows ? [...M.data64F] : null
  }
  const match = (fa: ReturnType<typeof features>, fb: ReturnType<typeof features>): Pair[] => {
    const found = keep(new cv.DMatchVectorVector())
    keep(new cv.BFMatcher(cv.NORM_HAMMING, false)).knnMatch(fa.desc, fb.desc, found, 2)
    const pairs: Pair[] = []
    for (let i = 0; i < found.size(); i++) {
      const two = found.get(i)
      if (two.size() >= 2) {
        const x = two.get(0), y = two.get(1)
        if (x.distance < RATIO * y.distance) { const k = fa.points.get(x.queryIdx), l = fb.points.get(x.trainIdx); pairs.push({ p: [k.pt.x, k.pt.y], q: [l.pt.x, l.pt.y], r: Math.max(k.size, l.size) }) }
      }
      two.delete()
    }
    return pairs
  }
  const fits = (m: readonly number[]) => ({ p: [x, y], q: [u, v] }: Pair): boolean => Math.hypot(m[0]! * x + m[1]! * y + m[2]! - u, m[3]! * x + m[4]! * y + m[5]! - v) <= NEAR
  try {
    let far: Float32Array | null = null
    /** 用到才算一次。 */
    const distance = (): Float32Array => {
      return (far ??= distanceOf(cv, b, n, keep))
    }
    const fb = features(b.px), all: LineMatch[] = []
    for (const [pick, one] of a.entries()) {
      const fa = features(one.px)
      if (!fa.desc.rows || !fb.desc.rows) continue
      const pairs = match(fa, fb)
      const rough = solve(pairs), near = rough ? pairs.filter(fits(rough)) : []
      if (!rough || near.length < TRY) continue
      // 摆正了再配一遍：只拿黑格里的吻合求这一小步的修正
      const turned = keep(new cv.Mat())
      cv.warpAffine(keep(cv.matFromArray(n, n, cv.CV_8UC1, one.px as never)), turned, keep(cv.matFromArray(2, 3, cv.CV_64F, rough)), new cv.Size(n, n), cv.INTER_LINEAR, cv.BORDER_CONSTANT, new cv.Scalar(255))
      const again = features(new Uint8Array(turned.data)), black = again.desc.rows ? match(again, fb).filter(({ p, q }) => Math.hypot(p[0] - q[0], p[1] - q[1]) <= CLOSE && (Math.floor(q[0] / TILE) + Math.floor(q[1] / TILE)) % 2 === 0) : []
      const c = solve(black), hits = c ? black.filter(fits(c)) : near
      const m = c && hits.length >= TRY ? [c[0]! * rough[0]! + c[1]! * rough[3]!, c[0]! * rough[1]! + c[1]! * rough[4]!, c[0]! * rough[2]! + c[1]! * rough[5]! + c[2]!, c[3]! * rough[0]! + c[4]! * rough[3]!, c[3]! * rough[1]! + c[4]! * rough[4]!, c[3]! * rough[2]! + c[4]! * rough[5]! + c[5]!] : rough
      const scale = Math.sqrt(Math.abs(m[0]! * m[4]! - m[1]! * m[3]!))
      // 两次里参与过求解的每一处，连同特征点看过的那一片（边长 = 特征点的 size，取外接圆），都不拿来核对
      const spots = [...near.map((x) => ({ ...x, r: x.r * Math.max(1, scale) })), ...hits].map((x): Spot => ({ x: x.q[0], y: x.q[1], r: x.r * Math.SQRT1_2 }))
      // 先按没有斜拉的核对；对不上（有的图横竖比例本来就差一点）再按原样求出来的核对。核对的是哪个，交回去用的就是哪个
      const inv = 1 / (m[0]! * m[4]! - m[1]! * m[3]!), back = hits.map(({ q: [u, v] }): [number, number] => { const x = u - m[2]!, y = v - m[5]!; return [(m[4]! * x - m[1]! * y) * inv, (m[0]! * y - m[3]! * x) * inv] })
      const tries = [unskewed(m, back), m].map((t) => ({ t, fit: checkFit(distance(), n, b, one.strokes, t as unknown as Affine, spots) })), use = tries.find((x) => x.fit.ok) ?? tries[1]!
      all.push({ pick, m: use.t as LineMatch['m'], pairs: pairs.length, hits: hits.length, fit: use.fit, ok: use.fit.ok })
    }
    const good = all.filter((x) => x.ok).sort((x, y) => y.fit.aligned - x.fit.aligned), best = good[0] ?? all.sort((x, y) => y.hits - x.hits)[0] ?? null
    return good.length > 1 ? { ...good[0]!, ok: false, rival: true } : best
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
