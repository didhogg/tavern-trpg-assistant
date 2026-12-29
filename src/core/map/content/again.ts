// 重复导入（指令《重复导入重做》§3）：战役里现在还有没有同一张、覆盖时缺的补到哪、整张换掉。纯函数，五个入口共用。
//   只看地图块里现在还在的图；「导过又删掉」的记录一概不读。
import { keepPartyTokens } from '../token-carry'
import { atlasOfScene } from '../atlas'
import { settleGone } from '../cut'
import { MAP_FLAG, readMap } from '../data'
import { uniqueName } from '../library/place'
import { sourceKeyOf } from '../library/save'
import { parseEditKey } from '../sources/records'
import { buildsScene, SCENE_COLLECTIONS } from './ownership'
import type { ImportAnalysis } from './import'
import { sourceUses } from './plan-uses'
import type { ImportPlan, PlanMap, Ref } from './plan'

type Row = Record<string, unknown>
const isRow = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const rows = (v: unknown): Row[] => (Array.isArray(v) ? v.filter(isRow) : [])
const mine = (s: Row): Row => { const f = isRow(s.flags) ? s.flags[MAP_FLAG] : undefined; return isRow(f) ? f : {} }

export type Again = 'copy' | 'overwrite'

/** 一张图凭什么认是同一份。library 书里的图；pack 模组包里的场景；loose 散场景编号；files 建图的原件。 */
export interface Mark { library: string[]; pack: string | null; loose: string[]; files: string[] }

/** scene = 场景记录（要它的编号和标记）；sources = 来源记录，只看挂在这张图上的用途。 */
export function markOf(scene: Row, sources: readonly Row[]): Mark {
  const flags = mine(scene), book = flags.libraryMap as { players?: Array<{ map?: unknown }> } | undefined, main = sourceKeyOf(scene)
  const library = main ? [main, ...(book?.players ?? []).flatMap((p) => (typeof p.map === 'string' ? [[...main.split('|').slice(0, 3), p.map].join('|')] : []))] : []
  const pack = flags.pack as { id?: unknown; record?: unknown } | undefined
  const loose: string[] = [], files: string[] = []
  for (const s of sources) {
    // 建图的那份原件
    const uses = rows(s.uses).filter((u) => u.scene === scene._id && (u.as === 'data' || u.as === 'base') && buildsScene(u))
    if (!uses.length) continue
    if (s.reader === 'fvtt') { if (!pack && !s.package) loose.push(...uses.flatMap((u) => (typeof u.part === 'string' ? [u.part] : []))); continue }
    const hash = rows(s.files).find((f) => f.path === s.entry)?.hash
    if (typeof hash === 'string') files.push(...uses.map((u) => `${hash}|${s.reader === 'uvtt' ? '' : String(u.part ?? '')}`))
  }
  // 包记录号的末段就是场景编号
  return { library, pack: typeof pack?.id === 'string' && typeof pack.record === 'string' ? `${pack.id}|${pack.record.split('.').pop()!}` : null, loose, files }
}

/** 一张要进来的图。atlas = 它要放进去的地图集：已有的给编号；新建的给名字（看战役里同名的那个）。 */
export interface Coming { key: string; name: string; mark: Mark; atlas: { id: string } | { name: string } }
export interface Hit { key: string; target: string; name: string; atlas: string; how: 'same' | 'name' }

