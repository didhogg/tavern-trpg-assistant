// 一本书放进战役：先从整本书算出「应该有什么」（图、玩家版跟谁、谁是谁的下级、先后），再对照战役里已有的，算出这次要新建、要补的。
//   全是纯计算。不管先导哪几张、分几次、中途断没断，都从同一份整本的结果出发，所以最后一样；用户删掉的、摆过的照用户的。
import { authorMapKey } from '../../library/map-identity'
import { settle, type Relation } from './content/relations'

type Row = Record<string, unknown>
const object = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)

export interface BookOutline {
  /** 全部图的身份，照书里的先后（同一张图片印了几处 = 一张，身份用第一处的，和作者的导入器一样）。 */
  order: string[]
  /** 同一张图片后几处的身份 → 第一处的。 */
  alias: ReadonlyMap<string, string>
  /** 玩家版 → 主图（没写主图 = null）。 */
  players: ReadonlyMap<string, string | null>
  /** 下级 → 唯一的上级。写了不止一个、绕成圈的不在里面。 */
  parent: ReadonlyMap<string, string>
  /** 写着不止一个上级（或绕成圈）、没有替用户接的：下级 → 书里写到的那几张。 */
  unsure: ReadonlyMap<string, readonly string[]>
}

interface Img { key: string; player: boolean; main: string | null; path: string[]; areas: string[] }

export function outlineOf(data: unknown): BookOutline {
  const images: Img[] = [], alias = new Map<string, string>(), first = new Map<string, string>()
  const walk = (v: unknown, path: string[]): void => {
    if (Array.isArray(v)) { for (const x of v) walk(x, path); return }
    if (!object(v)) return
    if (v.type === 'image' && (v.imageType === 'map' || v.imageType === 'mapPlayer')) {
      const key = authorMapKey(v), href = object(v.href) ? String(v.href.path ?? v.href.url ?? '') : ''
      if (!key) return
      const at = `${v.imageType}|${href || key}`, own = first.get(at) ?? key
      first.set(at, own)
      if (own !== key) alias.set(key, own)
      images.push({ key: own, player: v.imageType === 'mapPlayer', main: authorMapKey(v.mapParent as { id?: unknown } | undefined), path, areas: (Array.isArray(v.mapRegions) ? v.mapRegions : []).flatMap((r) => (object(r) && typeof r.area === 'string' ? [r.area] : [])) })
      return
    }
    const next = typeof v.id === 'string' ? [...path, v.id] : path
    for (const x of Object.values(v)) walk(x, next)
  }
  walk(data, [])
  const canon = (k: string): string => alias.get(k) ?? k
  const players = new Map<string, string | null>()
  for (const i of images) if (i.player && !players.get(i.key)) players.set(i.key, i.main && canon(i.main))
  return { order: [...new Set(images.map((i) => i.key))], alias, players, ...parentsOf(images.filter((i) => !i.player)) }
}

/** 一张图所在的小节（往外找，取最近的一层）是另一张图某个区块指的小节 → 它是那张图的下级。先把整本的写法摆齐再定：指向不止一张、绕成圈 = 都不接。 */
function parentsOf(images: readonly Img[]): Pick<BookOutline, 'parent' | 'unsure'> {
  const owners = new Map<string, Set<string>>()
  for (const i of images) for (const a of i.areas) owners.set(a, (owners.get(a) ?? new Set()).add(i.key))
  const relations: Relation[] = images.flatMap((i) => {
    for (const section of [...i.path].reverse()) {
      const up = [...(owners.get(section) ?? [])].filter((k) => k !== i.key)
      if (up.length) return up.map((k): Relation => ({ kind: 'child', from: { source: i.key }, to: { source: k }, sure: 'stated', why: '这张图的正文写在上级图的一个区块里' }))
    }
    return []
  })
  const parent = new Map<string, string>(), unsure = new Map<string, string[]>()
  for (const r of settle({ nodes: [], relations }).relations) {
    if (r.sure === 'stated') parent.set(r.from.source, r.to.source)
    else { const l = unsure.get(r.from.source) ?? []; if (!l.includes(r.to.source)) unsure.set(r.from.source, [...l, r.to.source]) }
  }
  return { parent, unsure }
}

export interface BookHere {
  /** 图的身份 → 战役里是它的那几张（主图；不算玩家版）。 */
  scenes: ReadonlyMap<string, readonly string[]>
  /** 有过的（含并进主图的玩家版、导过又删掉的）。 */
  known: ReadonlySet<string>
  /** 现在并在主图上的玩家版。 */
  merged: ReadonlySet<string>
  /** 上次没取到墙和灯的。 */
  noWalls: readonly string[]
}
export interface BookTodo { create: string[]; refill: string[]; /** 主图在战役里有不止一张，玩家版分不清放哪张的。 */ unsure: string[]; /** 单独成了一张图、主图上没有的玩家版：可能是用户从主图上拿掉的，不替他并回去。 */ apart: string[] }

