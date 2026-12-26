// 文件放在哪里（P8-4 4B，设计 B0–B1）：地图设置「文件与数据」里一行文件的五个动作的后端——全是纯函数，输入存档里的原样地图块，交回新的地图块。
//   规则 8（12-19 修订）：能放、能挪、能换，也能删。文件字节由全插件统一回收入口清，这里只改存档里的放置关系。
//     移到其他位置   这里不放了，改放到别处（同一份文件，位置变了）
//     同时放到其他位置   这里照旧，别处也放一份（共用同一份文件，改一处两处都变）
//     只从这一层移除   同一份数据还放在别处时，这里不再显示、别处照常（撤销靠写入前的快照）
//     删除   从本战役删掉这份数据（它放过的每一处、修改一起走）
//   一行文件有五种来路（和 content/catalog.ts 的键对得上）：
//     source:<来源>:<用途键>   导入来的文件在一张图（一层）上的一处用途（数据 / 底图）
//     layer:<图层>             旧导入 / 手画：图层直接存在存档里，只属于一张图
//     base:<层>                层级自己存的底图（没有来源记录）
//     version:<层>:<版本>      层级的非第一个版本的底图
//     player:<层>[:<版本>]     玩家版
//   图层编号里带着「哪个来源、哪张图、哪一层」，所以数据换了位置，地图块里所有写着旧编号的地方（相关地点、笔记正文里的链接…）一起换成新编号（同搬层）。
//   只算不写：`*Facts` / `*Blocker` 给确认窗用，和真正写的是同一份计算。
import { backgroundOf, mapBlockOf, MAP_FLAG, pluginFlags, playerImageOf, type LevelData, type SceneData } from './data'
import { currentVersionOf, addVersion, removeVersion, versionBlocker, versionNameFromFile, versionsOf } from './versions'
import { replaceScene } from './ops'
import { layerPrefix, rewrite } from './level-move'
import { patchSource, putSources, readSources, useKeyOf, type SourceDoc } from './sources/records'
import { docId } from './ids'
import { notesWithTable } from './note-table'
import type { SourceUse } from './sources/types'
import { deleteLayer } from './content/write'
import { scaleGeoref, readGeoref } from './georef'

type Doc = Record<string, unknown>
const isObject = (v: unknown): v is Doc => !!v && typeof v === 'object' && !Array.isArray(v)
const idOf = (v: unknown): string | null => (isObject(v) && typeof v._id === 'string' ? v._id : null)

/** 一处位置：整张图共用（level = null）或某一层。 */
export interface Place { scene: string; level: string | null }
/** 图片文件放到目标上当作什么：底图（有底图 = 换成这张）/ 玩家版 / 新版本 / 新楼层。数据文件固定「data」。 */
export type PutAs = 'data' | 'base' | 'player' | 'version' | 'level'
export interface PutTarget extends Place { as: PutAs }

export type FileRef =
  | { kind: 'source'; source: string; use: string; /** 这份文件里的哪一张底图（只有一张 = 没有）。 */ item?: string }
  | { kind: 'layer'; layer: string }
  | { kind: 'base'; level: string }
  | { kind: 'version'; level: string; version: string }
  | { kind: 'player'; level: string; version?: string }

/** 目录里一行的键 → 这行指的文件（认不出 = null）。 */
export function fileRefOf(key: string): FileRef | null {
  const part = key.split(':')
  if (part[0] === 'source' && part.length >= 3) { const rest = part.slice(2).join(':'), i = rest.indexOf('#'); return { kind: 'source', source: part[1]!, use: i < 0 ? rest : rest.slice(0, i), ...(i < 0 ? {} : { item: rest.slice(i + 1) }) } }
  if (part[0] === 'layer' && part.length >= 2) return { kind: 'layer', layer: part.slice(1).join(':') }
  if (part[0] === 'base' && part.length === 2) return { kind: 'base', level: part[1]! }
  if (part[0] === 'version' && part.length === 3) return { kind: 'version', level: part[1]!, version: part[2]! }
  if (part[0] === 'player' && (part.length === 2 || part.length === 3)) return { kind: 'player', level: part[1]!, ...(part[2] ? { version: part[2] } : {}) }
  return null
}