/** 认重复：依次认，先认到先算；一张旧图只配一次；好几张同源的认最后导入的那张。 */
export function matchAgain(block: unknown, coming: readonly Coming[]): Hit[] {
  const b = isRow(block) ? block : {}, view = readMap(b).view, sources = rows(b.sources)
  const atlasOf = (s: Row): string => atlasOfScene(view, s as never) ?? ''
  const have = rows(b.scenes).map((s) => ({ s, mark: markOf(s, sources), atlas: atlasOf(s) })).reverse()
  const taken = new Set<unknown>(), hits = new Map<string, Hit>()
  const atlasNames = new Map(view.folders.map((f) => [f.name, f._id]))
  const shares = (a: readonly string[], c: readonly string[]): boolean => a.some((x) => c.includes(x))
  const tiers: Array<[Hit['how'], (c: Coming, h: (typeof have)[number]) => boolean]> = [
    ['same', (c, h) => shares(c.mark.library, h.mark.library)],
    ['same', (c, h) => !!c.mark.pack && c.mark.pack === h.mark.pack],
    ['same', (c, h) => shares(c.mark.loose, h.mark.loose)],
    ['same', (c, h) => shares(c.mark.files, h.mark.files)],
    ['name', (c, h) => String(h.s.name ?? '').trim() === c.name.trim() && h.atlas === ('id' in c.atlas ? c.atlas.id : atlasNames.get(c.atlas.name))],
  ]
  for (const [how, same] of tiers) for (const c of coming) {
    if (hits.has(c.key)) continue
    const h = have.find((x) => !taken.has(x.s._id) && same(c, x))
    if (!h) continue
    taken.add(h.s._id)
    hits.set(c.key, { key: c.key, target: String(h.s._id), name: String(h.s.name ?? ''), atlas: h.atlas, how })
  }
  return coming.flatMap((c) => hits.get(c.key) ?? [])
}

/** 覆盖时缺的图补进哪个地图集：认到的图最多的那个，一样多取最后导入的；「未归类」不算。null = 认到的全在未归类里。 */
export function homeAtlas(block: unknown, hits: readonly Hit[]): string | null {
  const order = rows((block as Row | undefined)?.scenes).map((s) => String(s._id))
  const count = new Map<string, { n: number; last: number }>()
  for (const h of hits) if (h.atlas) {
    const at = count.get(h.atlas) ?? { n: 0, last: -1 }
    count.set(h.atlas, { n: at.n + 1, last: Math.max(at.last, order.indexOf(h.target)) })
  }
  return [...count].sort(([, a], [, c]) => c.n - a.n || c.last - a.last)[0]?.[0] ?? null
}

/** 导入计划里每张新图凭什么认（用途照落地时的写法算，不另立一套）。 */
export function comingOfPlan(a: ImportAnalysis, plan: ImportPlan): Coming[] {
  const at = (r: Ref): string => ('key' in r ? `new:${r.key}` : r.id)
  const uses = sourceUses(a, plan, { map: at, level: at, fvttMap: (k) => `new:${k}`, baseItem: (k) => k })
  const sources = a.docs.flatMap((d) => (uses.has(d.id) ? [{ ...d, uses: uses.get(d.id) } as unknown as Row] : []))
  return plan.maps.map((m) => {
    const library = m.fvtt ? a.vtt[m.fvtt.source]?.scenes.find((s) => s.id === m.fvtt!.scene)?.library : undefined, pack = m.fvtt ? a.packs?.get(m.fvtt.source) : undefined
    const flags = { [MAP_FLAG]: { ...(library ? { libraryMap: library } : {}), ...(pack?.part.uid ? { pack: { id: pack.bundle.id, record: pack.part.uid } } : {}) } }
    return { key: m.key, name: m.name, mark: markOf({ _id: `new:${m.key}`, flags }, sources), atlas: 'key' in m.atlas ? { name: plan.atlases.find((x) => x.key === (m.atlas as { key: string }).key)?.name ?? '' } : { id: m.atlas.id } }
  })
}

/** 战役里顶层地图集的名字。 */
export const atlasNames = (block: unknown): Set<string> => new Set(readMap(block).view.folders.filter((f) => f.type === 'Scene' && !f.folder).map((f) => f.name))
/** 这张图旁边放一张新的：同地图集、同文件夹、同上级，名字加编号。 */
export function beside(block: unknown, target: string, name: string): { atlas: string; folder: string | null; parent: string | null; name: string } {
  const view = readMap(block).view, old = view.scenes.find((s) => s._id === target)!, atlas = atlasOfScene(view, old) ?? ''
  const parent = (mine(old as unknown as Row).parent as string | undefined) ?? null
  const taken = view.scenes.filter((s) => (atlasOfScene(view, s) ?? '') === atlas && ((mine(s as unknown as Row).parent as string | undefined) ?? null) === parent).map((s) => s.name.trim())
  return { atlas, folder: old.folder && old.folder !== atlas ? String(old.folder) : null, parent, name: uniqueName(name.trim(), new Set(taken)) }
}

