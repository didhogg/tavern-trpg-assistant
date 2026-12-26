// 覆盖原图（单元 3A §2.2）：新图照常建好以后，把它的内容搬进战役里原来那张图。纯函数。
//   留下：图的编号、名字、地图集和位置、上下级、图上的笔记和关联、队伍位置、手画图层、用户自己加在图上的物件。
//   换掉：这份来源带来的底图、楼层和全部物件（用户在这些物件上的改动一起换掉）。楼层对得上的沿用原编号。
//   被换掉的物件上的笔记和关联，走全插件删除时的同一条解绑规则（cut.ts settleGone）。
import { swapWhole, type KeyPair } from '../feature-keys'
import { MAP_FLAG } from '../data'
import { settleGone } from '../cut'
import { layerPrefix, rewrite } from '../version-merge'
import type { SourceDoc } from '../sources/records'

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
  /** 上一次来源原件里的物件编号（场景文件才有编号）；null = 按对象上记的原件位置认（UVTT）。 */
  original: ReadonlySet<string> | null
  /** 被换掉的物件上的笔记一起删（默认只断开）。 */
  withNotes?: boolean
}

/** 不是来源带来的 = 用户自己加的。original = null 时（UVTT）按对象上记的原件位置认。 */
const isOwn = (x: Row, original: ReadonlySet<string> | null): boolean => (original ? !original.has(String(x._id)) : !mine(x).kept)

/** 覆盖这张图会换掉哪些物件（预览里数笔记和关联用）。 */
export function replacedObjects(scene: unknown, original: ReadonlySet<string> | null): Array<{ collection: string; id: string }> {
  return isRow(scene) ? COLLECTIONS.flatMap((c) => rows(scene[c]).filter((x) => !isOwn(x, original)).map((x) => ({ collection: c, id: String(x._id) }))) : []
}

export function overwriteScene(map: Row, o: Overwrite): Row {
  const scenes = rows(map.scenes)
  const old = scenes.find((s) => s._id === o.target), neu = scenes.find((s) => s._id === o.fresh)
  if (!old || !neu) throw new Error('要覆盖的地图不在了')
  // 楼层：编号一样的、层名一样的沿用原编号
  const before = rows(old.levels), taken = new Set<string>()
  const pairs: KeyPair[] = []
  for (const l of rows(neu.levels)) {
    const hit = before.find((x) => x._id === l._id && !taken.has(String(x._id))) ?? before.find((x) => x.name === l.name && !taken.has(String(x._id)))
    if (!hit) continue
    taken.add(String(hit._id))
    pairs.push([String(l._id), String(hit._id)])
  }
  const all: KeyPair[] = [...pairs, [o.fresh, o.target]]
  const content = swapWhole(neu, all)
  const levels = new Set(rows(content.levels).map((l) => String(l._id)))
  // 新文件没有了的楼层：用户放在那层的东西挪到留下的最近一层（按层底高度），不静默丢
  const kept0 = rows(content.levels)
  const bottom = (l: Row, list: Row[]): number => { const e = l.elevation as { bottom?: unknown } | undefined; return Number.isFinite(Number(e?.bottom)) ? Number(e!.bottom) : list.indexOf(l) }
  const moved = new Map<string, string>()
  for (const l of before) {
    if (levels.has(String(l._id)) || !kept0.length) continue
    const near = kept0.reduce((a, b) => (Math.abs(bottom(b, kept0) - bottom(l, before)) < Math.abs(bottom(a, kept0) - bottom(l, before)) ? b : a))
    moved.set(String(l._id), String(near._id))
  }
  const home = (id: unknown): unknown => (typeof id === 'string' ? moved.get(id) ?? id : id)
  const kept: Row = {}
  for (const c of COLLECTIONS) {
    const extra = rows(old[c]).filter((x) => isOwn(x, o.original)).map((x): Row => ({
      ...x,
      ...(Array.isArray(x.levels) && x.levels.length ? { levels: [...new Set(x.levels.map(home))] } : {}),
      ...(typeof x.level === 'string' ? { level: home(x.level) } : {}),
    }))
    if (extra.length) kept[c] = [...rows(content[c]), ...extra]
  }
  const { parent: _fresh, ...flags } = mine(content), up = mine(old).parent
  const next: Row = {
    ...content, ...kept, _id: o.target, name: old.name, folder: old.folder, sort: old.sort,
    flags: { ...(isRow(content.flags) ? content.flags : {}), [MAP_FLAG]: { ...flags, ...(up ? { parent: up } : {}) } },
  }
  // 手画图层、队伍位置、用户自己挂的数据用途：原来在没了的楼层上的跟着挪
  const relevel = (x: Row): Row => (x.scene === o.target && typeof x.level === 'string' && moved.has(x.level) ? { ...x, level: moved.get(x.level) } : x)
  const renamed: Array<[string, string]> = []
  // 原来那份来源里指着这张图的用途拿掉；什么都不指了的来源记录一起走
  const sources = rows(map.sources).flatMap((s): Row[] => {
    const d = s as unknown as SourceDoc
    if (o.added.has(d.id)) return [swapWhole(s, all)]
    if ((d.reader !== 'fvtt' && d.reader !== 'uvtt') || d.location?.kind === 'library') {
      if (!d.uses.some((u) => u.as !== 'notes' && u.scene === o.target && u.level && moved.has(u.level))) return [s]
      return [{ ...s, uses: d.uses.map((u) => { if (u.as === 'notes' || u.scene !== o.target || !u.level || !moved.has(u.level)) return u; const next = { ...u, level: moved.get(u.level)! }; renamed.push([layerPrefix(d.id, u), layerPrefix(d.id, next)]); return next }) }]
    }
    const uses = d.uses.filter((u) => u.scene !== o.target)
    return uses.length === d.uses.length ? [s] : uses.length ? [{ ...s, uses }] : []
  })
  const out: Row = {
    ...map,
    // 刚建的新图下面接的图，改接到原来那张
    scenes: scenes.flatMap((s) => (s._id === o.fresh ? [] : s._id === o.target ? [next] : [swapWhole(s, all)])).map((s) => (mine(s).parent === o.fresh ? { ...s, flags: { ...(s.flags as Row), [MAP_FLAG]: { ...mine(s), parent: o.target } } } : s)),
    sources,
    ...(map.layers ? { layers: swapWhole(rows(map.layers).map(relevel), all) } : {}),
    ...(map.positions ? { positions: swapWhole(rows(map.positions).map(relevel), all) } : {}),
  }
  return settleGone(map, rewrite(out, renamed) as Row, { withNotes: o.withNotes })
}
