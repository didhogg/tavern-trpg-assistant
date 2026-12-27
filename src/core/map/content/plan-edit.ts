// 导入预览里用户调整放置计划（P8-F3 前端①，设计 P01 / M11）：拖文件到地图集 / 地图 / 层级、取消分配、建 / 改 / 删待建的地图集 / 地图 / 层级、
//   待建图改上级 / 换集 / 合成多层。纯函数：只交回新的 ImportPlan（内存临时计划，确认导入时 placePlan 一次落地），不碰存档。
//   放到哪里按格式定（home.ts sourceCan），不猜：图片 → 层级底图；数据 / 只保存 → 挂整张图或某一层；FVTT 场景 → 每个场景一张图；
//   UVTT → 一张图或待建图的一层；日志 → 笔记库。非法落点抛中文原因（界面原样提示），最终仍以 validatePlan 为准。
import { baseKey, baseSource, basesIn } from './bases'
import { endOf } from './relations'
import { uniqueName } from '../library/place'
import { atlasOfScene } from '../atlas'
import type { MapView } from '../data'
import { homeOf, sourceCan } from './home'
import type { ImportAnalysis } from './import'
import type { ImportPlan, PlanLevel, PlanMap, Ref } from './plan'

export type DropTarget =
  /** 拖到地图集：在这个集里新建顶层地图。 */
  | { kind: 'atlas'; atlas: Ref }
  /** 拖到一张图（已有或待建）：图片 = 加一层；数据 = 整张图都有；FVTT 场景 = 建成它的子图；UVTT = 待建图的一层。 */
  | { kind: 'map'; map: Ref }
  /** 拖到一层：图片 = 这层的底图；数据 = 只挂这一层。native = FVTT 场景自带层级（还没有计划层级时按它建一个临时层级）。 */
  | { kind: 'level'; map: Ref; level: Ref | { native: string; name: string }; /** 图片放到一张已有图的已有层级上当作什么（不给 = 底图）；目标层已有底图时界面默认「新版本」（B1-1）。 */ as?: 'base' | 'player' | 'version' }
  /** 进本战役笔记库。 */
  | { kind: 'notes' }

export type FileKind = 'image' | 'base' | 'data' | 'table' | 'fvtt' | 'uvtt' | 'journal'

const isKey = (r: Ref): r is { key: string } => 'key' in r
const same = (a: Ref | null | undefined, b: Ref | null | undefined): boolean => !!a && !!b && (isKey(a) ? isKey(b) && a.key === b.key : !isKey(b) && a.id === b.id)
const clone = (p: ImportPlan): ImportPlan => ({ atlases: [...p.atlases], maps: [...p.maps], levels: [...p.levels], puts: [...p.puts], ...(p.folders ? { folders: [...p.folders] } : {}), ...(p.attach ? { attach: p.attach.map((x) => ({ to: x.to, resources: [...x.resources] })) } : {}) })
const docName = (a: ImportAnalysis, id: string): string => a.docs.find((d) => d.id === id)?.name.replace(/\.[^.]+$/, '') ?? id

/** 下一个没用过的临时编号。 */
function nextKey(p: ImportPlan, kind: string): string {
  const used = new Set([...p.atlases, ...(p.folders ?? []), ...p.maps, ...p.levels].map((x) => x.key))
  for (let n = used.size + 1; ; n++) if (!used.has(`${kind}${n}`)) return `${kind}${n}`
}

/** 一份来源按格式算哪一类（拖到哪里能放由它定）。FVTT 冒险既有场景又有日志：场景另算，日志走笔记库开关。 */
export function fileKind(a: ImportAnalysis, source: string): FileKind {
  const d = a.docs.find((x) => x.id === source)
  const can = d ? sourceCan(a, d) : {}
  if (can.image) return 'image'
  if (can.base) return 'base'
  if (can.scene) return d!.reader === 'fvtt' ? 'fvtt' : 'uvtt'
  if (can.article) return 'journal'
  if (can.table && !a.loaded[source]!.items.some((i) => i.what === 'thing' && homeOf(i) === 'feature')) return 'table'
  return 'data'
}