/** 问用户那一页上写什么。into = 这次原本要放到哪（已有的地图集编号，或要新建的名字）。 */
export interface AgainView { total: number; same: Array<{ name: string; atlas: string }>; named: Array<{ name: string; atlas: string }>; missing: number; copy: { beside: true } | { to: string } | { fresh: string }; home: string | null; fresh: string }
export const atlasNameOf = (block: unknown, id: string): string => (id ? readMap(block).view.folders.find((f) => f._id === id)?.name ?? '' : '未归类')
/** made = 落地时真会新建的地图集名（另存、覆盖各一份）；没给的按要放的地方推。 */
export function againView(block: unknown, hits: readonly Hit[], total: number, into: { id?: string; name?: string; auto?: boolean; missing?: string }, made?: { copy: readonly string[]; overwrite: readonly string[] }): AgainView {
  const atlasName = (id: string): string => atlasNameOf(block, id), given = into.auto ? undefined : into.id
  const of = (how: Hit['how']): AgainView['same'] => hits.filter((h) => h.how === how).map((h) => ({ name: h.name, atlas: atlasName(h.atlas) }))
  const home = homeAtlas(block, hits), named = (x: string | undefined): string => uniqueName(x?.trim() || '新地图集', atlasNames(block))
  const copy = made ? made.copy.join('」「') : named(into.auto && hits[0] ? atlasName(hits[0].atlas) : into.name)
  const fresh = made ? made.overwrite.join('」「') : named(into.id ? into.missing : into.name)
  return { total, same: of('same'), named: of('name'), missing: total - hits.length, copy: given ? { to: atlasName(given) } : total === 1 ? { beside: true } : copy ? { fresh: copy } : { to: atlasName('') }, home: home && atlasName(home), fresh }
}

