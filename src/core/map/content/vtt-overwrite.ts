// 覆盖原图（单元 3A §2.2、§5.9）：新图照常建好以后，按 planOverwrite 的计划把它的内容搬进战役里原来那张图。纯函数，只执行，不判断归属。
//   留下：图的编号、名字、地图集和位置、上下级、图上的笔记和关联、队伍位置、手画图层、用户自己的楼层和物件、别的来源。
//   换掉：计划里列的整图楼层和物件。没了的物件上的笔记和关联，走全插件删除时的同一条解绑规则（cut.ts settleGone）。
import { rekeySpots, swapWhole } from '../feature-keys'
import { mismatch, overwriteSources, SCENE_COLLECTIONS, type OverwritePlan } from './ownership'
import { MAP_FLAG } from '../data'
import { lossOf, settleGone, type Loss } from '../cut'
import { rewrite } from '../version-merge'

type Row = Record<string, unknown>
const isRow = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const rows = (v: unknown): Row[] => (Array.isArray(v) ? v.filter(isRow) : [])
const mine = (s: Row): Row => { const f = isRow(s.flags) ? s.flags[MAP_FLAG] : undefined; return isRow(f) ? f : {} }

interface Overwrite {
  plan: OverwritePlan
  /** 刚按新文件建好的那张（搬完就没有了）。 */
  fresh: string
  /** 这次写进去的来源记录编号。 */
  added: ReadonlySet<string>
}

/** 换一张图的内容。交回换完的地图块，和「换之前」按新层号写的那份（最后统一算断开了谁用）。 */
function overwriteScene(map: Row, before: Row, o: Overwrite): { map: Row; before: Row } {
  const { plan } = o, target = plan.target, scenes = rows(map.scenes)
  if (plan.blocked) throw new Error(plan.blocked)
  const old = scenes.find((s) => s._id === target), neu = scenes.find((s) => s._id === o.fresh)
  if (!old || !neu) throw new Error('要覆盖的地图不在了')
  const off = mismatch(neu, plan.incoming)
  if (off) throw new Error(`新建出来的图和预览里的不一样（${off}），没有覆盖`)
  const content = swapWhole(neu, [[o.fresh, target]]), stay = new Set(plan.kept.levels)
  const home = (id: string): string => plan.levels.get(id) ?? id
  const moveLevels = (x: Row): Row => ({
    ...x,
    ...(Array.isArray(x.levels) && x.levels.length ? { levels: [...new Set(x.levels.map((l) => home(String(l))))] } : {}),
    ...(typeof x.level === 'string' ? { level: home(x.level) } : {}),
  })
  const kept: Row = {}
  for (const c of SCENE_COLLECTIONS) {
    const ids = new Set(plan.kept.objects.filter((x) => x.collection === c).map((x) => x.id)), extra = rows(old[c]).filter((x) => ids.has(String(x._id))).map(moveLevels)
    if (extra.length) kept[c] = [...rows(content[c]), ...extra]
  }
  const { parent: _fresh, ...flags } = mine(content), up = mine(old).parent
  const next: Row = {
    ...content, ...kept, levels: [...rows(content.levels), ...rows(old.levels).filter((l) => stay.has(String(l._id))).map((l) => ({ ...l, _id: home(String(l._id)) }))], _id: target, name: old.name, folder: old.folder, sort: old.sort,
    flags: { ...(isRow(content.flags) ? content.flags : {}), [MAP_FLAG]: { ...flags, ...(up ? { parent: up } : {}) } },
  }
  // 新记录只改「挂在哪张图」：原场景号（part）可能和临时新图同号，不能跟着换
  // 手画图层、队伍位置：原来在换了号的层上的跟着换（来源的用途由 overwriteSources 换）
  const relevel = (x: Row): Row => (x.scene === target && typeof x.level === 'string' ? { ...x, level: home(x.level) } : x)
  const { sources, renamed } = overwriteSources(rows(map.sources).map((x) => (o.added.has(String(x.id)) ? { ...x, uses: rows(x.uses).map((u) => (u.scene === o.fresh ? { ...u, scene: target } : u)) } : x)), plan, o.added)
  // 指着楼层本身的笔记、关联一起换号（换号前后都按新号比，免得当成删掉了）
  const respot = <T,>(v: T): T => rekeySpots(v, (scene, field, id) => (scene === target && field === 'levels' && plan.levels.has(id) ? { scene, id: home(id) } : undefined))
  const out: Row = respot({
    ...map,
    // 刚建的新图下面接的图，改接到原来那张
    scenes: scenes.flatMap((s) => (s._id === o.fresh ? [] : s._id === target ? [next] : [swapWhole(s, [[o.fresh, target]])])).map((s) => (mine(s).parent === o.fresh ? { ...s, flags: { ...(s.flags as Row), [MAP_FLAG]: { ...mine(s), parent: target } } } : s)),
    sources,
    ...(map.layers ? { layers: swapWhole(rows(map.layers).map(relevel), [[o.fresh, target]]) } : {}),
    ...(map.positions ? { positions: swapWhole(rows(map.positions).map(relevel), [[o.fresh, target]]) } : {}),
  })
  return { map: rewrite(out, renamed) as Row, before: respot(before) }
}

export interface OverwriteBatch {
  items: ReadonlyArray<{ plan: OverwritePlan; fresh: string }>
  added: ReadonlySet<string>
  /** 只有新版里消失的物件上的笔记一起删（默认只断开）。 */
  withNotes?: boolean
  /** 预览里给用户看过的损失：实际断开的和它不一样就不写。 */
  loss: Pick<Loss, 'rels' | 'notes'>
}
/** 整批覆盖：每张图换一次内容，全部换完以后统一断开、统一删笔记（两张图共用的一篇，不看先后）。 */
export function overwriteAll(map: Row, b: OverwriteBatch): Row {
  if (new Set(b.items.map((x) => x.plan.target)).size !== b.items.length) throw new Error('这几份文件都要覆盖同一张图，请只留一份覆盖')
  const end = b.items.reduce((at, x) => overwriteScene(at.map, at.before, { ...x, added: b.added }), { map, before: map })
  const real = lossOf(end.before, end.map), say = (l: Pick<Loss, 'rels' | 'notes'>): string => JSON.stringify([l.rels, l.notes.map((n) => [n.note, n.page, n.elsewhere]).sort()])
  if (say(real) !== say(b.loss)) throw new Error('实际会断开的笔记和关联跟预览里的不一样，没有覆盖')
  return settleGone(end.before, end.map, { withNotes: b.withNotes })
}