/** 待建图所在的地图集（已有的图看视图里的归属）。 */
function atlasOfMap(p: ImportPlan, view: MapView, map: Ref): Ref | null {
  if (isKey(map)) return p.maps.find((m) => m.key === map.key)?.atlas ?? null
  const s = view.scenes.find((x) => x._id === map.id)
  const at = s ? atlasOfScene(view, s) : null
  return at ? { id: at } : null
}

/** bases 变空就去掉这个字段（空数组不当「有底图」）。 */
const withBases = (l: PlanLevel, bases: string[]): PlanLevel => { const { bases: _drop, ...rest } = l; return bases.length ? { ...rest, bases } : rest }

/** 把一份来源从计划里拿掉（它建出的待建图 / 层级一起删；腾空了的待建层级 / 图跟着删，不留空的）。日志开关不动。 */
export function unassign(plan: ImportPlan, source: string, keepNotes = true): ImportPlan {
  const p = clone(plan)
  const gone = new Set(p.maps.filter((m) => m.fvtt?.source === source).map((m) => m.key))
  const touched = new Set<string>()
  for (const put of p.puts) if (put.source === source && put.as === 'data') { if (put.level && isKey(put.level)) touched.add(`L${put.level.key}`); if (isKey(put.map)) touched.add(`M${put.map.key}`) }
  const has = (l: PlanLevel): boolean => !!l.bases?.some((b) => baseSource(b) === source)
  for (const l of p.levels) if (l.base === source || l.uvtt === source || has(l)) { touched.add(`L${l.key}`); if (isKey(l.map)) touched.add(`M${l.map.key}`) }
  p.puts = p.puts.filter((x) => x.source !== source || (keepNotes && x.as === 'notes'))
  p.levels = p.levels.map((l) => (l.base === source ? { ...l, base: undefined } : has(l) ? withBases(l, l.bases!.filter((x) => baseSource(x) !== source)) : l)).filter((l) => l.uvtt !== source)
  // 它自己被拿掉：交给它的资源回到「没有归属」；它自己是被随附的资源：从那份来源里去掉
  if (p.attach) p.attach = p.attach.filter((x) => x.to !== source).map((x) => ({ ...x, resources: x.resources.filter((r) => r !== source) })).filter((x) => x.resources.length)
  if (!p.attach?.length) delete p.attach
  return removeMaps(prune(p, touched), gone)
}

/** 删掉这些待建图（层级、挂在上面的数据一起去掉；它们的下级挂到它的上级）。 */
function removeMaps(p: ImportPlan, keys: Set<string>): ImportPlan {
  if (!keys.size) return p
  const parentOf = new Map(p.maps.map((m) => [m.key, m.parent]))
  const lift = (r: Ref | null): Ref | null => { let cur = r; while (cur && isKey(cur) && keys.has(cur.key)) cur = parentOf.get(cur.key) ?? null; return cur }
  const levelKeys = new Set(p.levels.filter((l) => isKey(l.map) && keys.has(l.map.key)).map((l) => l.key))
  p.maps = p.maps.filter((m) => !keys.has(m.key)).map((m) => ({ ...m, parent: lift(m.parent) }))
  p.levels = p.levels.filter((l) => !levelKeys.has(l.key))
  p.puts = p.puts.flatMap((x) => (x.as === 'notes' || !x.map || !(isKey(x.map) && keys.has(x.map.key)) ? [x] : x.as === 'table' ? [{ ...x, map: null }] : []))
  return dropEmpty(p)
}
/** 没有图的待建地图集、待建文件夹去掉（文件夹里还有装着图的下级 = 留着）。 */
function dropEmpty(p: ImportPlan): ImportPlan {
  p.atlases = p.atlases.filter((at) => p.maps.some((m) => isKey(m.atlas) && m.atlas.key === at.key))
  if (p.folders) {
    const used = new Set<string>()
    for (const m of p.maps) for (let f: Ref | null | undefined = m.folder; f && isKey(f) && !used.has(f.key);) { const k: string = f.key; used.add(k); f = p.folders.find((x) => x.key === k)?.parent }
    p.folders = p.folders.filter((f) => used.has(f.key))
    if (!p.folders.length) delete p.folders
  }
  return p
}

