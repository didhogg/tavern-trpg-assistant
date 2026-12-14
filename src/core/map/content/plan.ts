import { placementOf, type ImportAnalysis } from './import'
export type PlaceTarget =
  | { mode: 'new'; atlas: string | null; parent: string | null; name: string }
  | { mode: 'into'; scene: string; level: string | null; images: 'replace' | 'level' | 'none' }

// 每组复用现有落地动作。拆分组即独立建图，依赖不参与分配。
export type ImportPlan = { sources: string[]; target: PlaceTarget }[]
export function defaultPlan(a: ImportAnalysis, target: PlaceTarget): ImportPlan {
  return [{ sources: a.docs.filter(d => !d.parent).map(d => d.id), target }]
}
export function validatePlan(a: ImportAnalysis, plan: ImportPlan) {
  const remaining = new Set(a.docs.filter(d => !d.parent).map(d => d.id))
  const replacements = new Set<string>()
  const jobs = plan.map(({ sources, target }) => {
    if (!sources.length || sources.some(id => !remaining.delete(id))) throw new Error('来源重复、为空或不能单独放置')
    const ids = new Set(sources)
    for (const d of a.docs) if (d.parent && ids.has(d.parent)) ids.add(d.id)
    const part = { ...a, docs: a.docs.filter(d => ids.has(d.id)) }
    const p = placementOf(part)
    if (target.mode === 'into') {
      if (p.scenes.length) throw new Error('场景需要新建地图')
      if (p.levels.length && target.images === 'replace') {
        const key = JSON.stringify([target.scene, target.level])
        if (replacements.has(key)) throw new Error('同一层不能重复替换')
        replacements.add(key)
      }
    }
    return { part, target }
  })
  if (remaining.size || !jobs.length) throw new Error('有来源尚未安排')
  return jobs
}
