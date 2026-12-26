// 导入计划 → 每条来源最终写进存档的样子（P8-5B0）：用途（挂在哪张图 / 哪一层、当底图还是数据）+ 随附资源并进依赖。纯函数，placePlan 落地时调用。
//   同一层的几份瓦片 / 视频底图 = 几条「挂在这一层的底图用途」（SourceUse as = base），不新增字段；
//   组合时重叠顺序（0 = 最上面）记在各自用途的子层设置 order 上（LayerSetting.order，用途级设置）。改文件名、换位置都不影响这些关系（按来源编号、图和层级编号存）。
import { useKeyOf, type SourceDoc } from '../sources/records'
import type { LayerSetting, SourceUse } from '../sources/types'
import { baseSource } from './bases'
import { isVttReader } from './ownership'
import { docId } from '../ids'
import type { ImportAnalysis } from './import'
import type { ImportPlan, Ref } from './plan'

export interface UseIds {
  /** 计划里的地图引用 → 落地后的真编号。 */
  map: (r: Ref) => string
  /** 计划里的层级引用 → 落地后的真编号。 */
  level: (r: Ref) => string
  /** 计划里待建的 FVTT 图（临时编号）→ 真编号。 */
  fvttMap: (key: string) => string
  /** 这张底图（计划里的写法）的子层编号；和它同一份来源里的全部底图子层。 */
  baseItem: (key: string) => string
  basesOf?: (source: string) => readonly string[]
}

export function sourceUses(a: ImportAnalysis, plan: ImportPlan, ids: UseIds): Map<string, SourceUse[]> {
  const uses = new Map<string, SourceUse[]>()
  // 同一处用途来第二次（同一份文件的第二张底图）：设置合到一起，不丢
  const use = (id: string, u: SourceUse): void => {
    const list = uses.get(id) ?? [], at = list.findIndex((x) => useKeyOf(x) === useKeyOf(u) && x.part === u.part)
    if (at < 0) list.push(u)
    else if (u.view) { const view = { ...(list[at]!.view ?? {}) }; for (const [k, v] of Object.entries(u.view)) view[k] = { ...(view[k] ?? {}), ...v }; list[at] = { ...list[at]!, view } }
    uses.set(id, list)
  }
  /** 一份来源里好几张底图、只用其中几张：没用到的记「去掉」，免得一起画出来。 */
  const unused = (keys: readonly string[], source: string): Record<string, LayerSetting> => { const chosen = new Set(keys.filter((k) => baseSource(k) === source).map(ids.baseItem)); return Object.fromEntries((ids.basesOf?.(source) ?? []).filter((i) => !chosen.has(i)).map((i) => [i, { removed: true, purged: true }])) }
  /** VTT 原件：为这次新建的图放的 = 整图（root）；放到已有的图上 = 挂上去的（attachment）。别的格式不写。 */
  const instances = new Map(plan.maps.map((m) => [m.key, docId()]))
  const origin = (source: string, map: Ref | null): { origin?: 'root' | 'attachment'; instance?: string } => {
    if (!isVttReader(a.docs.find((d) => d.id === source)?.reader)) return {}
    const instance = map && 'key' in map ? instances.get(map.key) : undefined
    return instance ? { origin: 'root', instance } : { origin: 'attachment' }
  }
  for (const m of plan.maps) if (m.fvtt) use(m.fvtt.source, { as: 'data', scene: ids.fvttMap(m.key), part: m.fvtt.scene, ...origin(m.fvtt.source, { key: m.key }) })
  for (const l of plan.levels) {
    const scene = ids.map(l.map)
    const level = ids.level({ key: l.key })
    if (l.base) use(l.base, { as: 'base', scene, level })
    const several = (l.bases?.length ?? 0) + (l.base ? 1 : 0) > 1
    for (const [i, b] of (l.bases ?? []).entries()) {
      const of = l.backups?.find((x) => x.base === b)?.of
      const view = { ...unused(l.bases!, baseSource(b)), ...(several ? { [ids.baseItem(b)]: { order: i, ...(of ? { backupOf: { source: baseSource(of), item: ids.baseItem(of) } } : {}) } } : {}) }
      use(baseSource(b), { as: 'base', scene, level, ...(Object.keys(view).length ? { view } : {}) })
    }
    if (l.uvtt) { use(l.uvtt, { as: 'base', scene, level, ...origin(l.uvtt, l.map) }); use(l.uvtt, { as: 'data', scene, ...origin(l.uvtt, l.map) }) }
  }
  for (const put of plan.puts) {
    if (put.as === 'notes') use(put.source, { as: 'notes' }) // 日志进笔记库：原件跟着这条来源留在本战役
    if (put.as === 'table') use(put.source, { as: 'table', ...(put.map ? { scene: ids.map(put.map) } : {}) })
    if (put.as === 'base') { const key = put.item === undefined ? put.source : `${put.source}#${put.item}`, mates = plan.puts.flatMap((x) => (x.as === 'base' && x.source === put.source && x.map.id === put.map.id && x.level.id === put.level.id ? [x.item === undefined ? x.source : `${x.source}#${x.item}`] : [])); const view = { ...unused(mates, put.source), ...(put.order !== undefined ? { [ids.baseItem(key)]: { order: put.order } } : {}) }; use(put.source, { as: 'base', ...origin(put.source, null), scene: put.map.id, level: put.level.id, ...(Object.keys(view).length ? { view } : {}) }) }
    if (put.as === 'data') use(put.source, { as: 'data', scene: ids.map(put.map), ...origin(put.source, put.map), ...(put.level ? { level: ids.level(put.level) } : {}), ...(put.part ? { part: put.part } : {}), ...(put.place ? { place: put.place } : {}), ...(put.hide?.length ? { view: Object.fromEntries(put.hide.map((k) => [k, { removed: true, purged: true }])) } : {}) })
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