/** 被腾空的待建层级 / 地图（没有底图、UVTT、场景层级、数据）删掉；用户自己新建的空图不在 touched 里，不动。 */
function prune(p: ImportPlan, touched: Set<string>): ImportPlan {
  const hasData = (level: string) => p.puts.some((x) => x.as === 'data' && x.level && isKey(x.level) && x.level.key === level)
  p.levels = p.levels.filter((l) => !touched.has(`L${l.key}`) || !!(l.base || l.uvtt || l.native || l.bases?.length) || hasData(l.key))
  const empty = new Set(p.maps.filter((m) => touched.has(`M${m.key}`) && !m.fvtt && !p.levels.some((l) => isKey(l.map) && l.map.key === m.key) && !p.puts.some((x) => x.as === 'data' && isKey(x.map) && x.map.key === m.key)).map((m) => m.key))
  return removeMaps(p, empty)
}

/** FVTT 场景自带的层级（预览里给待建的 FVTT 图画出来；数据拖上去时才按它建临时层级）。 */
export function nativeLevels(a: ImportAnalysis, m: PlanMap): Array<{ native: string; name: string }> {
  if (!m.fvtt) return []
  return (a.vtt[m.fvtt.source]?.scenes.find((s) => s.id === m.fvtt!.scene)?.levels ?? []).map((l) => ({ native: l.id, name: l.name }))
}