const scenesOf = (raw: unknown): Doc[] => mapBlockOf(raw).block.scenes.filter(isObject)
const sceneIn = (raw: unknown, id: string): Doc | null => scenesOf(raw).find((s) => idOf(s) === id) ?? null
const levelsIn = (s: Doc | null): Doc[] => (s && Array.isArray(s.levels) ? s.levels.filter(isObject) : [])
const levelIn = (s: Doc | null, id: string): Doc | null => levelsIn(s).find((l) => idOf(l) === id) ?? null
const asLevel = (l: Doc): LevelData => l as unknown as LevelData
const withLevel = (s: Doc, levelId: string, next: Doc): Doc => ({ ...s, levels: levelsIn(s).map((l) => (idOf(l) === levelId ? next : l)) })
const withLevelFlags = (l: Doc, patch: Doc): Doc => {
  const flags = isObject(l.flags) ? l.flags : {}
  const mine: Doc = { ...(isObject(flags[MAP_FLAG]) ? flags[MAP_FLAG] as Doc : {}) }
  for (const [k, v] of Object.entries(patch)) { if (v === undefined) delete mine[k]; else mine[k] = v }
  return { ...l, flags: { ...flags, [MAP_FLAG]: mine } }
}
const nameOf = (s: Doc | null): string => (s && typeof s.name === 'string' ? s.name : '')
const sourcesIn = (raw: unknown): SourceDoc[] => readSources(raw).sources
const sourceIn = (raw: unknown, id: string): SourceDoc | null => sourcesIn(raw).find((s) => s.id === id) ?? null
/** 这份来源的依赖文件（工程引用的数据文件各有一条跟着走的记录，它们的数据用途和工程的一样）。 */
const childrenOf = (raw: unknown, id: string): SourceDoc[] => sourcesIn(raw).filter((s) => s.parent === id)

/** 一处位置的中文说法（确认窗用）：「深水城 · 二层」「深水城（整图共用）」。 */
export function placeText(raw: unknown, p: Place): string {
  const s = sceneIn(raw, p.scene)
  if (!s) return '（找不到的地图）'
  if (!p.level) return `${nameOf(s)}（整图共用）`
  const l = levelIn(s, p.level)
  return `${nameOf(s)} · ${l && typeof l.name === 'string' && l.name ? l.name : '（未命名的层）'}`
}

// ───────── 来路一：来源记录的一处用途 ─────────

export interface FileFacts {
  /** 这份文件在别的地方还用在哪（不含这一处）。 */
  others: Place[]
  /** 同一份数据还放在哪些地方（不含这一处，不分当作什么）：「删除」会把这些位置一起删。 */
  everywhere: Place[]
  /** 这是不是它最后一处（移除后整条来源记录去掉）。 */
  last: boolean
  /** 你对这份文件里的对象改过几个（含删掉的；修改记在来源上，各处共用）。 */
  edited: number
  /** 里面的表被哪几篇笔记放着：删以前列出来。 */
  notes?: Array<{ note: string; name: string; page: string }>
}

/** 来源这一处用途的事实：别的用到哪、是不是最后一处、改过几个对象。找不到 = null。 */
export function sourceFacts(raw: unknown, ref: { source: string; use: string }): (FileFacts & { as: SourceUse['as'] }) | null {
  const s = sourceIn(raw, ref.source)
  const here = s?.uses.find((u) => useKeyOf(u) === ref.use)
  if (!s || !here) return null
  const others = s.uses.filter((u) => u !== here && u.as === here.as && u.scene).map((u) => ({ scene: u.scene!, level: u.level ?? null }))
  const edits = Object.values(s.edits ?? {})
  const everywhere = s.uses.filter((u) => u !== here && u.scene).map((u) => ({ scene: u.scene!, level: u.level ?? null }))
  return { as: here.as, others, everywhere, last: everywhere.length === 0 && s.uses.filter((u) => u !== here).length === 0, edited: edits.length, ...(s.uses.some((u) => u.as === 'table') ? { notes: notesWithTable(isObject(raw) ? raw.journal : undefined, s.id) } : {}) }
}

