// VTT 场景（独立的场景 JSON、UVTT）的重复导入（单元 3A §2）：哪张图和战役里的同源、每张做什么。纯函数，预览和确认共用。
//   同源只认两种：场景文件看原场景编号（两边都写了包编号而且不同 = 不是同一张）；UVTT 看原件哈希，一组里有一份对得上就算。名字相同不算。
//   只看战役里现在还有的图；同源好几张时认最近导入的那张。资料库的书另有自己的做法（单元 2），不归这里。
import type { SourceDoc } from '../sources/records'
import type { ImportAnalysis } from './import'
import type { ImportPlan, PlanMap, Ref } from './plan'

export type VttChoice = 'skip' | 'copy' | 'overwrite'

export interface VttEntry {
  /** 计划里这张新图的临时编号。 */
  map: string
  /** 战役里同源的那张；没有 = 新建。 */
  existing: string | null
  action: 'create' | VttChoice
  /** 原场景编号（场景文件才有）：别的图指向它时按这个接。 */
  scene?: { source: string; id: string }
}

type Origin = { kind: 'fvtt'; scene: string; pack?: string } | { kind: 'uvtt'; hashes: ReadonlySet<string> }

const packOf = (d: SourceDoc): string | undefined => {
  const p = (d as { package?: { id?: unknown } }).package
  return typeof p?.id === 'string' && p.id ? p.id : undefined
}
const entryHash = (d: SourceDoc): string | undefined => d.files.find((f) => f.path === d.entry)?.hash
const fromLibrary = (d: SourceDoc): boolean => d.location?.kind === 'library'

function originOf(a: ImportAnalysis, plan: ImportPlan, m: PlanMap): Origin | null {
  const docs = new Map(a.docs.map((d) => [d.id, d]))
  if (m.fvtt) {
    const d = docs.get(m.fvtt.source)
    if (!d || fromLibrary(d)) return null
    const pack = packOf(d)
    return { kind: 'fvtt', scene: m.fvtt.scene, ...(pack ? { pack } : {}) }
  }
  const hashes = new Set(plan.levels.flatMap((l) => {
    const d = l.uvtt && 'key' in l.map && l.map.key === m.key ? docs.get(l.uvtt) : undefined
    const hash = d ? entryHash(d) : undefined
    return hash ? [hash] : []
  }))
  return hashes.size ? { kind: 'uvtt', hashes } : null
}

/** 战役里和它同源的图，最近导入的在前。 */
function sameOrigin(o: Origin, sources: readonly SourceDoc[], scenes: ReadonlySet<string>): string[] {
  const out: string[] = []
  for (const d of [...sources].reverse()) {
    if (fromLibrary(d)) continue
    if (o.kind === 'fvtt') {
      if (d.reader !== 'fvtt' || (o.pack && packOf(d) && packOf(d) !== o.pack)) continue
    } else if (d.reader !== 'uvtt' || !o.hashes.has(entryHash(d) ?? '')) continue
    for (const u of d.uses) if (u.scene && scenes.has(u.scene) && !out.includes(u.scene) && (o.kind === 'uvtt' || u.part === o.scene)) out.push(u.scene)
  }
  return out
}

/** 每张待建的 VTT 图做什么。有同源图默认跳过，plan.vtt 里是用户改过的选择。 */
export function planVtt(a: ImportAnalysis, plan: ImportPlan, sources: readonly SourceDoc[], scenes: ReadonlySet<string>): VttEntry[] {
  return plan.maps.flatMap((m): VttEntry[] => {
    const o = originOf(a, plan, m)
    if (!o) return []
    const existing = sameOrigin(o, sources, scenes)[0] ?? null
    return [{ map: m.key, existing, action: existing ? plan.vtt?.[m.key] ?? 'skip' : 'create', ...(m.fvtt ? { scene: { source: m.fvtt.source, id: m.fvtt.scene } } : {}) }]
  })
}

/** 把跳过的图从计划里拿掉：它的层级、挂在它上面的东西一起不写；下级改接到战役里那张；空了的地图集和文件夹不建。 */
export function withoutSkipped(plan: ImportPlan, entries: readonly VttEntry[]): ImportPlan {
  const gone = new Map(entries.flatMap((e) => (e.action === 'skip' && e.existing ? [[e.map, e.existing] as const] : [])))
  if (!gone.size) return plan
  const skipped = (r: Ref): boolean => 'key' in r && gone.has(r.key)
  const maps = plan.maps.filter((m) => !gone.has(m.key)).map((m) => (m.parent && skipped(m.parent) ? { ...m, parent: { id: gone.get((m.parent as { key: string }).key)! } } : m))
  const levels = plan.levels.filter((l) => !skipped(l.map))
  // 一份来源的图全跳过了：它带的日志、玩家版也不写
  const live = new Set([...maps.flatMap((m) => (m.fvtt ? [m.fvtt.source] : [])), ...levels.flatMap((l) => (l.uvtt ? [l.uvtt] : []))])
  const dead = new Set([...plan.maps.flatMap((m) => (gone.has(m.key) && m.fvtt ? [m.fvtt.source] : [])), ...plan.levels.flatMap((l) => (skipped(l.map) && l.uvtt ? [l.uvtt] : []))].filter((id) => !live.has(id)))
  const puts = plan.puts.filter((p) => !dead.has(p.source) && !('map' in p && p.map && skipped(p.map)))
  const folders = new Map((plan.folders ?? []).map((f) => [f.key, f])), used = new Set<string>()
  for (const m of maps) for (let r = m.folder; r && 'key' in r && !used.has(r.key); r = folders.get(r.key)?.parent ?? undefined) used.add(r.key)
  return {
    ...plan, maps, levels, puts,
    atlases: plan.atlases.filter((x) => maps.some((m) => 'key' in m.atlas && m.atlas.key === x.key)),
    ...(plan.folders ? { folders: plan.folders.filter((f) => used.has(f.key)) } : {}),
    ...(plan.attach ? { attach: plan.attach.filter((x) => !dead.has(x.to)) } : {}),
  }
}

/** 整批什么都不用写。 */
export const nothingToWrite = (plan: ImportPlan): boolean => !plan.maps.length && !plan.levels.length && !plan.puts.length