/** 把一份来源放到 target（先拿掉它原来的位置）。非法落点抛错，原因写成人话。 */
export function assign(a: ImportAnalysis, plan: ImportPlan, view: MapView, source: string, target: DropTarget): ImportPlan {
  const kind = fileKind(a, source)
  if (kind === 'journal') {
    if (target.kind !== 'notes') throw new Error('日志是独立的笔记，只能放进笔记库')
    return setNotes(plan, source, true)
  }
  if (target.kind === 'notes') {
    if (!a.docs.some((d) => d.id === source && sourceCan(a, d).article)) throw new Error('这份文件里没有日志，不能放进笔记库')
    return setNotes(plan, source, true)
  }
  if ((target.kind === 'map' || target.kind === 'level') && (isKey(target.map) ? !plan.maps.some((m) => m.key === (target.map as { key: string }).key) : !view.scenes.some((x) => x._id === (target.map as { id: string }).id))) throw new Error('目标地图不存在')
  if (target.kind === 'atlas' && (isKey(target.atlas) ? !plan.atlases.some((x) => x.key === (target.atlas as { key: string }).key) : false)) throw new Error('目标地图集不存在')
  const p = unassign(plan, source)
  const name = docName(a, source)
  const newMap = (atlas: Ref, parent: Ref | null, nm: string, extra: Partial<PlanMap> = {}): { key: string } => { const k = nextKey(p, 'map'); p.maps.push({ key: k, name: nm, atlas, parent, ...extra }); return { key: k } }
  const newLevel = (map: Ref, nm: string, extra: Partial<PlanLevel> = {}): { key: string } => { const k = nextKey(p, 'level'); p.levels.push({ key: k, map, name: nm, ...extra }); return { key: k } }
  const placeAt = (t: DropTarget): { atlas: Ref; parent: Ref | null } => {
    if (t.kind === 'atlas') return { atlas: t.atlas, parent: null }
    const at = t.kind === 'map' || t.kind === 'level' ? atlasOfMap(p, view, t.map) : null
    if (!at) throw new Error('目标地图不在任何地图集里')
    return { atlas: at, parent: t.kind === 'map' ? t.map : null }
  }
  const levelRef = (t: Extract<DropTarget, { kind: 'level' }>): Ref => {
    if (!('native' in t.level)) return t.level
    const native = t.level.native
    const have = p.levels.find((l) => same(l.map, t.map) && l.native === native)
    return have ? { key: have.key } : newLevel(t.map, t.level.name, { native })
  }
  if (kind === 'fvtt') {
    if (target.kind === 'level') throw new Error('FVTT 场景本身就是一整张图，只能放进地图集或作为某张图的子图')
    const at = placeAt(target)
    for (const sc of a.vtt[source]?.scenes ?? []) newMap(at.atlas, at.parent, sc.name, { fvtt: { source, scene: sc.id } })
    return p
  }
  if (kind === 'uvtt') {
    if (target.kind === 'atlas') { const m = newMap(target.atlas, null, name); newLevel(m, name, { uvtt: source }); return p }
    if (target.kind === 'map' && isKey(target.map)) {
      const m = p.maps.find((x) => x.key === (target.map as { key: string }).key)
      if (m?.fvtt) throw new Error('UVTT 不能并进 FVTT 场景')
      // UVTT 一起建成场景：排在这张图其他层级前面
      const k = nextKey(p, 'level')
      const at = p.levels.findIndex((l) => same(l.map, target.map) && !l.uvtt)
      const lv: PlanLevel = { key: k, map: target.map, name, uvtt: source }
      if (at < 0) p.levels.push(lv); else p.levels.splice(at, 0, lv)
      return p
    }
    throw new Error('UVTT 只能新建成一张图，或作为新建地图的一层（不能并进已有的图或某一层）')
  }
  if (kind === 'base') {
    const first = baseKey(source, basesIn(a.loaded[source]?.items ?? [])[0]?.key, a.loaded[source]?.items ?? [])
    // 瓦片 / 视频底图：放到地图集 = 新建一张图；放到图 = 加一层；放到一层 = 加进这一层的底图（≥2 份 = 合成一层）
    if (target.kind === 'atlas') { const m = newMap(target.atlas, null, name); newLevel(m, name, { bases: [first] }); return p }
    if (target.kind === 'map') {
      if (isKey(target.map) && p.maps.find((m) => m.key === (target.map as { key: string }).key)?.fvtt) throw new Error('FVTT 场景的层级是它自己带的，不能再加底图层')
      newLevel(target.map, name, { bases: [first] }); return p
    }
    const lv = levelRef(target)
    if (isKey(lv)) {
      const l = p.levels.find((x) => x.key === lv.key)!
      if (l.uvtt) throw new Error(`「${l.name}」是 UVTT 建出的层，瓦片 / 视频底图请放成新的一层`)
      if (l.native) throw new Error('FVTT 场景自带层级的底图跟着场景来，不能换')
      p.levels = p.levels.map((x) => (x.key === lv.key ? { ...x, bases: [...(x.bases ?? []), first] } : x))
      return p
    }
    if (isKey(target.map)) throw new Error('目标层级不在这张图上')
    p.puts.push({ source, as: 'base', map: target.map, level: { id: lv.id }, ...(endOf(first).item !== undefined ? { item: endOf(first).item! } : {}) })
    return p
  }
  if (kind === 'image') {
    if (target.kind === 'atlas') { const m = newMap(target.atlas, null, name); newLevel(m, name, { base: source }); return p }
    if (target.kind === 'map') {
      if (isKey(target.map) && p.maps.find((m) => m.key === (target.map as { key: string }).key)?.fvtt) throw new Error('FVTT 场景的层级是它自己带的，不能再加图片层；可以拖到场景的某一层上当底图')
      newLevel(target.map, name, { base: source }); return p
    }
    const lv = levelRef(target)
    if (isKey(lv)) {
      const l = p.levels.find((x) => x.key === lv.key)!
      if (target.as === 'player' || target.as === 'version') { p.puts.push({ source, as: 'extra', kind: target.as, map: target.map, level: { key: lv.key } }); return p }
      if (l.uvtt || l.base) throw new Error(`「${l.name}」已经有底图了，拖到地图上会加成新的一层`)
      if (l.native) throw new Error('FVTT 场景自带层级的底图跟着场景来，不能换')
      p.levels = p.levels.map((x) => (x.key === lv.key ? { ...x, base: source } : x))
      return p
    }
    if (isKey(target.map)) throw new Error('目标层级不在这张图上')
    if (target.as === 'player' || target.as === 'version') { p.puts.push({ source, as: 'extra', kind: target.as, map: { id: target.map.id }, level: { id: lv.id } }); return p }
    if (p.puts.some((x) => x.as === 'base' && x.map.id === (target.map as { id: string }).id && x.level.id === lv.id)) throw new Error('这一层已经安排了别的底图')
    p.puts.push({ source, as: 'base', map: target.map, level: { id: lv.id } })
    return p
  }
  // 表：放到图上 = 跟着那张图；放到地图集 = 独立的表，不为它建地图
  if (kind === 'table') { p.puts.push({ source, as: 'table', map: target.kind === 'atlas' ? null : target.map }); return dropEmpty(p) }
  // 数据 / 只保存的原件
  if (target.kind === 'atlas') { const m = newMap(target.atlas, null, name); p.puts.push({ source, as: 'data', map: m, level: null }); return p }
  if (target.kind === 'map') { p.puts.push({ source, as: 'data', map: target.map, level: null }); return p }
  p.puts.push({ source, as: 'data', map: target.map, level: levelRef(target) })
  return p
}