/** 有重复时，按用户选的做法改导入计划里「放到哪」。没有重复原样交回。 */
/** loose = 新图放原图旁、而原图在「未归类」：放好后要从临时的地图集里拿出来。 */
export function placeAgain(plan: ImportPlan, block: unknown, hits: readonly Hit[], again: Again): { plan: ImportPlan; loose?: boolean } {
  if (!hits.length) return { plan }
  // 地图集只是页面默认选的（不是用户指定的）：另存照样整套进新地图集、单张放原图旁
  if (again === 'copy' && plan.atlasAuto && !plan.atlases.length) {
    const to = { key: 'again' }, view = readMap(block).view
    const folders = new Map<string, NonNullable<ImportPlan['folders']>[number]>((plan.folders ?? []).map((f) => [f.key, { ...f, atlas: to }]))
    // 计划里直接用了旧集里现成的文件夹：新集里照名字重建一套
    const lift = (r: Ref | null | undefined): Ref | null => {
      if (!r) return null
      if ('key' in r) return r
      const f = view.folders.find((x) => x._id === r.id)
      if (!f?.folder) return null
      const key = `again:${r.id}`, up = lift({ id: f.folder })
      folders.set(key, { key, name: f.name, atlas: to, parent: up })
      return { key }
    }
    const maps = plan.maps.map(({ folder, ...m }): PlanMap => { const inside = lift(folder); return { ...m, atlas: to, parent: m.parent && 'key' in m.parent ? m.parent : null, ...(inside ? { folder: inside } : {}) } })
    plan = { ...plan, atlases: [{ key: 'again', name: atlasNameOf(block, hits[0]!.atlas) }], folders: [...folders.values()], maps }
  }
  const taken = atlasNames(block)
  const renamed = plan.atlases.map((x) => { const name = uniqueName(x.name.trim(), taken); taken.add(name); return { ...x, name } })
  if (again === 'copy') {
    const only = plan.maps.length === 1 && 'key' in plan.maps[0]!.atlas ? plan.maps[0]! : null
    if (only) {
      const near = beside(block, hits[0]!.target, only.name), { folder: _f, ...rest } = only
      if (!near.atlas) return { plan: { ...plan, atlases: renamed, folders: [], maps: [{ ...rest, name: near.name }] }, loose: true }
      const map: PlanMap = { ...rest, name: near.name, atlas: { id: near.atlas }, parent: near.parent ? { id: near.parent } : null, ...(near.folder ? { folder: { id: near.folder } } : {}) }
      return { plan: { ...plan, atlases: [], folders: [], maps: [map] } }
    }
    return { plan: { ...plan, atlases: renamed } }
  }
  const home = homeAtlas(block, hits), matched = new Set(hits.map((h) => h.key)), missing = plan.maps.filter((m) => !matched.has(m.key))
  // 认到的全在未归类里、又有缺的：缺的放进一个正式的新地图集（一张都不缺就照原计划放，换进旧编号后空集自然去掉）
  let atlases = renamed, to: Ref | null = home ? { id: home } : null
  if (home) atlases = []
  else {
    if (!atlases.length && missing.length) atlases = [{ key: 'again', name: uniqueName(missing[0]!.name, taken) }]
    to = atlases.length ? { key: atlases[0]!.key } : null
  }
  // 中间文件夹：只留缺的图用得着的；目标集里同名的现成文件夹直接用
  const view = readMap(block).view, all = new Map((plan.folders ?? []).map((f) => [f.key, f])), made = new Map<string, Ref>(), folders: NonNullable<ImportPlan['folders']> = []
  const folderRef = (r: Ref): Ref => {
    if (!('key' in r)) return r
    const f = all.get(r.key)!
    let got = made.get(f.key)
    if (got) return got
    const up = f.parent ? folderRef(f.parent) : null, under = up ?? to!
    const have = 'id' in under ? view.folders.find((x) => x.type === 'Scene' && x.folder === under.id && x.name.trim() === f.name.trim()) : undefined
    got = have ? { id: have._id } : { key: f.key }
    if (!have) folders.push({ ...f, atlas: to!, ...(up ? { parent: up } : {}) })
    made.set(f.key, got)
    return got
  }
  const maps = plan.maps.map((m): PlanMap => {
    const { folder, ...rest } = m
    return { ...rest, atlas: to ?? rest.atlas, ...(folder && !matched.has(m.key) && missing.length ? { folder: folderRef(folder) } : {}) }
  })
  return { plan: { ...plan, atlases, folders, maps } }
}

/** 笔记凭什么认：书节编号（来源上记着）、包记录号、导出前的编号；都没有 = 手写的，名字和正文一字不差才算。 */
function noteMarks(note: Row, section: ReadonlyMap<string, string>): string[] {
  const flags = isRow(note.flags) ? note.flags : {}, pack = mine(note).pack as { id?: unknown; record?: unknown } | undefined
  const stats = note._stats as { compendiumSource?: unknown } | undefined, core = flags.core as { sourceId?: unknown } | undefined
  const marks = [
    ...(section.has(String(note._id)) ? [`section ${section.get(String(note._id))}`] : []),
    ...(typeof pack?.record === 'string' ? [`pack ${String(pack.id)} ${pack.record}`] : []),
    ...[stats?.compendiumSource, core?.sourceId].flatMap((x) => (typeof x === 'string' && x ? [`origin ${x}`] : [])),
  ]
  // 正文里指向图、笔记的链接放进来时换过编号：比的时候把编号抹掉
  return marks.length ? marks : [`text ${JSON.stringify([note.name, rows(note.pages).map((p) => [p.name, p.type, (p.text as Row | undefined)?.content ?? '', mine(p).entries ?? null])]).replace(/[A-Za-z0-9]{16}/g, '#')}`]
}
/** 现在是哪一篇 → 书节编号。 */
const sectionsOf = (sources: readonly Row[]): Map<string, string> => new Map(sources.flatMap((s) => Object.entries((s.notes ?? {}) as Record<string, string>).flatMap(([k, v]) => { const at = parseEditKey(k); return at?.item === 'journal' ? [[v, at.id] as const] : [] })))