/** 把一处用途改到别处 / 再加一处：数据来源的写法（依赖文件的记录跟着改）。 */
function reuse(raw: unknown, ref: { source: string; use: string }, to: Place, mode: 'move' | 'also'): Doc {
  const s = sourceIn(raw, ref.source)
  const from = s?.uses.find((u) => useKeyOf(u) === ref.use)
  if (!s || !from) throw new Error('这份文件在这里已经没有了')
  const pairs: Array<[string, string]> = []
  let next = raw
  // 再放一处（数据）= 独立的来源副本，不是同一份来源多挂一处：这样两处各改各的（修改记在来源上，共用就会互相改）；原件和文件按哈希共享，只多一条来源记录（5D 规划裁决）
  const independent = mode === 'also' && from.as === 'data'
  const copies: SourceDoc[] = []
  const copyIds = new Map<string, string>()
  for (const rec of [s, ...childrenOf(raw, s.id)]) {
    const at = rec.uses.find((u) => useKeyOf(u) === ref.use)
    if (!at) continue
    // 移：用途自己的设置（显示、样式…）带过去；加：新的一处从头开始，只带「用这份来源的哪一部分」
    const mine: SourceUse = { ...(mode === 'move' ? at : { as: at.as, ...(at.part ? { part: at.part } : {}), ...(at.as === 'base' && at.view ? { view: structuredClone(at.view) } : {}) }), scene: to.scene, ...(to.level ? { level: to.level } : {}) }
    if (!to.level) delete (mine as { level?: string }).level
    // 覆盖资格不跟着走：到了别的图、或另放出来的一份，一律是挂上去的；同一张图里挪层身份不变
    if ((rec.reader === 'fvtt' || rec.reader === 'uvtt') && (mode === 'also' || to.scene !== at.scene)) mine.origin = 'attachment'
    if (mode === 'move') pairs.push([layerPrefix(rec.id, at), layerPrefix(rec.id, mine)])
    if (independent) {
      const id = docId()
      copyIds.set(rec.id, id)
      copies.push({ ...structuredClone(rec), id, uses: [mine], ...(rec.parent && copyIds.has(rec.parent) ? { parent: copyIds.get(rec.parent)! } : {}) })
      continue
    }
    next = patchSource(next, rec.id, (x) => ({ ...x, uses: mode === 'move' ? x.uses.map((u) => (useKeyOf(u) === ref.use ? mine : u)) : [...x.uses, mine] }))
  }
  if (copies.length) next = putSources(next, copies)
  return rewrite(next, pairs) as Doc
}

/** 来源用途要放到的目标：为什么不行（原因就是界面上的话）；能 = null。 */
function sourceBlocker(raw: unknown, ref: { source: string; use: string }, to: Place, mode: 'move' | 'also'): string | null {
  const s = sourceIn(raw, ref.source)
  const from = s?.uses.find((u) => useKeyOf(u) === ref.use)
  if (!s || !from) return '这份文件在这里已经没有了'
  const scene = sceneIn(raw, to.scene)
  if (!scene) return '要放的那张地图不存在'
  if (to.level && !levelIn(scene, to.level)) return '要放的那一层不存在'
  if ((from.level ?? null) === to.level && from.scene === to.scene) return '它已经放在这里了'
  const taken = s.uses.some((u) => u !== from && u.as === from.as && u.scene === to.scene && (u.level ?? null) === to.level)
  if (taken) return `「${placeText(raw, to)}」已经放着这份文件了`
  void mode
  return null
}

// ───────── 来路二：旧导入 / 手画图层 ─────────

/** 旧图层只属于一张图：能在本图里换层（或改成整图共用），不能搬去别的图（坐标按这张图的像素存，换图会错位）。 */
function layerBlocker(raw: unknown, layer: string, to: Place, mode: 'move' | 'also'): string | null {
  const l = mapBlockOf(raw).block.layers.filter(isObject).find((x) => x.id === layer)
  if (!l) return '这份数据在这里已经没有了'
  if (mode === 'also') return '旧版导入或手画的数据只能放在一处，不能同时放到别处'
  if (typeof l.scene === 'string' && l.scene !== to.scene) return '旧版导入或手画的数据只能在它所在的这张图里换层，不能搬到别的地图'
  if ((typeof l.level === 'string' ? l.level : null) === to.level) return '它已经放在这里了'
  const scene = sceneIn(raw, to.scene)
  if (to.level && !levelIn(scene, to.level)) return '要放的那一层不存在'
  return null
}
function moveLayer(raw: unknown, layer: string, to: Place): Doc {
  const block = mapBlockOf(raw).block
  const layers = block.layers.map((x) => { if (!isObject(x) || x.id !== layer) return x; const { level: _l, ...rest } = x; return to.level ? { ...rest, level: to.level } : rest })
  return { ...(isObject(raw) ? raw : {}), layers }
}

