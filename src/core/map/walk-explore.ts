// 沿走过的路记探索（6C-3）：一条路上每个落脚点看得见什么、记进探索记忆。纯计算，后台线程（sight-worker.ts）和主线程（后台起不来时）跑的是同一份。
//   探索只会“变成探过”，先后不影响结果：后台拿一份记忆的副本去算，算完把多出来的并回去，和当场算逐格一样。
import { growthOf, remember, type Growth, type Memory } from './explored'
import { exploredShapes } from './vendor/atlas-lighting/app/vision/exploredShapes'
import { computeView, ViewCache, type Reach, type View, type Viewer } from './sight-visibility'
import { facingOf } from './facing'
import type { SceneLightingFacts } from './scene-view'
import type { SenseDefinition } from './vendor/atlas-lighting/app/types/senseTypes'

type Pt = { x: number; y: number }
/** 一个走路的：是谁、身上的灯在灯单里叫什么、经过哪些点。 */
export interface Walker { viewer: Viewer; lamp: string; points: Pt[]; /** 边走边转身（关了“移动时自动转向”、锁定的不转）：视野角和手里的锥光每一段都朝着走的方向。 */ turns?: boolean }
export interface WalkJob { facts: SceneLightingFacts; definitions: readonly SenseDefinition[]; reach: Reach; memory: Memory; walkers: Walker[] }

/** 假如这一个站在那儿看到什么：他身上的灯一起挪过去；别人不算。 */
export function viewAt(job: Pick<WalkJob, 'facts' | 'definitions' | 'reach'>, w: Pick<Walker, 'viewer' | 'lamp'>, at: Pt, cache: ViewCache, heading: number | null = null): View {
  const f = job.facts, facts = f.lights.some((l) => l.id === w.lamp) ? { ...f, lights: f.lights.map((l) => (l.id === w.lamp ? { ...l, x: at.x, y: at.y, ...(heading === null ? {} : { doc: { ...l.doc, rotation: heading } }) } : l)) } : f
  return computeView({ facts, viewers: [{ ...w.viewer, x: at.x, y: at.y, ...(heading === null || w.viewer.angle === undefined ? {} : { rotation: heading }) }], definitions: job.definitions, reach: job.reach }, cache)
}
/** 记一眼看见的。 */
export function note(m: Memory, view: View): boolean {
  const shapes = exploredShapes(view.sight, { ...view.ambient, exploredMemory: true }, view.lights)
  return !!shapes && remember(m, shapes)
}
/** 站在第 i 点时脸朝哪：朝着正要走的那一段；最后一点朝着刚走完的那一段。没动过 = null（照原来的朝向）。 */
function headingAt(points: readonly Pt[], i: number): number | null {
  const far = (a: Pt, b: Pt): boolean => Math.hypot(b.x - a.x, b.y - a.y) > 0.5
  for (let k = i; k + 1 < points.length; k++) if (far(points[k]!, points[k + 1]!)) return Math.round(facingOf(points[k]!, points[k + 1]!))
  for (let k = Math.min(i, points.length - 1); k > 0; k--) if (far(points[k - 1]!, points[k]!)) return Math.round(facingOf(points[k - 1]!, points[k]!))
  return null
}
/** 走完整条路，一步一停（主线程上算时好让出去）；改的是 job.memory。交回有没有多记到。 */
export function* walk(job: WalkJob, cache: ViewCache): Generator<void, boolean> {
  let grew = false
  for (const w of job.walkers) for (const [i, at] of w.points.entries()) { if (note(job.memory, viewAt(job, w, at, cache, w.turns ? headingAt(w.points, i) : null))) grew = true; yield }
  return grew
}
/** 后台线程用：一口气走完，交回多出来的那一块（没有 = null）。 */
export function walkAll(job: WalkJob, cache: ViewCache): Growth | null {
  const before = job.memory.bytes.slice(), steps = walk(job, cache)
  let step = steps.next()
  while (!step.done) step = steps.next()
  return step.value ? growthOf(job.memory, before) : null
}
