// VTT 场景（独立的场景 JSON、UVTT）的重复导入（单元 3A §2、归属返工指导 §3、§5）：整批一起算。
//   每一行认到哪张图、这次怎么办、为什么不能覆盖；几行都要覆盖同一张 = 冲突；选了覆盖的合起来会断开什么、能删哪几篇笔记；这份预览的印记。
//   预览和确认只用这一份结果。纯函数：事实（原件清单、新文件里有什么）先收集好再传进来。资料库的书另有自己的做法（单元 2），不归这里。
import type { TargetRef } from '../refs'
import { lossFacts, lossOf, type Loss } from '../cut'
import { readSources, type SourceDoc } from '../sources/records'
import { candidatesOf, entryHash, packOf, planOverwrite, type Incoming, type Origin, type Originals, type OverwritePlan } from './ownership'
import type { ImportAnalysis } from './import'
import type { ImportPlan, PlanMap, Ref } from './plan'

type Row = Record<string, unknown>
const rows = (v: unknown): Row[] => (Array.isArray(v) ? v.filter((x): x is Row => !!x && typeof x === 'object' && !Array.isArray(x)) : [])
export type VttChoice = 'skip' | 'copy' | 'overwrite'

/** 异步收集好的事实。键 = 计划里新图的临时编号。 */
export interface VttFacts {
  originals: Originals
  /** 新文件里有什么（只有已经导过的那几行要）。 */
  incoming: ReadonlyMap<string, Incoming>
  /** 新图的图钉原来挂着战役里的哪几篇（它们还用着的笔记不算独占）。 */
  pins: ReadonlyMap<string, ReadonlyArray<{ note: string; page: string | null }>>
}
export interface VttEntry {
  /** 计划里这张新图的临时编号。 */
  map: string
  /** 已经导过（或分不清导没导过）：要用户选怎么办。 */
  repeat: boolean
  /** 战役里确定同源的那张；分不清 = null。 */
  existing: string | null
  /** 有关的几张。 */
  near: string[]
  action: 'create' | VttChoice
  /** 不能覆盖的原因。 */
  why?: string
  /** 和别的行要覆盖同一张。 */
  clash?: string
  /** 只有一部分文件相同，要用户核对。 */
  partial?: true
  plan?: OverwritePlan
  /** 原场景编号（场景文件才有）：别的图指向它时按这个接。 */
  scene?: { source: string; id: string }
}
export interface VttBatch {
  rows: VttEntry[]
  /** 选了覆盖的都能覆盖。 */
  ok: boolean
  /** 真没了的物件，和它们上面会断开的（整批合起来只算一次）。 */
  gone: TargetRef[]
  loss: Loss
  /** 用户看过的就是这一份：确认时重算，不一样就不写。 */
  seen: string
}

/** 这张待建的图来自哪份原件。incoming 还没读好时，UVTT 先当一份文件一层。 */
function originOf(a: ImportAnalysis, plan: ImportPlan, m: PlanMap, incoming?: Incoming): Origin | null {
  const docs = new Map(a.docs.map((d) => [d.id, d])), book = (d: SourceDoc | undefined): boolean => !d || d.location?.kind === 'library'
  if (m.fvtt) {
    const d = docs.get(m.fvtt.source)
    if (book(d)) return null
    const pack = packOf(d!)
    return { kind: 'fvtt', scene: m.fvtt.scene, ...(pack ? { pack } : {}) }
  }
  const files = plan.levels.flatMap((l) => { const d = l.uvtt && 'key' in l.map && l.map.key === m.key ? docs.get(l.uvtt) : undefined; return book(d) ? [] : [entryHash(d!) ?? d!.id] })
  return files.length ? { kind: 'uvtt', groups: incoming ? incoming.levels.flatMap((l) => (l.files ? [l.files] : [])) : files.map((h) => [h]) } : null
}

