// 导入计划 → 每条来源最终写进存档的样子（P8-5B0）：用途（挂在哪张图 / 哪一层、当底图还是数据）+ 随附资源并进依赖。纯函数，placePlan 落地时调用。
//   同一层的几份瓦片 / 视频底图 = 几条「挂在这一层的底图用途」（SourceUse as = base），不新增字段；
//   组合时重叠顺序（0 = 最上面）记在各自用途的子层设置 order 上（LayerSetting.order，用途级设置）。改文件名、换位置都不影响这些关系（按来源编号、图和层级编号存）。
import { useKeyOf, type SourceDoc } from '../sources/records'
import type { SourceUse } from '../sources/types'
import type { ImportAnalysis } from './import'
import type { ImportPlan, Ref } from './plan'

export interface UseIds {
  /** 计划里的地图引用 → 落地后的真编号。 */
  map: (r: Ref) => string
  /** 计划里的层级引用 → 落地后的真编号。 */
  level: (r: Ref) => string
  /** 计划里待建的 FVTT 图（临时编号）→ 真编号。 */
  fvttMap: (key: string) => string
  /** 瓦片 / 视频底图的子层编号（用途的子层设置按它记）。 */
  baseItem: (source: string) => string
}

export function sourceUses(a: ImportAnalysis, plan: ImportPlan, ids: UseIds): Map<string, SourceUse[]> {
  const uses = new Map<string, SourceUse[]>()
  const use = (id: string, u: SourceUse): void => { const list = uses.get(id) ?? []; if (!list.some((x) => useKeyOf(x) === useKeyOf(u) && x.part === u.part)) list.push(u); uses.set(id, list) }
  for (const m of plan.maps) if (m.fvtt) use(m.fvtt.source, { as: 'data', scene: ids.fvttMap(m.key), part: m.fvtt.scene })
  for (const l of plan.levels) {
    const scene = ids.map(l.map)
    const level = ids.level({ key: l.key })
    if (l.base) use(l.base, { as: 'base', scene, level })
    const several = (l.bases?.length ?? 0) + (l.base ? 1 : 0) > 1
    for (const [i, b] of (l.bases ?? []).entries()) use(b, { as: 'base', scene, level, ...(several ? { view: { [ids.baseItem(b)]: { order: i } } } : {}) })
    if (l.uvtt) { use(l.uvtt, { as: 'base', scene, level }); use(l.uvtt, { as: 'data', scene }) }
  }
  for (const put of plan.puts) {
    if (put.as === 'notes') use(put.source, { as: 'notes' }) // 日志进笔记库：原件跟着这条来源留在本战役
    if (put.as === 'base') use(put.source, { as: 'base', scene: put.map.id, level: put.level.id })
    if (put.as === 'data') use(put.source, { as: 'data', scene: ids.map(put.map), ...(put.level ? { level: ids.level(put.level) } : {}), ...(put.part ? { part: put.part } : {}), ...(put.place ? { place: put.place } : {}) })
  }
  for (const c of a.docs.filter((x) => x.parent)) for (const u of uses.get(c.parent!) ?? []) if (u.as === 'data') use(c.id, u)
  return uses
}

/**
 * 随附资源并进它要交给的那份来源：文件进它的原件表、路径进它的依赖（字节按哈希仍只存一份）。
 * 资源自己没有别的去处就不单独成来源（不在 uses 里，不写存档）；有别的独立用途时两处都在。
 */
export function withResources(a: ImportAnalysis, plan: ImportPlan, x: SourceDoc): SourceDoc {
  const mine = (plan.attach ?? []).filter((at) => at.to === x.id).flatMap((at) => at.resources.map((r) => a.docs.find((d) => d.id === r)!))
  if (!mine.length) return x
  const files = [...x.files]
  const deps = [...x.deps]
  for (const r of mine) for (const f of r.files) if (!files.some((y) => y.path === f.path)) { files.push(f); if (f.path !== x.entry && !deps.includes(f.path)) deps.push(f.path) }
  return { ...x, files, deps }
}