/** 日志进 / 不进笔记库（勾选框）。 */
export function setNotes(plan: ImportPlan, source: string, on: boolean): ImportPlan {
  const p = clone(plan)
  p.puts = p.puts.filter((x) => !(x.source === source && x.as === 'notes'))
  if (on) p.puts.push({ source, as: 'notes' })
  return p
}

export function addAtlas(plan: ImportPlan, name: string): { plan: ImportPlan; key: string } {
  const p = clone(plan); const key = nextKey(p, 'atlas'); p.atlases.push({ key, name: name.trim() || '新地图集' }); return { plan: p, key }
}
/** 新建一张空的待建图（之后往里拖文件；空着确认会被校验拦下）。 */
export function addMap(plan: ImportPlan, atlas: Ref, parent: Ref | null, name: string): { plan: ImportPlan; key: string } {
  const p = clone(plan); const key = nextKey(p, 'map'); p.maps.push({ key, name: name.trim() || '新地图', atlas, parent }); return { plan: p, key }
}
export function addLevel(plan: ImportPlan, map: Ref, name: string): { plan: ImportPlan; key: string } {
  const p = clone(plan)
  if (isKey(map) && p.maps.find((m) => m.key === map.key)?.fvtt) throw new Error('FVTT 场景的层级是它自己带的')
  const key = nextKey(p, 'level'); p.levels.push({ key, map, name: name.trim() || '新的一层' }); return { plan: p, key }
}
export function rename(plan: ImportPlan, key: string, name: string): ImportPlan {
  const n = name.trim()
  if (!n) return plan
  const p = clone(plan)
  p.atlases = p.atlases.map((x) => (x.key === key ? { ...x, name: n } : x))
  p.maps = p.maps.map((x) => (x.key === key ? { ...x, name: n } : x))
  p.levels = p.levels.map((x) => (x.key === key ? { ...x, name: n } : x))
  return p
}
/** 删掉待建的地图集 / 地图 / 层级：里面的文件回到「未分配」。 */
export function removePending(plan: ImportPlan, key: string): ImportPlan {
  let p = clone(plan)
  if (p.levels.some((l) => l.key === key)) {
    p.levels = p.levels.filter((l) => l.key !== key)
    p.puts = p.puts.filter((x) => !(x.as === 'data' && x.level && isKey(x.level) && x.level.key === key))
    return p
  }
  if (p.atlases.some((x) => x.key === key)) {
    const maps = new Set(p.maps.filter((m) => isKey(m.atlas) && m.atlas.key === key).map((m) => m.key))
    p = removeMaps(p, maps)
    p.atlases = p.atlases.filter((x) => x.key !== key)
    return p
  }
  return removeMaps(p, new Set([key]))
}
/** 层级上下挪（只在同一张图里）。dir = -1 往前（下面的楼层）/ +1 往后。 */
export function moveLevelOrder(plan: ImportPlan, key: string, dir: -1 | 1): ImportPlan {
  const p = clone(plan)
  const i = p.levels.findIndex((l) => l.key === key)
  if (i < 0) return plan
  const mine = p.levels.map((l, j) => [l, j] as const).filter(([l]) => same(l.map, p.levels[i]!.map)).map(([, j]) => j)
  const at = mine.indexOf(i), j = mine[at + dir]
  if (j === undefined) return plan
  ;[p.levels[i], p.levels[j]] = [p.levels[j]!, p.levels[i]!]
  return p
}

/** 换地图集：原来的文件夹不在新集里，去掉。 */
function moveTo(m: PlanMap, atlas: Ref): PlanMap { if (same(m.atlas, atlas)) return m; const { folder: _f, ...rest } = m; return { ...rest, atlas } }

/** 待建图的下级（含自己）。 */
const subtreeKeys = (p: ImportPlan, key: string): Set<string> => {
  const out = new Set([key])
  for (let grew = true; grew;) { grew = false; for (const m of p.maps) if (!out.has(m.key) && m.parent && isKey(m.parent) && out.has(m.parent.key)) { out.add(m.key); grew = true } }
  return out
}

