// 玩家底图管理的两个原子操作（P8-3 D08 页签①「基本与层级」12-18 定案）：
//   swapBaseAndPlayer     = 把这一层（或这一版本）的完整底图和玩家底图对调，一次写入。
//   assignPlayerFromLevel = 拿本战役另一层（本图其他楼层，或别的地图的某一层）的底图当这一层的玩家底图；
//                           默认只复用那张图（原层原图不动），可选「设好后把原楼层 / 原地图移除」。
//   纯函数：交回新的地图块，整段一次写入，所以撤销也是一步（store 在写入前留一份快照）。图片文件不删（共用回收入口认引用后回收）。
import { backgroundOf, mapBlockOf, MAP_FLAG, playerImageOf, type LevelData } from './data'
import { baseOf } from './base'
import { deleteScene, replaceScene, withSceneFlag } from './ops'
import { currentVersionOf, setVersionPlayer, setVersionSrc, shownBackgroundOf, versionsOf } from './versions'

type Doc = Record<string, unknown>
const isObject = (v: unknown): v is Doc => !!v && typeof v === 'object' && !Array.isArray(v)
const idOf = (v: unknown): string | null => (isObject(v) && typeof v._id === 'string' ? v._id : null)

export interface LevelRef { scene: string; level: string; /** 目标层有多个版本时指到哪个版本；不给 = 当前版本。 */ version?: string }

const withLevelFlags = (l: Doc, patch: Doc): Doc => {
  const flags = isObject(l.flags) ? l.flags : {}
  const mine: Doc = { ...(isObject(flags[MAP_FLAG]) ? flags[MAP_FLAG] as Doc : {}) }
  for (const [k, v] of Object.entries(patch)) { if (v === undefined) delete mine[k]; else mine[k] = v }
  return { ...l, flags: { ...flags, [MAP_FLAG]: mine } }
}
const sceneIn = (raw: unknown, id: string): Doc | null => (mapBlockOf(raw).block.scenes.find((s) => idOf(s) === id) as Doc | undefined) ?? null
const levelIn = (scene: Doc | null, id: string): Doc | null => ((Array.isArray(scene?.levels) ? scene!.levels as Doc[] : []).find((l) => idOf(l) === id)) ?? null
const levelsOfScene = (scene: Doc): Doc[] => (Array.isArray(scene.levels) ? scene.levels as Doc[] : [])
const withLevel = (scene: Doc, levelId: string, next: Doc): Doc => ({ ...scene, levels: levelsOfScene(scene).map((l) => (idOf(l) === levelId ? next : l)) })

/** 这一层的玩家底图换了来路，库里记的「这一层的玩家版是库里哪张图」就不再对了，去掉；原来的候选地址属于原底图，原底图换了也一并去掉。 */
function dropLibraryPlayerNote(scene: Doc, levelId: string, dropUrls: boolean): Doc {
  const lm = isObject(scene.flags) && isObject((scene.flags as Doc)[MAP_FLAG]) ? ((scene.flags as Doc)[MAP_FLAG] as Doc).libraryMap : undefined
  if (!isObject(lm)) return scene
  const players = (Array.isArray(lm.players) ? lm.players : []).filter((p) => !(isObject(p) && p.level === levelId))
  const { players: _p, urls: _u, ...rest } = lm
  return withSceneFlag(scene, 'libraryMap', { ...rest, ...(players.length ? { players } : {}), ...(!dropUrls && Array.isArray(lm.urls) ? { urls: lm.urls } : {}) })
}

/** 这一层 / 这一版本现在的完整底图和玩家底图。 */
function pairOf(level: Doc, versionId?: string): { base: string | null; player: string | null; first: boolean; version: string | null } {
  const l = level as unknown as LevelData
  const vs = versionsOf(l)
  const v = vs.length ? (versionId ? vs.find((x) => x.id === versionId) : currentVersionOf(l)) ?? null : null
  if (vs.length && !v) throw new Error('这一层没有这个版本')
  return v ? { base: v.src, player: v.player, first: v.first, version: v.id } : { base: backgroundOf(l), player: playerImageOf(l), first: true, version: null }
}

/** 互换不了的原因（界面把按钮灰禁并写这句）；能 = null。 */
export function swapBlocker(raw: unknown, scene: string, levelId: string, versionId?: string): string | null {
  const l = levelIn(sceneIn(raw, scene), levelId)
  if (!l) return '这一层不存在'
  let p: ReturnType<typeof pairOf>
  try { p = pairOf(l, versionId) } catch (e) { return e instanceof Error ? e.message : String(e) }
  if (baseOf(l as unknown as LevelData, { official: false }).kind !== 'image') return '这一层的底图不是图片，不能互换'
  if (!p.base) return '这一层还没有完整底图'
  if (!p.player) return '这一层还没有设玩家底图'
  return null
}

/** 把完整底图和玩家底图对调（一次写入；位置对齐、要素、笔记都不动）。交回新的地图块。 */
export function swapBaseAndPlayer(raw: unknown, scene: string, levelId: string, versionId?: string): Doc {
  const why = swapBlocker(raw, scene, levelId, versionId)
  if (why) throw new Error(why)
  const sc = sceneIn(raw, scene)!
  const l = levelIn(sc, levelId)!
  const p = pairOf(l, versionId)
  const nextLevel = p.first
    ? withLevelFlags({ ...l, background: { ...(isObject(l.background) ? l.background : {}), src: p.player } }, { playerImage: p.base })
    : setVersionPlayer(setVersionSrc(l, p.version!, p.player!), p.version!, p.base)
  return replaceScene(raw, dropLibraryPlayerNote(withLevel(sc, levelId, nextLevel), levelId, p.first) as never)
}