/** 进来的笔记里战役已经有的：进来的编号 → 现有那篇的编号。接上同一篇，不另建、不改它的正文。 */
export function sameNotes(block: unknown, coming: ReadonlyArray<{ notes: readonly Row[]; sources: readonly Row[] }>): Map<string, string> {
  const b = isRow(block) ? block : {}, here = sectionsOf(rows(b.sources)), have = new Map<string, string>()
  for (const n of rows(b.journal)) for (const m of noteMarks(n, here)) have.set(m, String(n._id))
  const out = new Map<string, string>()
  for (const c of coming) {
    const section = sectionsOf(c.sources)
    for (const n of c.notes) { const hit = noteMarks(n, section).map((m) => have.get(m)).find(Boolean); if (hit) out.set(String(n._id), hit) }
  }
  return out
}

/** 这些键下面记的是来源身份和原件，写的本来就是原编号，换号时不碰。 */
const KEEP = new Set(['package', 'pack', 'libraryMap', 'files', 'part'])
/**
 * 把临时编号换成原来那张的：整串、组合键、正文里的链接都算（编号是 16 位随机串，不会碰巧撞上别的字）。
 * 临时编号常常就是原件里的场景编号：写着「原件哪一段」的地方（part、「原编号/墙」这种键）保持原样，不然读不回原件。
 */
function renumber<T>(raw: T, pairs: ReadonlyArray<readonly [string, string]>): T {
  const at = pairs.map(([from, to]) => [from, new RegExp(`${from}(?!/(?:${SCENE_COLLECTIONS.join('|')}))`, 'g'), to] as const)
  const text = (s: string): string => at.reduce((out, [from, re, to]) => (out.includes(from) ? out.replace(re, to) : out), s)
  const walk = (v: unknown): unknown => {
    if (typeof v === 'string') return text(v)
    if (Array.isArray(v)) { let out: unknown[] | null = null; v.forEach((x, i) => { const n = walk(x); if (n !== x) (out ??= [...v])[i] = n }); return out ?? v }
    if (!isRow(v)) return v
    const entries = Object.entries(v).map(([k, x]) => [k, text(k), x, KEEP.has(k) ? x : walk(x)] as const)
    return entries.every(([k, nk, x, n]) => k === nk && x === n) ? v : Object.fromEntries(entries.map(([, nk, , n]) => [nk, n]))
  }
  return walk(raw) as T
}

/** 要覆盖的图（图本身和它的图层）从 since 到现在改过没有：改过就停下，后改的留住。别处的改动不算。 */
export function stillSame(since: unknown, now: unknown, targets: readonly string[]): void {
  const state = (block: unknown, id: string): string => { const b = isRow(block) ? block : {}; return JSON.stringify([rows(b.scenes).find((s) => s._id === id), rows(b.layers).filter((l) => l.scene === id)]) }
  if (targets.some((t) => state(since, t) !== state(now, t))) throw new Error('要覆盖的地图刚才又变了，这次没有导入')
}
/**
 * 整张换掉。before = 导入以前的地图块；after = 新图（临时编号 fresh）已经照常放好的地图块。
 * 留下：编号、名字、地图集、文件夹、次序、上级、下级、挂在这张图上的笔记 / 关联 / 资料表、队伍位置、队员棋子（party）。其余全用新的；没了的旧物件照删除时的规矩解绑，笔记不删。
 */