/** 待建图改上级（parent = null：所在地图集的顶层）。跨集 = 连同下级一起换集。不能挂到自己或自己的下级下面。 */
export function setPendingParent(plan: ImportPlan, view: MapView, key: string, parent: Ref | null, atlas?: Ref): ImportPlan {
  const p = clone(plan)
  const m = p.maps.find((x) => x.key === key)
  if (!m) throw new Error('只有这次新建的地图能在这里改上级')
  const sub = subtreeKeys(p, key)
  if (parent && isKey(parent) && sub.has(parent.key)) throw new Error('不能挂到自己或自己的下级下面')
  const to = parent ? atlasOfMap(p, view, parent) : atlas ?? m.atlas
  if (!to) throw new Error('目标地图不在任何地图集里')
  p.maps = p.maps.map((x) => (x.key === key ? { ...moveTo(x, to), parent } : sub.has(x.key) ? moveTo(x, to) : x))
  return dropEmpty(p)
}

/** 待建图合进另一张图（已有或待建）当它的层级：图片层 / 空层照搬，数据跟着走，下级挂到目标图下。FVTT 场景、UVTT 层不能合。 */
export function mergePending(plan: ImportPlan, view: MapView, key: string, into: Ref): ImportPlan {
  const p = clone(plan)
  const m = p.maps.find((x) => x.key === key)
  if (!m) throw new Error('只有这次新建的地图能合成别的图的层级')
  if (same({ key }, into)) throw new Error('不能合进它自己')
  if (m.fvtt) throw new Error('FVTT 场景是一整张图，不能合成别的图的一层')
  if (isKey(into) && p.maps.find((x) => x.key === into.key)?.fvtt) throw new Error('不能合进 FVTT 场景')
  if (isKey(into) && subtreeKeys(p, key).has(into.key)) throw new Error('不能合进自己的下级')
  const mine = p.levels.filter((l) => same(l.map, { key }))
  if (mine.some((l) => l.uvtt)) throw new Error('UVTT 建出的层不能合进别的图（UVTT 要单独建成场景）')
  const toAtlas = atlasOfMap(p, view, into)
  if (!toAtlas) throw new Error('目标地图不在任何地图集里')
  // 整张图都有的数据：合进去后只属于原来那一层（只有一层时）；多层的图整图数据挂到目标图整张
  const whole = p.puts.filter((x) => x.as === 'data' && same(x.map, { key }) && !x.level)
  p.levels = p.levels.map((l) => (same(l.map, { key }) ? { ...l, map: into } : l))
  p.puts = p.puts.map((x) => (x.as === 'data' && same(x.map, { key }) ? { ...x, map: into, level: x.level ?? (mine.length === 1 ? { key: mine[0]!.key } : null) } : x.as === 'table' && same(x.map, { key }) ? { ...x, map: into } : x))
  if (!mine.length && !whole.length) throw new Error('这张图是空的，没有可以合进去的层级')
  p.maps = p.maps.filter((x) => x.key !== key).map((x) => (x.parent && same(x.parent, { key }) ? { ...moveTo(x, toAtlas), parent: into } : x))
  return dropEmpty(p)
}

/**
 * 同一集同一上级下重名的图自动改名「名（2）」「名（3）」（设计 §5.4 M3，页签③④ 共用一条规则；页签②手动新建仍由界面拦重名）。
 * view = 本战役现有的地图段（图在子文件夹里也按它所属的地图集算）；批里先后落的同名图也互相算。纯函数，不改传进来的计划。
 */
export function uniqueMapNames(plan: ImportPlan, view: MapView): ImportPlan {
  const refKey = (r: Ref | null): string => (r === null ? '' : 'key' in r ? `k:${r.key}` : `i:${r.id}`)
  const parentOfScene = (s: { flags?: unknown }): string | null => { const f = (s.flags as Record<string, { parent?: unknown }> | undefined)?.['trpg-assistant']; return typeof f?.parent === 'string' && f.parent ? f.parent : null }
  const taken = new Map<string, Set<string>>()
  for (const s of view.scenes) { const k = `i:${atlasOfScene(view, s) ?? ''}|${parentOfScene(s) ? `i:${parentOfScene(s)}` : ''}`; taken.set(k, (taken.get(k) ?? new Set()).add(s.name.trim())) }
  const maps = plan.maps.map((m) => {
    const k = `${refKey(m.atlas)}|${refKey(m.parent)}`
    const set = taken.get(k) ?? new Set<string>()
    const name = uniqueName(m.name.trim() || '新地图', set)
    set.add(name); taken.set(k, set)
    return name === m.name ? m : { ...m, name }
  })
  return { ...plan, maps }
}