export type RemoveKind = 'none' | 'level' | 'scene'
export interface AssignImpact {
  /** 勾选「移除」后实际会移除的：一层 / 整张地图。 */
  removes: Exclude<RemoveKind, 'none'>
  levelName: string
  sceneName: string
  /** 只属于那一层的东西（地点、墙灯、手画、要素图层…）个数：移除后这些不再显示。 */
  own: number
  /** 那张图的下级地图数（整张地图移除时必须是 0）。 */
  children: number
}

const embeddedKeys = (s: Doc): string[] => Object.keys(s).filter((k) => k !== 'levels' && Array.isArray(s[k]) && (s[k] as unknown[]).length > 0 && (s[k] as unknown[]).every((x) => isObject(x) && typeof x._id === 'string'))
const childrenOf = (raw: unknown, id: string): number => mapBlockOf(raw).block.scenes.filter((s) => isObject(s) && isObject(s.flags) && isObject((s.flags as Doc)[MAP_FLAG]) && ((s.flags as Doc)[MAP_FLAG] as Doc).parent === id).length

/** 移除原楼层 / 原地图会影响什么（确认前列给用户）。不能移除 = null（原因看 assignBlocker）。 */
export function assignImpact(raw: unknown, from: LevelRef): AssignImpact | null {
  const sc = sceneIn(raw, from.scene)
  const lv = levelIn(sc, from.level)
  if (!sc || !lv) return null
  const levels = levelsOfScene(sc)
  let own = 0
  for (const k of embeddedKeys(sc)) for (const o of sc[k] as Doc[]) { const ls = Array.isArray(o.levels) ? o.levels : []; if (o.level === from.level || (ls.length === 1 && ls[0] === from.level)) own++ }
  own += mapBlockOf(raw).block.layers.filter((l) => isObject(l) && l.scene === from.scene && l.level === from.level).length
  return { removes: levels.length > 1 ? 'level' : 'scene', levelName: String(lv.name ?? ''), sceneName: String(sc.name ?? ''), own, children: childrenOf(raw, from.scene) }
}

/** 这一步做不了的原因；能 = null。remove = 是否勾了「设好后移除原楼层 / 原地图」。 */
export function assignBlocker(raw: unknown, target: LevelRef, from: LevelRef, remove: boolean): string | null {
  const tScene = sceneIn(raw, target.scene)
  const tLevel = levelIn(tScene, target.level)
  const fLevel = levelIn(sceneIn(raw, from.scene), from.level)
  if (!tLevel) return '要设玩家底图的这一层不存在'
  if (!fLevel) return '选的那一层不存在'
  if (target.scene === from.scene && target.level === from.level) return '不能拿本层自己的底图当玩家底图（想对调用 [互换]）'
  if (target.version) { try { pairOf(tLevel, target.version) } catch (e) { return e instanceof Error ? e.message : String(e) } }
  if (baseOf(fLevel as unknown as LevelData).kind !== 'image') return '选的那一层没有图片底图'
  if (baseOf(tLevel as unknown as LevelData, { official: false }).kind === 'tiles') return '这一层的底图是瓦片服务，不能设玩家底图'
  if (!remove) return null
  const impact = assignImpact(raw, from)
  if (!impact) return '选的那一层不存在'
  if (impact.removes === 'scene' && impact.children > 0) return `「${impact.sceneName}」有 ${impact.children} 张下级地图，不能连地图一起移除`
  return null
}

/**
 * 拿 from 那一层现在显示的底图当 target 的玩家底图。remove = true 时再移除原来的：
 *   原图还有别的楼层 = 只移除那一层；原图只有这一层 = 移除整张地图（要求没有下级地图；队伍位置回「还没放」）。
 * 交回新的地图块、实际移除了什么和原图编号（调用方据此修正界面记忆）。
 */
export function assignPlayerFromLevel(raw: unknown, target: LevelRef, from: LevelRef, remove: boolean): { map: Doc; removed: RemoveKind; movedUp: string[] } {
  const why = assignBlocker(raw, target, from, remove)
  if (why) throw new Error(why)
  const src = shownBackgroundOf(levelIn(sceneIn(raw, from.scene), from.level) as unknown as LevelData)
  if (!src) throw new Error('选的那一层没有图片底图')
  const tScene = sceneIn(raw, target.scene)!
  const tLevel = levelIn(tScene, target.level)!
  const pair = pairOf(tLevel, target.version)
  const nextLevel = pair.first ? withLevelFlags(tLevel, { playerImage: src }) : setVersionPlayer(tLevel, pair.version!, src)
  let map = replaceScene(raw, dropLibraryPlayerNote(withLevel(tScene, target.level, nextLevel), target.level, false) as never)
  if (!remove) return { map, removed: 'none', movedUp: [] }
  const impact = assignImpact(map, from)!
  if (impact.removes === 'level') {
    const s = sceneIn(map, from.scene)!
    map = replaceScene(map, { ...s, levels: levelsOfScene(s).filter((l) => idOf(l) !== from.level), ...(s.initialLevel === from.level ? { initialLevel: null } : {}) } as never)
    return { map, removed: 'level', movedUp: [] }
  }
  const r = deleteScene(map, from.scene)
  return { map: r.map, removed: 'scene', movedUp: r.movedUp }
}