export function swapIn(before: unknown, after: unknown, pairs: ReadonlyArray<readonly [fresh: string, target: string]>, loose: readonly string[] = [], party: ReadonlySet<string> = new Set()): Row {
  const was = isRow(before) ? before : {}, now = isRow(after) ? after : {}
  if (!pairs.length && !loose.length) return now
  const targets = new Set(pairs.map(([, t]) => t)), freshOf = new Map(pairs.map(([f, t]) => [t, f]))
  const oldScenes = new Map(rows(was.scenes).map((s) => [String(s._id), s])), oldSources = new Set(rows(was.sources).map((s) => s.id))
  const byId = new Map(rows(now.scenes).map((s) => [String(s._id), s]))
  for (const [fresh, target] of pairs) if (!byId.has(fresh) || !byId.has(target)) throw new Error('要覆盖的地图刚才又变了（已经不在了），这次没有导入')
  stillSame(was, now, pairs.map(([, t]) => t))
  // 旧图的图层、来源用途先撤掉（资料表的用途留着；一处用途都不剩的来源才去掉）
  const sources = rows(now.sources).flatMap((s) => {
    if (!oldSources.has(s.id) || !rows(s.uses).length) return [s]
    const uses = rows(s.uses).filter((u) => !(targets.has(String(u.scene)) && u.as !== 'table'))
    return uses.length === rows(s.uses).length ? [s] : uses.length ? [{ ...s, uses }] : []
  })
  const scenes = rows(now.scenes).flatMap((s) => {
    const id = String(s._id)
    if (targets.has(id)) {
      const old = oldScenes.get(id)!, neu = keepPartyTokens(old, byId.get(freshOf.get(id)!)!, party)
      const { parent: _p, ...flags } = mine(neu), up = mine(old).parent
      const whole = old.journal ? { journal: old.journal, journalEntryPage: old.journalEntryPage ?? null } : {}
      return [{ ...neu, ...whole, name: old.name, folder: old.folder, sort: old.sort, flags: { ...(neu.flags as Row), [MAP_FLAG]: { ...flags, ...(up ? { parent: up } : {}) } } }]
    }
    return pairs.some(([f]) => f === id) ? [] : [loose.includes(id) ? { ...s, folder: null } : s]
  })
  let next = renumber<Row>({
    ...now, scenes,
    ...(now.sources ? { sources } : {}),
    ...(now.layers ? { layers: rows(now.layers).filter((l) => !targets.has(String(l.scene))) } : {}),
  }, pairs)
  // 队伍位置：那一层还在就不动，不在了落到第一层
  if (next.positions) next = { ...next, positions: rows(next.positions).map((p) => {
    const sc = targets.has(String(p.scene)) ? rows(next.scenes).find((s) => s._id === p.scene) : undefined, levels = rows(sc?.levels)
    return !sc || !p.level || levels.some((l) => l._id === p.level) ? p : { ...p, level: levels[0]?._id }
  }) }
  // 新图和上级不在同一个地图集：放在集顶层
  const view = readMap(next).view, at = new Map(view.scenes.map((s) => [s._id, atlasOfScene(view, s)]))
  next = { ...next, scenes: rows(next.scenes).map((s) => {
    const up = mine(s).parent
    if (oldScenes.has(String(s._id)) || typeof up !== 'string' || at.get(up) === at.get(String(s._id))) return s
    const { parent: _p, ...flags } = mine(s)
    return { ...s, flags: { ...(s.flags as Row), [MAP_FLAG]: flags } }
  }) }
  // 只为临时放一下而建的地图集、文件夹，空了就去掉
  const had = new Set(rows(was.folders).map((f) => f._id))
  for (let more = true; more;) {
    const used = new Set([...rows(next.scenes).map((s) => s.folder), ...rows(next.folders).map((f) => f.folder)])
    const keep = rows(next.folders).filter((f) => f.type !== 'Scene' || had.has(f._id) || used.has(f._id))
    more = keep.length !== rows(next.folders).length
    if (more) next = { ...next, folders: keep }
  }
  return settleGone(was, next)
}