/** 整批每一行怎么办。map = 战役现在的地图块；among = 可以当原图的图（同批地图包新放进来的不算）；facts = null：还在读，只认得出哪几行导过。 */
export function planVtt(a: ImportAnalysis, plan: ImportPlan, map: Row, among: ReadonlySet<string>, facts: VttFacts | null): VttBatch {
  const sources = readSources(map).sources, names = new Map(rows(map.scenes).map((s) => [String(s._id), String(s.name ?? '')])), nameOf = (id: string): string => names.get(id) ?? ''
  const out = plan.maps.flatMap((m): VttEntry[] => {
    const o = originOf(a, plan, m, facts?.incoming.get(m.key))
    if (!o) return []
    const { repeat, target, near, why, partial } = candidatesOf(o, sources, among, nameOf), choice = plan.vtt?.[m.key]
    return [{ map: m.key, repeat, existing: target, near, action: repeat ? choice ?? 'skip' : 'create', ...(why ? { why } : {}), ...(partial ? { partial } : {}), ...(m.fvtt ? { scene: { source: m.fvtt.source, id: m.fvtt.scene } } : {}) }]
  })
  if (facts) for (const r of out) {
    const incoming = facts.incoming.get(r.map)
    if (!r.existing || r.why || !incoming) continue
    r.plan = planOverwrite(map, r.existing, facts.originals, incoming)
    if (r.plan.blocked) r.why = r.plan.blocked
  }
  // 冲突只看最后选了覆盖的行，没选的不碍事
  const on = out.filter((r) => r.action === 'overwrite'), byTarget = new Map<string, VttEntry[]>()
  for (const r of on) if (r.existing) byTarget.set(r.existing, [...(byTarget.get(r.existing) ?? []), r])
  for (const [target, l] of byTarget) if (l.length > 1) for (const r of l) r.clash = `这几份文件都要覆盖「${nameOf(target)}」，请只留一份覆盖`
  const ok = !!facts && on.every((r) => r.plan && !r.why && !r.clash), plans = ok ? on.map((r) => r.plan!) : []
  // 整批做完以后的样子：真没了的一起去掉，只算一次
  const dead = new Map(plans.map((p) => [p.target, new Set(p.gone.map((g) => `${g.collection}|${g.id}`))]))
  const pins = out.flatMap((r) => (r.action === 'skip' ? [] : facts?.pins.get(r.map) ?? [])), probe: Row[] = pins.length ? [{ _id: '#incoming', notes: pins.map((p, i) => ({ _id: String(i), entryId: p.note, pageId: p.page })) }] : []
  const was: Row = { ...map, scenes: [...rows(map.scenes), ...probe] }
  const then: Row = { ...was, scenes: rows(was.scenes).map((s) => { const off = dead.get(String(s._id)); return off?.size ? Object.fromEntries(Object.entries(s).map(([k, v]) => [k, Array.isArray(v) ? v.filter((x) => !off.has(`${k}|${String((x as Row | null)?._id)}`)) : v])) : s }) }
  const gone = plans.flatMap((p) => p.gone.map((g): TargetRef => ({ kind: 'embedded', scene: g.scene, field: g.collection, id: g.id })))
  return {
    rows: out, ok, gone, loss: gone.length ? lossOf(was, then) : { rels: 0, notes: [], sources: [], extras: 0, tableNotes: [] },
    seen: JSON.stringify([out.filter((r) => r.repeat).map((r) => [r.map, r.action, r.existing, r.why ?? '', r.clash ?? '']), plans.map((p) => p.seen), gone.length ? lossFacts(was, then) : null]),
  }
}

/** 把跳过的图从计划里拿掉：它的层级、挂在它上面的东西一起不写；下级改接到战役里那张，分不清是哪张的不接；空了的地图集和文件夹不建。 */
export function withoutSkipped(plan: ImportPlan, entries: readonly VttEntry[]): ImportPlan {
  const gone = new Map(entries.flatMap((e) => (e.action === 'skip' ? [[e.map, e.existing] as const] : [])))
  if (!gone.size) return plan
  const skipped = (r: Ref): boolean => 'key' in r && gone.has(r.key)
  const maps = plan.maps.filter((m) => !gone.has(m.key)).map((m) => { const to = m.parent && skipped(m.parent) ? gone.get((m.parent as { key: string }).key) : undefined; return to === undefined ? m : { ...m, parent: to ? { id: to } : null } })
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
