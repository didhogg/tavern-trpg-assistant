// 关系清单 → 导入计划（P8-5-R R1，规划 §4.4）。这里只认关系和节点上的几个通用字段，不认任何格式、作者或软件；
//   新格式 = 在读取器那边多交关系（relate.ts），这里不改。
import { atlasesOf, atlasOfScene } from '../atlas'
import { MAP_FLAG, type MapView } from '../data'
import type { Georef } from '../georef'
import { libraryFlagHas } from '../../../library/map-identity'
import { endKey, endOf, settle, type MapRelations, type RelEnd, type Relation, type RelKind, type RelNode } from './relations'
import { commonName, type AutoTarget, type ImportPlan, type PlanMap, type Ref } from './plan'

/** 新地图集没起名、来源也没给顶层文件夹时用的名字。 */
const DEFAULT_NAME = '默认地图集'

export function buildPlan(input: MapRelations, target: AutoTarget, view: MapView): ImportPlan {
  const { nodes: all, relations } = settle(input)
  const nodes = all.filter((x) => x.role !== 'table')
  const plan: ImportPlan = { atlases: [], maps: [], levels: [], puts: [] }
  let n = 0
  const key = (kind: string): string => `${kind}${++n}`
  const sure = relations.filter((r) => r.sure !== 'hint')
  const from = new Map<string, Relation[]>()
  for (const r of sure) from.set(endKey(r.from), [...(from.get(endKey(r.from)) ?? []), r])
  const toOf = (end: RelEnd, ...kinds: RelKind[]): RelEnd[] => (from.get(endKey(end)) ?? []).filter((r) => kinds.includes(r.kind)).map((r) => r.to)

  // ───── 地图集和中间文件夹：只建装得下地图的 ─────
  const folders = new Map(nodes.filter((x) => x.role === 'folder').map((x) => [endKey(x.end), x]))
  const parentFolder = (f: RelNode): RelNode | undefined => toOf(f.end, 'folder').map((e) => folders.get(endKey(e))).find(Boolean)
  const rootOf = (f: RelNode): RelNode => { const up = parentFolder(f); return up ? rootOf(up) : f }
  const newAtlas = (name: string): Ref => { const k = key('atlas'); plan.atlases.push({ key: k, name }); return { key: k } }
  /** 用户定了放哪个地图集：全部放进去（顶层文件夹和它同名就是它本身）。没定：每个顶层文件夹各是一个地图集，不在文件夹里的放默认的。 */
  let fixed: { ref: Ref; name?: string } | null = null
  if (target.mode === 'into') {
    const s = view.scenes.find((x) => x._id === target.scene)
    const at = s ? atlasOfScene(view, s) : null
    fixed = { ref: at ? { id: at } : { key: 'missing' } }
  } else if ('id' in target.atlas) {
    const id = target.atlas.id
    const name = atlasesOf(view).find((x) => x._id === id)?.name
    fixed = { ref: { id }, ...(name !== undefined ? { name } : {}) }
  } else if (target.atlas.name) fixed = { ref: newAtlas(target.atlas.name), name: target.atlas.name }
  const own = new Map<string, Ref>()
  const atlasOf = (f?: RelNode): Ref => {
    if (fixed) return fixed.ref
    const root = f && rootOf(f)
    const k = root ? endKey(root.end) : ''
    if (!own.has(k)) own.set(k, newAtlas(root?.name || DEFAULT_NAME))
    return own.get(k)!
  }
  const isAtlas = (f: RelNode): boolean => !parentFolder(f) && (!fixed || fixed.name === f.name)
  const made = new Map<string, Ref>()
  const folderRef = (f: RelNode | undefined): Ref | null => {
    if (!f || isAtlas(f)) return null
    const k = endKey(f.end)
    const hit = made.get(k)
    if (hit) return hit
    const up = folderRef(parentFolder(f)), atlas = atlasOf(f)
    // 已有的地图集里同一位置的同名文件夹接着用（同一本书分几次导）
    const upId = 'id' in (up ?? atlas) ? ((up ?? atlas) as { id: string }).id : null
    const old = upId ? view.folders.find((x) => x.type === 'Scene' && x.folder === upId && x.name === f.name) : undefined
    const ref: Ref = old ? { id: old._id } : { key: key('folder') }
    if ('key' in ref) (plan.folders ??= []).push({ key: ref.key, name: f.name, atlas, parent: up, ...(f.order === undefined ? {} : { order: f.order }) })
    made.set(k, ref)
    return ref
  }

  // ───── 写明了的地图 ─────
  const layers = nodes.filter((x) => x.role === 'layer')
  const mapOf = new Map<string, Ref>()
  const existing = (id: NonNullable<RelNode['mainOf']>): string | null => {
    const hits = view.scenes.filter((s) => libraryFlagHas((s.flags as Record<string, Record<string, unknown>> | undefined)?.[MAP_FLAG]?.libraryMap, id, { players: false }) === 'map')
    return hits.length === 1 ? hits[0]!._id : null
  }
  const baseOwner = new Map<string, Ref>()
  const attached = new Set<string>()
  const newMap = (name: string, extra: Partial<PlanMap> = {}): Ref => {
    const k = key('map')
    plan.maps.push({ key: k, name, atlas: extra.atlas ?? atlasOf(), parent: target.mode === 'new' && target.parent ? { id: target.parent } : null, ...extra })
    return { key: k }
  }
  const addLevel = (node: RelNode, map: Ref): Ref => {
    const k = key('level')
    plan.levels.push({ key: k, map, name: node.name, ...node.seed?.level })
    return { key: k }
  }
  /** 一层数据或底图放到一张图上。 */
  const wants = new Map((input.missing ?? []).map((x) => [endKey(x.end), x.name]))
  const place = (node: RelNode, map: Ref, level: Ref | null = null, at?: Georef): void => {
    attached.add(endKey(node.end))
    if (node.seed?.level) {
      const lv = addLevel(node, map)
      if (node.seed.part) plan.puts.push({ source: node.end.source, as: 'data', map, level: lv, part: node.seed.part })
      return
    }
    // 同一份来源的同一部分落在同一处 = 记一次
    const part = node.seed?.part
    if (!plan.puts.some((p) => p.as === 'data' && p.source === node.end.source && p.part === part && refKey(p.map) === refKey(map))) plan.puts.push({ source: node.end.source, as: 'data', map, level, ...(part ? { part } : {}), ...(at ? { place: at } : {}), ...(node.seed?.hide?.length ? { hide: [...node.seed.hide] } : {}) })
  }
  // 图按来源写明的次序建（落地的先后照它）；没写次序的保持原样
  for (const node of nodes.filter((x) => x.role === 'map').sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity) || 0)) {
    const main = node.mainOf && node.seed?.player ? existing(node.mainOf) : null
    if (main) { plan.puts.push({ source: node.end.source, as: 'player', scene: node.seed!.player!, map: { id: main } }); mapOf.set(endKey(node.end), { id: main }); continue }
    const mine = layers.filter((l) => toOf(l.end, 'base', 'floor').some((e) => endKey(e) === endKey(node.end)))
    // 同一张底图被几份引用：只建一张
    const shared = mine.map((l) => baseOwner.get(endKey(l.end))).find(Boolean)
    const home = toOf(node.end, 'folder').map((e) => folders.get(endKey(e))).find(Boolean)
    const folder = folderRef(home)
    const ref = shared ?? newMap(node.name, { atlas: atlasOf(home), ...(folder ? { folder } : {}), ...(wants.has(endKey(node.end)) ? { missing: wants.get(endKey(node.end))! } : {}), ...node.seed?.map })
    mapOf.set(endKey(node.end), ref)
    for (const l of mine) if (!baseOwner.has(endKey(l.end))) { baseOwner.set(endKey(l.end), ref); place(l, ref) }
  }
  // 上下级
  for (const node of nodes.filter((x) => x.role === 'map')) {
    const self = mapOf.get(endKey(node.end))
    const up = toOf(node.end, 'child').map((e) => mapOf.get(endKey(e))).find(Boolean)
    const row = self && 'key' in self ? plan.maps.find((m) => m.key === self.key) : undefined
    // 上下级只能在同一个地图集里
    const upAtlas = up && 'key' in up ? plan.maps.find((m) => m.key === up.key)?.atlas : fixed?.ref
    if (row && up && upAtlas && refKey(upAtlas) === refKey(row.atlas)) row.parent = up
  }
  // 玩家版、日志
  for (const node of layers) {
    if (node.seed?.player) {
      attached.add(endKey(node.end))
      const main = toOf(node.end, 'player').map((e) => mapOf.get(endKey(e))).find(Boolean)
      if (main) plan.puts.push({ source: node.end.source, as: 'player', scene: node.seed.player, map: main })
    }
  }
  for (const node of layers) if (node.seed?.notes) { attached.add(endKey(node.end)); plan.puts.push({ source: node.end.source, as: 'notes' }) }

  // ───── 剩下的：互相有关系的是一组 ─────
  const rest = layers.filter((x) => !attached.has(endKey(x.end)))
  const group = new Map<string, string>(rest.map((x) => [endKey(x.end), endKey(x.end)]))
  const head = (k: string): string => { let c = k; while (group.get(c) !== c) c = group.get(c)!; return c }
  for (const r of sure) if ((r.kind === 'base' || r.kind === 'data' || r.kind === 'backup') && group.has(endKey(r.from)) && group.has(endKey(r.to))) group.set(head(endKey(r.from)), head(endKey(r.to)))
  const groups = new Map<string, RelNode[]>()
  for (const x of rest) groups.set(head(endKey(x.end)), [...(groups.get(head(endKey(x.end))) ?? []), x])
  const rank = (g: readonly RelNode[]): number => Math.min(...g.map((x) => x.order ?? 9))
  const ordered = [...groups.values()].sort((a, b) => rank(a) - rank(b))
  /** 一组放到一张图上：几份底图叠在同一层（楼层只来自写明的 floor），数据用算出来的位置。 */
  const placeGroup = (g: readonly RelNode[], map: Ref, level: Ref | null): void => {
    const own = new Set(g.map((x) => endKey(x.end)))
    const located = new Map(sure.flatMap((r) => (r.place && own.has(endKey(r.from)) && own.has(endKey(r.to)) ? [[endKey(r.from), r.place] as const] : [])))
    const bases = g.filter((x) => x.seed?.level), shared = [...located.values()][0]
    if (bases.length) {
      const all = bases.map((x) => x.seed!.level!), first = all.find((l) => l.base)?.base
      const rest = [...all.flatMap((l) => (l.base && l.base !== first ? [l.base] : [])), ...all.flatMap((l) => l.bases ?? [])]
      const backups = sure.filter((r) => r.kind === 'backup' && own.has(endKey(r.from)) && own.has(endKey(r.to))).flatMap((r) => { const at = (e: RelEnd): string | undefined => bases.find((x) => endKey(x.end) === endKey(e))?.seed?.level?.bases?.[0]; const from = at(r.from), to = at(r.to); return from && to ? [{ base: from, of: to }] : [] })
      plan.levels.push({ key: key('level'), map, name: bases[0]!.name, ...(first ? { base: first } : {}), ...(rest.length ? { bases: rest } : {}), ...(backups.length ? { backups } : {}), ...(shared ? { georef: shared } : {}) })
      for (const x of bases) attached.add(endKey(x.end))
    }
    for (const x of g) if (!x.seed?.level) {
      const mine = located.get(endKey(x.end))
      place(x, map, level, mine && shared && !sameGeoref(mine, shared) ? mine : undefined)
    }
  }
  // 附属资料随它说的那份地图文件一起存（对得上的内容挂在同一个对象上）
  const dropped = new Set((input.left ?? []).map((x) => endKey(x.end)))
  for (const r of sure) if (r.kind === 'depends' && !dropped.has(r.to.source)) { const at = (plan.attach ??= []).find((x) => x.to === r.to.source); if (at) at.resources.push(r.from.source); else plan.attach.push({ to: r.to.source, resources: [r.from.source] }) }
  // 组里有人写明属于某张图：整组跟过去
  const open: RelNode[][] = []
  for (const g of ordered) {
    const map = g.flatMap((x) => toOf(x.end, 'base', 'data', 'floor', 'shared')).map((e) => mapOf.get(endKey(e))).find(Boolean)
    if (map) placeGroup(g, map, null)
    else open.push(g)
  }
  const gone = new Set((input.left ?? []).map((x) => endKey(x.end)))
  const todo = open.map((g) => g.filter((x) => !gone.has(endKey(x.end)))).filter((g) => g.length)
  if (target.mode === 'into') for (const g of todo) placeGroup(g, { id: target.scene }, target.level && !g.some((x) => x.seed?.level) ? { id: target.level } : null)
  else {
    for (const g of todo) {
      const based = g.filter((x) => x.seed?.level)
      placeGroup(g, newMap(g.find((x) => x.titled)?.name ?? (commonName((based.length ? based : g).map((x) => x.name)) || g[0]!.name)), null)
    }
    if (plan.maps.length === 1 && target.name.trim()) plan.maps[0]!.name = target.name.trim()
    // 一张图都不出（只有日志等）：不留空的新地图集
    if (!plan.maps.length) plan.atlases = []
  }
  // 表：跟着它说的那份文件所在的图；没有的就是独立的表（用户指定了放进哪张图就跟着那张）
  const mapOfSource = (source: string): Ref | null => {
    const lv = plan.levels.find((l) => l.base === source || l.uvtt === source || l.bases?.some((b) => endOf(b).source === source)), put = plan.puts.find((p) => p.source === source && p.as === 'data')
    return lv?.map ?? (put?.as === 'data' ? put.map : null)
  }
  for (const t of all.filter((x) => x.role === 'table' && !gone.has(endKey(x.end)))) {
    const host = toOf(t.end, 'table')[0]
    plan.puts.push({ source: t.end.source, as: 'table', map: host ? mapOfSource(host.source) : target.mode === 'into' ? { id: target.scene } : null })
  }
  return plan
}

const sameGeoref = (a: Georef, b: Georef): boolean => (['a', 'b', 'c', 'd', 'e', 'f'] as const).every((k) => a[k] === b[k])
const refKey = (r: Ref): string => ('key' in r ? `key:${r.key}` : `id:${r.id}`)