// ───────── 底图组合（同一层几份瓦片 / 视频底图）与随附资源 ─────────

/** 合成一层：把同一张待建图里这几层的底图并进第一层（顺序 = 重叠时谁在上，下标 0 在最上面），其余的层去掉。只有瓦片 / 视频底图能合。 */
export function combineLevels(plan: ImportPlan, keys: readonly string[]): ImportPlan {
  if (keys.length < 2) return plan
  const p = clone(plan)
  const mine = keys.map((k) => p.levels.find((l) => l.key === k))
  if (mine.some((l) => !l)) throw new Error('要合成的层级不在这份计划里')
  const levels = mine as PlanLevel[]
  if (levels.some((l) => !l.bases?.length)) throw new Error('只有瓦片或视频底图能合成一层')
  if (levels.some((l) => !same(l.map, levels[0]!.map))) throw new Error('只能合并同一张图里的层级')
  const head = levels[0]!
  const all = levels.flatMap((l) => l.bases!)
  p.levels = p.levels.filter((l) => !keys.includes(l.key) || l.key === head.key).map((l) => (l.key === head.key ? { ...l, bases: all } : l))
  // 挂在被合并掉的那些层上的数据，改挂合成后的这一层
  p.puts = p.puts.map((x) => (x.as === 'data' && x.level && isKey(x.level) && keys.includes(x.level.key) ? { ...x, level: { key: head.key } } : x))
  return p
}

/** 拆开：一层里 ≥2 份底图，第一份留在原层，其余每份各放一层（名字取它自己的文件名）。 */
export function splitLevel(a: ImportAnalysis, plan: ImportPlan, key: string): ImportPlan {
  const p = clone(plan)
  const l = p.levels.find((x) => x.key === key)
  if (!l?.bases || l.bases.length < 2) return plan
  const [first, ...rest] = l.bases
  const at = p.levels.indexOf(l)
  const added: PlanLevel[] = []
  for (const src of rest) { const k = nextKey({ ...p, levels: [...p.levels, ...added] }, 'level'); added.push({ key: k, map: l.map, name: docName(a, baseSource(src)), bases: [src] }) }
  // 层名还是文件名（没改过）= 跟着留下的那份改回它自己的名字；用户改过的名字不动
  const auto = l.bases.some((b) => docName(a, baseSource(b)) === l.name)
  p.levels.splice(at, 1, { ...l, ...(auto ? { name: docName(a, baseSource(first!)) } : {}), bases: [first!] }, ...added)
  return p
}

/** 重叠时谁在上：同一层里把一份底图往上（-1）或往下（+1）挪一格。 */
export function moveBase(plan: ImportPlan, key: string, source: string, dir: -1 | 1): ImportPlan {
  const p = clone(plan)
  const l = p.levels.find((x) => x.key === key)
  const i = l?.bases?.indexOf(source) ?? -1
  if (!l?.bases || i < 0) return plan
  const j = i + dir
  if (j < 0 || j >= l.bases.length) return plan
  const next = [...l.bases];
  [next[i], next[j]] = [next[j]!, next[i]!]
  p.levels = p.levels.map((x) => (x.key === key ? { ...x, bases: next } : x))
  return p
}

