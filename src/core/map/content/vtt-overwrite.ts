// 覆盖原图（单元 3A §2.2、§5.7）：新图照常建好以后，把它的内容搬进战役里原来那张图。纯函数。
//   留下：图的编号、名字、地图集和位置、上下级、图上的笔记和关联、队伍位置、手画图层、用户自己的楼层和物件、别的来源。
//   换掉：这份来源原件里的底图、楼层和物件（用户在这些物件上的改动一起换掉）。原件的楼层用新文件的编号，用户的东西跟着换。
//   被换掉的物件上的笔记和关联，走全插件删除时的同一条解绑规则（cut.ts settleGone）。
import { rekeySpots, swapWhole } from '../feature-keys'
import { docId } from '../ids'
import { fromOriginal, ownLevels, rootUses, sameFile, type Origin, type Original } from './ownership'
import { MAP_FLAG } from '../data'
import { settleGone } from '../cut'
import { layerPrefix, rewrite } from '../version-merge'
import type { SourceDoc } from '../sources/records'
import type { SourceUse } from '../sources/types'

type Row = Record<string, unknown>
const isRow = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const rows = (v: unknown): Row[] => (Array.isArray(v) ? v.filter(isRow) : [])
const mine = (s: Row): Row => { const f = isRow(s.flags) ? s.flags[MAP_FLAG] : undefined; return isRow(f) ? f : {} }

/** 场景里装物件的集合。 */
const COLLECTIONS = ['walls', 'lights', 'sounds', 'tiles', 'tokens', 'drawings', 'regions', 'notes', 'templates'] as const

export interface Overwrite {
  /** 战役里要被覆盖的那张。 */
  target: string
  /** 刚按新文件建好的那张（搬完就没有了）。 */
  fresh: string
  /** 这次写进去的来源记录编号。 */
  added: ReadonlySet<string>
  /** 这次导入的是哪份原件。 */
  origin: Origin
  /** 上一次来源原件里的物件编号和楼层编号（场景文件才有编号）。 */
  original: Original
  /** 被换掉的物件上的笔记一起删（默认只断开）。 */
  withNotes?: boolean
}

/** 覆盖这张图会动哪些东西（预览数笔记、真正写入用同一份）。 */
export function replaceScope(map: Row, target: string, origin: Origin, original: Original): { own: ReadonlySet<string>; objects: Array<{ collection: string; id: string }> } {
  const scene = rows(map.scenes).find((s) => s._id === target), own = ownLevels(map, rows(map.sources) as unknown as SourceDoc[], target, origin, original)
  return { own, objects: scene ? COLLECTIONS.flatMap((c) => rows(scene[c]).filter((x) => fromOriginal(x, original, own)).map((x) => ({ collection: c, id: String(x._id) }))) : [] }
}