// ───────── 来路三：层级自己存的图片（底图 / 版本 / 玩家版） ─────────

/** 这行图片文件的地址（从层级上读）。 */
function imageSrc(raw: unknown, at: Place, ref: FileRef): string | null {
  const l = levelIn(sceneIn(raw, at.scene), at.level ?? '')
  if (!l) return null
  if (ref.kind === 'source') {
    const s = sourceIn(raw, ref.source)
    const hashes = new Set(s?.files.map((f) => f.hash) ?? [])
    const srcs = [backgroundOf(asLevel(l)), ...versionsOf(asLevel(l)).map((v) => v.src)].filter((x): x is string => !!x)
    return srcs.find((x) => [...hashes].some((h) => x.includes(h))) ?? null
  }
  if (ref.kind === 'base') return backgroundOf(asLevel(l))
  if (ref.kind === 'version') return versionsOf(asLevel(l)).find((v) => v.id === ref.version)?.src ?? null
  if (ref.kind === 'player') return ref.version ? versionsOf(asLevel(l)).find((v) => v.id === ref.version)?.player ?? null : playerImageOf(asLevel(l))
  return null
}

/** 一行文件在界面上算哪一种（决定菜单里有哪些项）：数据 / 底图（层级的第一张）/ 版本（不是第一张的底图）/ 玩家版。 */
export type RowKind = 'data' | 'base' | 'version' | 'player'
export function rowKindOf(raw: unknown, ref: FileRef, at: Place): RowKind {
  if (ref.kind === 'layer') return 'data'
  if (ref.kind === 'version') return 'version'
  if (ref.kind === 'player') return 'player'
  if (ref.kind === 'base') return 'base'
  const s = sourceIn(raw, ref.source)
  const use = s?.uses.find((u) => useKeyOf(u) === ref.use)
  if (!use || use.as !== 'base') return 'data'
  const src = imageSrc(raw, at, ref)
  const l = levelIn(sceneIn(raw, at.scene), at.level ?? '')
  return src && l && src !== backgroundOf(asLevel(l)) ? 'version' : 'base'
}

/** 版本行对应的版本编号（来源记着的非第一张底图，或层级自己存的版本）。不是版本行 = null。 */
export function versionIdOf(raw: unknown, ref: FileRef, at: Place): string | null {
  if (ref.kind === 'version') return ref.version
  if (rowKindOf(raw, ref, at) !== 'version') return null
  const src = imageSrc(raw, at, ref)
  const l = levelIn(sceneIn(raw, at.scene), at.level ?? '')
  return l ? versionsOf(asLevel(l)).find((v) => !v.first && v.src === src)?.id ?? null : null
}

const dimsOf = (s: Doc | null): { width: number; height: number } | null => (s && typeof s.width === 'number' && typeof s.height === 'number' && s.width > 0 && s.height > 0 ? { width: s.width, height: s.height } : null)

/** 图片放到目标层的原因拦截；能 = null。 */
function imageBlocker(raw: unknown, from: Place, to: PutTarget, ref: FileRef, mode: 'move' | 'also'): string | null {
  if (rowKindOf(raw, ref, from) === 'player' || rowKindOf(raw, ref, from) === 'version') return '这一行只能换文件或移除；想挪它，用「从本战役其他地图 / 楼层选取…」'
  const scene = sceneIn(raw, to.scene)
  if (!scene) return '要放的那张地图不存在'
  if (to.as === 'data') return '图片不能当数据放'
  if (to.as === 'level') {
    if (mode === 'move' && from.scene === to.scene && levelsIn(scene).length <= 1 && from.level) return '这张图只有这一层，不能搬到自己的新楼层里'
    return null
  }
  if (!to.level) return '底图、玩家版和新版本要选到某一层上'
  const lv = levelIn(scene, to.level)
  if (!lv) return '要放的那一层不存在'
  if (from.scene === to.scene && from.level === to.level) return '它已经放在这一层了'
  if (pluginFlags(asLevel(lv)).tiles) return '这一层的底图是瓦片服务，不能再放别的图片'
  if (to.as === 'version') { const why = versionBlocker(asLevel(lv)); if (why) return why }
  if (to.as === 'player' && !backgroundOf(asLevel(lv))) return '这一层还没有底图，不能先放玩家版'
  return null
}