/** 把一些来源当资源随附给另一份来源（图标目录等）。一份资源可以随附给几份；重复加不会重复记。 */
export function attachResources(plan: ImportPlan, to: string, resources: readonly string[]): ImportPlan {
  const p = clone(plan)
  const list = p.attach ?? []
  const at = list.find((x) => x.to === to)
  const merged = [...new Set([...(at?.resources ?? []), ...resources])]
  p.attach = at ? list.map((x) => (x.to === to ? { to, resources: merged } : x)) : [...list, { to, resources: merged }]
  return p
}
/** 取消随附：这份资源不再交给那份来源。 */
export function detachResource(plan: ImportPlan, to: string, resource: string): ImportPlan {
  const p = clone(plan)
  p.attach = (p.attach ?? []).map((x) => (x.to === to ? { ...x, resources: x.resources.filter((r) => r !== resource) } : x)).filter((x) => x.resources.length)
  if (!p.attach.length) delete p.attach
  return p
}
/** 随附给整张图：交给这张图上目前放着的每一份数据（文件只存一份，每份数据的原件表里都有它）。这张图上没有数据 = 抛错。 */
export function attachToMap(plan: ImportPlan, map: Ref, resources: readonly string[]): ImportPlan {
  const hosts = [...new Set(plan.puts.flatMap((x) => (x.as === 'data' && same(x.map, map) ? [x.source] : [])))]
  if (!hosts.length) throw new Error('这张图上还没有放数据，资源没有可以随附的对象')
  return hosts.reduce((acc, h) => attachResources(acc, h, resources), plan)
}

/** 重叠时谁在上：按给定的顺序整个重排同一层里的底图（下标 0 在最上面）。给的必须正好是这一层现有的那几份。 */
export function reorderBases(plan: ImportPlan, key: string, order: readonly string[]): ImportPlan {
  const l = plan.levels.find((x) => x.key === key)
  if (!l?.bases || order.length !== l.bases.length || !order.every((s) => l.bases!.includes(s)) || new Set(order).size !== order.length) throw new Error('排序里的底图和这一层现有的对不上')
  const p = clone(plan)
  p.levels = p.levels.map((x) => (x.key === key ? { ...x, bases: [...order] } : x))
  return p
}

/**
 * 放进已有图的某一层：那一层还没有底图（empty）时，这批里新建层上的瓦片 / 链接底图直接放到那一层，不另加一层。
 * 好几个新层都有底图 = 分不清，照旧各加一层。挂在被并掉那层上的数据改挂到那一层。
 */
export function basesInto(plan: ImportPlan, scene: string, level: string, empty: boolean): ImportPlan {
  const mine = plan.levels.filter((l) => !isKey(l.map) && l.map.id === scene && l.bases?.length && !l.base && !l.uvtt)
  if (!empty || mine.length !== 1 || plan.puts.some((x) => x.as === 'base' && x.level.id === level)) return plan
  const l = mine[0]!, several = l.bases!.length > 1
  if (l.backups?.length) return plan
  const puts = l.bases!.map((b, i) => ({ source: baseSource(b), as: 'base' as const, map: { id: scene }, level: { id: level }, ...(endOf(b).item !== undefined ? { item: endOf(b).item! } : {}), ...(several ? { order: i } : {}) }))
  return { ...plan, levels: plan.levels.filter((x) => x !== l), puts: [...puts, ...plan.puts.map((x) => (x.as === 'data' && x.level && isKey(x.level) && x.level.key === l.key ? { ...x, level: { id: level } } : x))] }
}

/**
 * 换了挑图的勾选、计划重排以后，把用户在预览里改过的带过来：待建图的名字、上级，已经导过的图怎么办。
 * 按「哪份来源的哪个场景」认同一张图（临时编号每次都是新的）；上级那张这次没挑 = 用重排出来的。
 */
export function carryEdits(before: ImportPlan, next: ImportPlan): ImportPlan {
  const of = (m: ImportPlan['maps'][number]): string => (m.fvtt ? `${m.fvtt.source}|${m.fvtt.scene}` : '')
  const old = new Map(before.maps.flatMap((m) => (of(m) ? [[of(m), m] as const] : []))), idOf = new Map(next.maps.flatMap((m) => (of(m) ? [[of(m), m.key] as const] : [])))
  const keyIn = (k: string): string | undefined => { const m = before.maps.find((x) => x.key === k); return m ? idOf.get(of(m)) : undefined }
  const maps = next.maps.map((m) => {
    const was = old.get(of(m))
    if (!was) return m
    const parent = was.parent && 'key' in was.parent ? (keyIn(was.parent.key) ? { key: keyIn(was.parent.key)! } : m.parent) : was.parent
    return { ...m, name: was.name, parent }
  })
  const vtt = before.vtt && Object.fromEntries(Object.entries(before.vtt).flatMap(([k, v]) => { const to = keyIn(k); return to ? [[to, v] as const] : [] }))
  return { ...next, maps, ...(vtt ? { vtt } : {}) }
}