export function overwriteScene(map: Row, o: Overwrite): Row {
  const scenes = rows(map.scenes)
  const old = scenes.find((s) => s._id === o.target), neu = scenes.find((s) => s._id === o.fresh)
  if (!old || !neu) throw new Error('要覆盖的地图不在了')
  const { own } = replaceScope(map, o.target, o.origin, o.original)
  const content = swapWhole(neu, [[o.fresh, o.target]])
  const before = rows(old.levels), fresh = rows(content.levels), freshIds = new Set(fresh.map((l) => String(l._id)))
  // 楼层配对：只在原件自己的楼层里配，先按编号、再按层名。用户自己的层同名也不碰
  const rel = new Map<string, string>(), taken = new Set<string>()
  for (const l of fresh) {
    const free = (x: Row): boolean => own.has(String(x._id)) && !taken.has(String(x._id))
    const hit = before.find((x) => x._id === l._id && free(x)) ?? before.find((x) => x.name === l.name && free(x))
    if (!hit) continue
    taken.add(String(hit._id))
    rel.set(String(hit._id), String(l._id))
  }
  // 留下的层和新文件的编号撞了：换留下那一层的号
  const foreign = before.filter((l) => !own.has(String(l._id)))
  for (const l of foreign) if (freshIds.has(String(l._id))) rel.set(String(l._id), docId())
  // 原件里没有了的楼层：用户放在那层的东西挪到最近一层（按层底高度），不静默丢
  const bottom = (l: Row, list: Row[]): number => { const e = l.elevation as { bottom?: unknown } | undefined; return Number.isFinite(Number(e?.bottom)) ? Number(e!.bottom) : list.indexOf(l) }
  for (const l of before) {
    const id = String(l._id)
    if (!own.has(id) || rel.has(id) || !fresh.length) continue
    const near = fresh.reduce((a, b) => (Math.abs(bottom(b, fresh) - bottom(l, before)) < Math.abs(bottom(a, fresh) - bottom(l, before)) ? b : a))
    rel.set(id, String(near._id))
  }
  const home = (id: string): string => rel.get(id) ?? id
  const moveLevels = (x: Row): Row => ({
    ...x,
    ...(Array.isArray(x.levels) && x.levels.length ? { levels: [...new Set(x.levels.map((l) => home(String(l))))] } : {}),
    ...(typeof x.level === 'string' ? { level: home(x.level) } : {}),
  })
  const kept: Row = {}
  for (const c of COLLECTIONS) {
    const extra = rows(old[c]).filter((x) => !fromOriginal(x, o.original, own)).map(moveLevels)
    if (extra.length) kept[c] = [...rows(content[c]), ...extra]
  }
  const { parent: _fresh, ...flags } = mine(content), up = mine(old).parent
  const next: Row = {
    ...content, ...kept, levels: [...fresh, ...foreign.map((l) => ({ ...l, _id: home(String(l._id)) }))], _id: o.target, name: old.name, folder: old.folder, sort: old.sort,
    flags: { ...(isRow(content.flags) ? content.flags : {}), [MAP_FLAG]: { ...flags, ...(up ? { parent: up } : {}) } },
  }
  // 手画图层、队伍位置、别的来源的用途：原来在换了号的层上的跟着换
  const relevel = (x: Row): Row => (x.scene === o.target && typeof x.level === 'string' && rel.has(x.level) ? { ...x, level: rel.get(x.level) } : x)
  const renamed: Array<[string, string]> = []
  // 整图的固定编号覆盖不换：拆出去的仍认得这张图；指着原来楼层号的拆出记录跟着换号
  const instance = rootUses(rows(map.sources) as unknown as SourceDoc[], o.target, o.origin).find((x) => x.use.instance)?.use.instance
  const refrom = (u: SourceUse): SourceUse => (instance && u.from?.instance === instance && rel.has(u.from.level) ? { ...u, from: { instance, level: rel.get(u.from.level)! } } : u)
  const sources = rows(map.sources).flatMap((s): Row[] => {
    const d = s as unknown as SourceDoc
    if (o.added.has(d.id)) { const n = swapWhole(d, [[o.fresh, o.target]]); return [{ ...n, uses: n.uses.map((u) => (instance && u.origin === 'root' && u.scene === o.target ? { ...u, instance } : u)) } as unknown as Row] }
    // 上一次整张建它的那份用途拿掉（什么都不指了的记录一起走）；别的来源、别的用途都留下
    const uses = d.uses.filter((u) => !(u.scene === o.target && u.origin === 'root' && sameFile(o.origin, d, u))).map(refrom).map((u) => {
      if (u.as === 'notes' || u.scene !== o.target || !u.level || !rel.has(u.level)) return u
      const moved = { ...u, level: rel.get(u.level)! }
      renamed.push([layerPrefix(d.id, u), layerPrefix(d.id, moved)])
      return moved
    })
    return uses.length ? [{ ...s, uses }] : d.uses.length ? [] : [s]
  })
  // 指着楼层本身的笔记、关联一起换号（换号前后都按新号比，免得当成删掉了）
  const respot = <T,>(v: T): T => rekeySpots(v, (scene, field, id) => (scene === o.target && field === 'levels' && rel.has(id) ? { scene, id: rel.get(id)! } : undefined))
  const was = respot(map)
  const out: Row = respot({
    ...map,
    // 刚建的新图下面接的图，改接到原来那张
    scenes: scenes.flatMap((s) => (s._id === o.fresh ? [] : s._id === o.target ? [next] : [swapWhole(s, [[o.fresh, o.target]])])).map((s) => (mine(s).parent === o.fresh ? { ...s, flags: { ...(s.flags as Row), [MAP_FLAG]: { ...mine(s), parent: o.target } } } : s)),
    sources,
    ...(map.layers ? { layers: swapWhole(rows(map.layers).map(relevel), [[o.fresh, o.target]]) } : {}),
    ...(map.positions ? { positions: swapWhole(rows(map.positions).map(relevel), [[o.fresh, o.target]]) } : {}),
  })
  return settleGone(was, rewrite(out, renamed) as Row, { withNotes: o.withNotes })
}