/** whole = 整本（只补缺的）；不是整本 = 点名的这几张，已有的也另放一张新的。 */
export function planBook(o: BookOutline, here: BookHere, intent: { whole: boolean; maps: readonly string[] }): BookTodo {
  const canon = (k: string): string => o.alias.get(k) ?? k
  if (!intent.whole) return { create: [...new Set(intent.maps.map(canon))], refill: [], unsure: [], apart: [] }
  const known = new Set([...here.known].map(canon)), count = new Map<string, number>()
  for (const [k, ids] of here.scenes) count.set(canon(k), (count.get(canon(k)) ?? 0) + ids.length)
  const unsure: string[] = [], apart: string[] = [], merged = new Set([...here.merged].map(canon))
  const create = o.order.filter((k) => {
    const main = o.players.get(k)
    if (known.has(k)) {
      // 只勾过玩家版（单独成了一张图），主图这次才来：主图照样带上它的玩家版，那张单独的留着
      if (main && count.get(k) && !merged.has(k)) { if (!known.has(main)) return true; if (count.get(main)) apart.push(k) }
      return false
    }
    if (!main || !known.has(main)) return true
    // 主图是以前导的：只剩一张才知道放哪；用户删了主图的，玩家版也不带回来
    const n = count.get(main) ?? 0
    if (n > 1) unsure.push(k)
    return n === 1
  })
  const alive = (k: string): boolean => !!count.get(o.players.get(k) ?? k)
  return { create, refill: [...new Set(here.noWalls.map(canon))].filter(alive), unsure, apart }
}

export interface PlacedMap { id: string; key: string; atlas: string | null; parent: string | null }
/**
 * 上下级怎么补接：只接这次新进来的那一头；下级已经有上级的不动（用户摆过）；上级在同一个地图集里恰好一张才接。
 *   一头都不新 = 以前就都在、现在没接着的，是用户挪开的，不接回去。
 */
export function linksDue(o: BookOutline, maps: readonly PlacedMap[], fresh: ReadonlySet<string>): Array<[string, string]> {
  const canon = (k: string): string => o.alias.get(k) ?? k
  return maps.flatMap((c): Array<[string, string]> => {
    const want = o.parent.get(canon(c.key))
    if (!want || c.parent) return []
    const all = maps.filter((p) => canon(p.key) === want && p.atlas === c.atlas && p.id !== c.id)
    // 同一次进来的那张优先（再放一份时，两张新的彼此相认）
    const own = fresh.has(c.id) ? all.filter((p) => fresh.has(p.id)) : [], ups = own.length ? own : all
    return ups.length === 1 && (fresh.has(c.id) || fresh.has(ups[0]!.id)) ? [[c.id, ups[0]!.id]] : []
  })
}

/** 同名的图加「（2）」：照整本书的先后定，不看这次先导了哪张。names = 整本主图的名字，照书里的先后。 */
export function bookNames(names: ReadonlyArray<{ key: string; name: string }>, parent: ReadonlyMap<string, string>): Map<string, string> {
  const used = new Map<string, Set<string>>(), out = new Map<string, string>()
  for (const { key, name } of names) {
    if (out.has(key)) continue
    const at = parent.get(key) ?? '', set = used.get(at) ?? new Set<string>()
    let n = 2, said = name
    while (set.has(said)) said = `${name}（${n++}）`
    set.add(said); used.set(at, set); out.set(key, said)
  }
  return out
}

/**
 * 新进来的图在同级里排哪：插到书里它前面那张的后头（前面的都不在 = 后面那张的前头），已经在的彼此先后不动。
 *   rows = 同一级的全部图。交回要改的 sort（位子够就只改新来的，不够才整级重编号，次序不变）。
 */
export function sortsDue(order: readonly string[], rows: ReadonlyArray<{ id: string; key: string | null; sort: number }>, fresh: ReadonlySet<string>): Map<string, number> {
  const rank = new Map(order.map((k, i) => [k, i])), at = (r: { key: string | null }): number => (r.key === null ? -1 : rank.get(r.key) ?? -1)
  const line = rows.filter((r) => !fresh.has(r.id)).sort((a, b) => a.sort - b.sort), coming = rows.filter((r) => fresh.has(r.id) && at(r) >= 0).sort((a, b) => at(a) - at(b))
  if (!coming.length) return new Map()
  for (const r of coming) {
    let i = -1, best = -1
    line.forEach((x, n) => { const k = at(x); if (k >= 0 && k <= at(r) && k >= best) { best = k; i = n } })
    if (i < 0) { let next = Infinity; line.forEach((x, n) => { const k = at(x); if (k > at(r) && k < next) { next = k; i = n - 1 } }); if (next === Infinity) i = line.length - 1 }
    line.splice(i + 1, 0, r)
  }
  const rest = rows.filter((r) => !line.includes(r))
  const all = [...line, ...rest], out = new Map<string, number>()
  const isNew = (r: { id: string }): boolean => fresh.has(r.id)
  for (let i = 0; i < all.length;) {
    if (!isNew(all[i]!)) { i++; continue }
    let j = i; while (j < all.length && isNew(all[j]!)) j++
    const low = i ? all[i - 1]!.sort : null, high = j < all.length ? all[j]!.sort : null, n = j - i
    const step = low !== null && high !== null ? Math.floor((high - low) / (n + 1)) : 100
    if (step < 1) return new Map(all.map((r, k) => [r.id, (k + 1) * 100]))
    const start = low ?? (high === null ? 0 : high - step * (n + 1))
    for (let k = 0; k < n; k++) out.set(all[i + k]!.id, start + step * (k + 1))
    i = j
  }
  return out
}