/**
 * 把一张图片写到目标层上（只改目标那一层，不动来源和原层）。
 *   base = 换成这张（原底图不再显示在这里；配准按图片大小跟着缩）；player = 玩家版；version = 加一个新版本。
 *   交回新的地图块和实际落到的层。
 */
function writeImage(raw: unknown, src: string, to: PutTarget, name: string, fromScene: Doc | null, georef: unknown): Doc {
  const scene = sceneIn(raw, to.scene)!
  const lv = levelIn(scene, to.level!)!
  let nextLevel: Doc
  let nextScene: Doc = scene
  if (to.as === 'base') {
    const blank = !levelsIn(scene).some((x) => backgroundOf(asLevel(x)) || isObject(pluginFlags(asLevel(x)).tiles))
    const fromDims = dimsOf(fromScene), toDims = dimsOf(scene)
    const g = readGeoref(georef)
    const carried = g && fromDims && toDims && !blank ? scaleGeoref(g, toDims.width / fromDims.width, toDims.height / fromDims.height) : g
    nextLevel = withLevelFlags({ ...lv, background: { ...(isObject(lv.background) ? lv.background : {}), src } }, { tiles: undefined, georef: carried ?? undefined })
    if (blank && fromDims) nextScene = { ...scene, width: fromDims.width, height: fromDims.height }
  } else if (to.as === 'player') {
    nextLevel = withLevelFlags(lv, { playerImage: src })
  } else {
    nextLevel = addVersion(lv, { name: versionNameFromFile(name, versionsOf(asLevel(lv)).length + 1), src }).level
  }
  return replaceScene(raw, withLevel(nextScene, to.level!, nextLevel) as unknown as SceneData)
}

/** 原层不再放这张底图：清掉底图（有几个版本时 = 去掉第一个版本，下一个升为第一张）和它的玩家版 / 地理配准不动（配准属于这一层）。 */
function clearBase(level: Doc): Doc {
  if (versionsOf(asLevel(level)).length >= 2) return removeVersion(level, versionsOf(asLevel(level))[0]!.id).level
  return { ...level, background: { ...(isObject(level.background) ? level.background : {}), src: null } }
}

// ───────── 对外：放 / 拦截 / 事实 ─────────

export type PutMode = 'move' | 'also'

/** 这一步做不了的原因（确认窗里直接显示的话）；能 = null。 */
export function putBlocker(raw: unknown, ref: FileRef, at: Place, to: PutTarget, mode: PutMode): string | null {
  if (ref.kind === 'source') {
    const s = sourceIn(raw, ref.source)
    const use = s?.uses.find((u) => useKeyOf(u) === ref.use)
    if (!use) return '这份文件在这里已经没有了'
    if (use.as === 'notes') return '这份文件是笔记，不能放到地图上'
    if (use.as === 'table') return mode === 'also' ? '一张表只有一份，不用在别处再放一份' : to.as !== 'data' ? '表只能当表放' : null
    if (use.as === 'data') return to.as !== 'data' ? '数据文件只能当数据放' : sourceBlocker(raw, ref, to, mode)
    return imageBlocker(raw, at, to, ref, mode)
  }
  if (ref.kind === 'layer') return layerBlocker(raw, ref.layer, to, mode)
  return imageBlocker(raw, at, to, ref, mode)
}

/** 目标层原来有没有底图（选位置页里「已有底图」三选一用）。 */
export function baseOfPlace(raw: unknown, p: Place): { src: string; name: string } | null {
  const l = levelIn(sceneIn(raw, p.scene), p.level ?? '')
  const src = l ? backgroundOf(asLevel(l)) : null
  return src ? { src, name: src.split('/').pop() ?? src } : null
}

/**
 * 放：move = 移到其他位置，also = 同时放到其他位置。
 * 数据 = 改 / 加来源的一处用途；图片 = 把图写到目标层（base / player / version），move 时原层清掉底图。
 * 新楼层（as = 'level'）要官方类先建出那一层，由 store 先建好再用 as = 'base' 放进去，这里不建。
 */
export function putFile(raw: unknown, ref: FileRef, at: Place, to: PutTarget, mode: PutMode, name = ''): Doc {
  const why = putBlocker(raw, ref, at, to, mode)
  if (why) throw new Error(why)
  if (ref.kind === 'layer') return moveLayer(raw, ref.layer, to)
  if (ref.kind === 'source') {
    const s = sourceIn(raw, ref.source)!
    const use = s.uses.find((u) => useKeyOf(u) === ref.use)!
    if (use.as === 'table') return patchSource(raw, s.id, (x) => ({ ...x, uses: x.uses.map((u) => (u.as === 'table' ? { ...u, scene: to.scene } : u)) }))
    if (use.as === 'data') return reuse(raw, ref, to, mode)
  }
  if (to.as === 'level') throw new Error('新楼层要先建好那一层再放')
  const src = imageSrc(raw, at, ref)
  if (!src) throw new Error('找不到这张图片')
  const fromLevel = levelIn(sceneIn(raw, at.scene), at.level ?? '')
  const georef = fromLevel ? pluginFlags(asLevel(fromLevel)).georef : undefined
  let next = writeImage(raw, src, to, name || src.split('/').pop() || '', sceneIn(raw, at.scene), georef)
  // 来源用途：底图当作底图放到目标层 = 用途一起走（move）或再加一处（also）；放成玩家版 / 版本不另记用途（同玩家版的存法）
  if (ref.kind === 'source' && to.as === 'base') next = reuse(next, ref, { scene: to.scene, level: to.level }, mode)
  if (mode === 'move') {
    // 原层不再放这张底图：同一张图在原层还是它的底图才清（防止目标就是它自己）
    const s0 = sceneIn(next, at.scene), l0 = levelIn(s0, at.level ?? '')
    if (s0 && l0 && !(at.scene === to.scene && at.level === to.level) && backgroundOf(asLevel(l0)) === src) next = replaceScene(next, withLevel(s0, at.level!, clearBase(l0)) as unknown as SceneData)
    // 来源是底图用途但没有当作底图放（放成玩家版 / 版本）：这一处用途解除
    if (ref.kind === 'source' && to.as !== 'base') next = dropUse(next, ref)
  }
  return next
}

/** 去掉来源的一处用途；一处都不剩 = 整条记录（和依赖文件的记录）去掉。 */
export function dropUse(raw: unknown, ref: { source: string; use: string }): Doc {
  const ids = [ref.source, ...childrenOf(raw, ref.source).map((c) => c.id)]
  const list = isObject(raw) && Array.isArray(raw.sources) ? raw.sources : []
  const out: unknown[] = []
  for (const x of list) {
    const id = isObject(x) && typeof x.id === 'string' ? x.id : null
    if (!id || !ids.includes(id) || !Array.isArray((x as Doc).uses)) { out.push(x); continue }
    const uses = ((x as Doc).uses as SourceUse[]).filter((u) => useKeyOf(u) !== ref.use)
    if (uses.length) out.push({ ...x, uses })
  }
  return { ...(isObject(raw) ? raw : {}), sources: out }
}

/** 整张表彻底删掉。来源还有别的用途（地点、底图、挂在地图上的资料）就不许：删表会连那些一起删。 */
export function removeTable(raw: unknown, source: string): Doc {
  const s = sourceIn(raw, source)
  if (!s) throw new Error('这张表已经没有了')
  if (!s.uses.length || !s.uses.every((u) => u.as === 'table')) throw new Error('它和地图是同一份文件，要删去地图设置')
  return s.uses.reduce<Doc>((acc, u) => dropUse(acc, { source, use: useKeyOf(u) }), (isObject(raw) ? raw : {}) as Doc)
}

/** 从这一层移除的拦截原因；能 = null。 */
export function removeBlocker(raw: unknown, ref: FileRef, at: Place): string | null {
  if (ref.kind === 'source') return sourceFacts(raw, ref) ? null : '这份文件在这里已经没有了'
  if (ref.kind === 'layer') return mapBlockOf(raw).block.layers.some((x) => isObject(x) && x.id === ref.layer) ? null : '这份数据在这里已经没有了'
  const l = levelIn(sceneIn(raw, at.scene), ref.kind === 'base' ? at.level ?? '' : (ref as { level: string }).level)
  if (!l) return '这一层不存在'
  if (ref.kind === 'version' && versionsOf(asLevel(l)).length < 2) return '只有一个版本，不能删除'
  return null
}

/**
 * 从这一层移除。数据 = 去掉这一处用途（图层的修改、笔记挂接留在来源上，最后一处时整条记录去掉）；
 * 旧图层 = 进回收站（可还原）；底图 = 清掉（有版本时下一个升上来）；玩家版 = 清掉；版本 = 去掉这个版本。文件本身不删。
 */
export function removeFile(raw: unknown, ref: FileRef, at: Place): Doc {
  const why = removeBlocker(raw, ref, at)
  if (why) throw new Error(why)
  if (ref.kind === 'layer') return deleteLayer(raw, ref.layer)
  if (ref.kind === 'source') {
    const s = sourceIn(raw, ref.source)!
    const use = s.uses.find((u) => useKeyOf(u) === ref.use)!
    let next = dropUse(raw, ref)
    if (use.as === 'base' && at.level) {
      const src = imageSrc(raw, at, ref)
      const s0 = sceneIn(next, at.scene), l0 = levelIn(s0, at.level)
      if (src && s0 && l0) {
        const ver = versionsOf(asLevel(l0)).find((v) => !v.first && v.src === src)
        if (ver) next = replaceScene(next, withLevel(s0, at.level, removeVersion(l0, ver.id).level) as unknown as SceneData) // 不是第一张的版本：去掉这个版本
        else if (backgroundOf(asLevel(l0)) === src) next = replaceScene(next, withLevel(s0, at.level, clearBase(l0)) as unknown as SceneData)
      }
    }
    return next
  }
  const s0 = sceneIn(raw, at.scene)!
  const l0 = levelIn(s0, (ref as { level: string }).level)!
  let next: Doc
  if (ref.kind === 'base') next = clearBase(l0)
  else if (ref.kind === 'version') next = removeVersion(l0, ref.version).level
  else next = ref.version ? withLevelFlags(l0, { versions: (Array.isArray(pluginFlags(asLevel(l0)).versions) ? pluginFlags(asLevel(l0)).versions as unknown[] : []).map((x) => (isObject(x) && x.id === ref.version ? Object.fromEntries(Object.entries(x).filter(([k]) => k !== 'playerImage')) : x)) }) : withLevelFlags(l0, { playerImage: undefined })
  return replaceScene(raw, withLevel(s0, (ref as { level: string }).level, next) as unknown as SceneData)
}

/**
 * 删除：从本战役删掉这份数据。数据 = 它放过的每一处都去掉（修改、笔记挂接随来源记录一起走，文件由统一回收入口清）；
 * 其余（旧图层、底图、玩家版、版本）= 这一处就是它的全部，和「从这一层移除」是同一个动作。只动本战役这一块，地图库、其他战役、历史存档不碰。
 */
export function deleteFile(raw: unknown, ref: FileRef, at: Place): Doc {
  if (ref.kind !== 'source') return removeFile(raw, ref, at)
  const s = sourceIn(raw, ref.source)
  if (!s || !s.uses.some((u) => useKeyOf(u) === ref.use)) throw new Error('这份文件在这里已经没有了')
  let next: unknown = raw
  // 先删别处，最后删这一处：这一处是它的 at，别处各用自己的场景和层
  const order = [...s.uses.filter((u) => useKeyOf(u) !== ref.use), ...s.uses.filter((u) => useKeyOf(u) === ref.use)]
  for (const u of order) next = removeFile(next, { kind: 'source', source: ref.source, use: useKeyOf(u) }, useKeyOf(u) === ref.use ? at : { scene: u.scene ?? at.scene, level: u.level ?? null })
  return next as Doc
}

/** 确认窗用的事实：这份文件别处还用在哪、是不是最后一处、改过几个对象（旧图层 / 层级图片没有「别处」）。 */
export function fileFacts(raw: unknown, ref: FileRef): FileFacts {
  if (ref.kind === 'source') return sourceFacts(raw, ref) ?? { others: [], everywhere: [], last: true, edited: 0 }
  return { others: [], everywhere: [], last: true, edited: 0 }
}

/** 删掉的来源是否整条没了（测试和确认窗文案用：没有别的地方用 = 这一处是最后一处）。 */
export const isLastPlace = (raw: unknown, ref: FileRef): boolean => fileFacts(raw, ref).last

// 给别处用的小件：目标层有几个版本、当前是哪个（选位置页文案）
export const levelVersionNames = (raw: unknown, p: Place): string[] => { const l = levelIn(sceneIn(raw, p.scene), p.level ?? ''); return l ? versionsOf(asLevel(l)).map((v) => v.name) : [] }
export const currentVersionName = (raw: unknown, p: Place): string | null => { const l = levelIn(sceneIn(raw, p.scene), p.level ?? ''); return l ? currentVersionOf(asLevel(l))?.name ?? null : null }
