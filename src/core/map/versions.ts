// 层级版本（P8-3 单元② 2V；设计 D08-V，总规划 §3.3）：同一层楼挂几张底图（白天 / 夜晚、雨雪、有无网格）。纯函数，不碰存档、不碰界面。
//   存法（驾驶员 12-18 批）：一层楼始终只有 1 个官方 Level。
//     level.background.src                      第一张底图，原样不动
//     level.flags["trpg-assistant"].playerImage 第一张的玩家版，原样不动
//     level.flags["trpg-assistant"].versions    [{ id, name }, { id, name, src, playerImage? }, …]：≥2 项才有；第一项只记编号和名字（底图 / 玩家版就是上面两处）
//     level.flags["trpg-assistant"].version     当前版本编号；缺省 = 第一张
//   没有 versions = 只有一个版本（所有旧存档都是这样，不用迁移）。versions 读不懂 = 当没有，原值不动不覆盖，直到用户改这一层。
//   往 Foundry 导出：官方只认 background.src = 第一张，其余留在插件字段里，Foundry 会忽略。
//   图层、手画、位置、笔记、要素都挂这一层的唯一编号，切版本不碰它们。
import { backgroundOf, MAP_FLAG, pluginFlags, playerImageOf, type LevelData } from './data'
import { docId } from './ids'

type Doc = Record<string, unknown>
const isObject = (v: unknown): v is Doc => !!v && typeof v === 'object' && !Array.isArray(v)
const nonEmpty = (v: unknown): v is string => typeof v === 'string' && v.length > 0

/** 一个版本（第一张的 src / player 是官方底图和玩家版的那两处）。environment = 这一版自己的明暗（VTT 来的才有）。 */
export interface LevelVersion { id: string; name: string; src: string | null; player: string | null; first: boolean; environment?: Doc }

/** 这一层的版本清单，按顺序；没有清单（或读不懂）= 空数组。清单只剩一项 = 那一版带着自己的明暗和编号（界面两版起才给选）。 */
export function versionsOf(l: LevelData): LevelVersion[] {
  const raw = pluginFlags(l).versions
  // 只有一项的清单只认带明暗的（VTT 单版）
  if (!Array.isArray(raw) || !raw.length || (raw.length < 2 && !(isObject(raw[0]) && isObject(raw[0].environment)))) return []
  const out: LevelVersion[] = []
  const seen = new Set<string>()
  for (const [i, v] of raw.entries()) {
    if (!isObject(v) || !nonEmpty(v.id) || typeof v.name !== 'string' || seen.has(v.id)) return []
    seen.add(v.id)
    const env = isObject(v.environment) ? { environment: v.environment } : {}
    if (i === 0) out.push({ id: v.id, name: v.name, src: backgroundOf(l), player: playerImageOf(l), first: true, ...env })
    else if (nonEmpty(v.src)) out.push({ id: v.id, name: v.name, src: v.src, player: nonEmpty(v.playerImage) ? v.playerImage : null, first: false, ...env })
    else return []
  }
  return out
}

/** 当前版本（只有一个版本 = null）。当前编号找不到 = 第一张。 */
export function currentVersionOf(l: LevelData): LevelVersion | null {
  const all = versionsOf(l)
  if (!all.length) return null
  const id = pluginFlags(l).version
  return all.find((v) => v.id === id) ?? all[0]!
}

/** 这一层现在显示的底图图片 / 玩家版（有版本 = 当前版本的；没有 = 官方那两处）。 */
export const shownBackgroundOf = (l: LevelData): string | null => { const v = currentVersionOf(l); return v ? v.src : backgroundOf(l) }
export const shownPlayerOf = (l: LevelData): string | null => { const v = currentVersionOf(l); return v ? v.player : playerImageOf(l) }

/** 能不能给这一层加版本：要有图片底图（瓦片底图、空白层、视频链接没有「换一张图」的意思）。不能 = 原因。 */
export function versionBlocker(l: LevelData): string | null {
  const flags = pluginFlags(l)
  if (isObject(flags.tiles)) return '这一层的底图是瓦片服务，不能加版本'
  if (!backgroundOf(l)) return '这一层还没有底图，先放一张底图'
  return null
}

/** 新版本默认名：文件名末词（tavern-night.png → night）；取不到（空、纯数字）= 「版本 N」。 */
export function versionNameFromFile(fileName: string, n: number): string {
  const stem = fileName.replace(/^.*[\\/]/, '').replace(/\.[A-Za-z0-9]{1,5}$/, '')
  const words = stem.split(/[\s_\-.]+/).filter(Boolean)
  const last = words.at(-1) ?? ''
  return last && !/^\d+$/.test(last) ? last : `版本 ${n}`
}

/** 同层已有这个名字（忽略首尾空格和大小写）？ */
export function versionNameTaken(l: LevelData, name: string, except?: string): boolean {
  const k = name.trim().toLowerCase()
  return versionsOf(l).some((v) => v.id !== except && v.name.trim().toLowerCase() === k)
}

const withFlags = (l: Doc, patch: Doc): Doc => {
  const flags = isObject(l.flags) ? l.flags : {}
  const mine: Doc = { ...(isObject(flags[MAP_FLAG]) ? flags[MAP_FLAG] as Doc : {}) }
  for (const [k, v] of Object.entries(patch)) { if (v === undefined) delete mine[k]; else mine[k] = v }
  return { ...l, flags: { ...flags, [MAP_FLAG]: mine } }
}
const rawItems = (l: LevelData): Doc[] => (Array.isArray(pluginFlags(l).versions) ? (pluginFlags(l).versions as unknown[]).filter(isObject) : [])
const nameError = (l: LevelData, name: string, except?: string): string | null => {
  if (!name.trim()) return '名字不能为空'
  return versionNameTaken(l, name, except) ? `${l.name} 已有版本「${name.trim()}」` : null
}

/**
 * 加一个版本：它成为最后一个并变成当前版本。这一层原来只有一个版本时先建清单（第一项 = 现有底图，名字 firstName 默认「版本 1」）。
 * 名字重了就抛错（界面就地提示）；不能加版本的层抛错（原因同 versionBlocker）。
 */
export function addVersion(level: Doc, v: { name: string; src: string; playerImage?: string | null; firstName?: string; /** 从别的层带过来时沿用原编号（对象按它认版本）和明暗。 */ id?: string; environment?: Doc }): { level: Doc; id: string } {
  const l = level as unknown as LevelData
  const blocked = versionBlocker(l)
  if (blocked) throw new Error(blocked)
  const existing = versionsOf(l)
  const name = v.name.trim()
  const clash = nameError(l, name) ?? (!existing.length && name.toLowerCase() === (v.firstName ?? '版本 1').trim().toLowerCase() ? `${l.name} 已有版本「${name}」` : null)
  if (clash) throw new Error(clash)
  const id = v.id && !existing.some((x) => x.id === v.id) ? v.id : docId()
  const items = existing.length ? rawItems(l) : [{ id: docId(), name: (v.firstName ?? '版本 1').trim() || '版本 1' }]
  const added: Doc = { id, name, src: v.src, ...(v.playerImage ? { playerImage: v.playerImage } : {}), ...(v.environment ? { environment: v.environment } : {}) }
  return { level: withFlags(level, { versions: [...items, added], version: id }), id }
}

/** 改名：不能为空、同层不重名。 */
export function renameVersion(level: Doc, versionId: string, name: string): Doc {
  const l = level as unknown as LevelData
  if (!versionsOf(l).some((v) => v.id === versionId)) throw new Error('这一层没有这个版本')
  const bad = nameError(l, name, versionId)
  if (bad) throw new Error(bad)
  return withFlags(level, { versions: rawItems(l).map((x) => (x.id === versionId ? { ...x, name: name.trim() } : x)) })
}

/** 换某个版本的底图（不是第一张的；第一张换图走原来的换底图，要连带配准）。 */
export function setVersionSrc(level: Doc, versionId: string, src: string): Doc {
  const l = level as unknown as LevelData
  const v = versionsOf(l).find((x) => x.id === versionId)
  if (!v) throw new Error('这一层没有这个版本')
  if (v.first) throw new Error('第一个版本的底图请用「换底图」')
  return withFlags(level, { versions: rawItems(l).map((x) => (x.id === versionId ? { ...x, src } : x)) })
}

/** 设 / 清某个版本的玩家版（第一张写官方那一处）。 */
export function setVersionPlayer(level: Doc, versionId: string, src: string | null): Doc {
  const l = level as unknown as LevelData
  const v = versionsOf(l).find((x) => x.id === versionId)
  if (!v) throw new Error('这一层没有这个版本')
  if (v.first) return withFlags(level, { playerImage: src ?? undefined })
  return withFlags(level, { versions: rawItems(l).map((x) => { if (x.id !== versionId) return x; const { playerImage: _drop, ...rest } = x; return src ? { ...rest, playerImage: src } : rest }) })
}

/** 切到某个版本（只换底图和配对玩家版；别的数据都不动）。 */
export function setCurrentVersion(level: Doc, versionId: string): Doc {
  const l = level as unknown as LevelData
  if (!versionsOf(l).some((v) => v.id === versionId)) throw new Error('这一层没有这个版本')
  return withFlags(level, { version: versionId })
}

/**
 * 删一个版本。删的是当前版本 → 切到清单里它前一个（它是第一个就切到后一个）；删的是第一个 → 下一个升为第一张（底图和玩家版搬到官方那两处）；
 * 只剩一个 → 清单整个去掉回到单版本；剩下那版带自己的明暗时清单和编号保留。只有一个版本时拒绝（不能删光底图）。交回被删版本的图片（回收文件由全插件共用入口认引用，这里只列出）。
 */
export function removeVersion(level: Doc, versionId: string): { level: Doc; removed: LevelVersion; fileRefs: string[] } {
  const l = level as unknown as LevelData
  const all = versionsOf(l)
  const at = all.findIndex((v) => v.id === versionId)
  if (all.length < 2) throw new Error('只有一个版本，不能删')
  if (at < 0) throw new Error('这一层没有这个版本')
  const removed = all[at]!
  const items = rawItems(l)
  const cur = currentVersionOf(l)!
  const left = items.filter((x) => x.id !== versionId)
  const nextCurrent = cur.id !== versionId ? cur.id : (all[at - 1] ?? all[at + 1])!.id
  let out: Doc = level
  if (removed.first) {
    const next = left[0]!
    const { src, playerImage, ...head } = next
    out = { ...out, background: { ...(isObject(out.background) ? out.background : {}), src } }
    out = withFlags(out, { playerImage: nonEmpty(playerImage) ? playerImage : undefined })
    left[0] = head
  }
  // 剩一版：带着明暗的清单留着（编号也留着，对象按它认版本）；普通图片收回单版本
  out = left.length >= 2 || isObject(left[0]?.environment) ? withFlags(out, { versions: left, version: nextCurrent }) : withFlags(out, { versions: undefined, version: undefined })
  return { level: out, removed, fileRefs: [removed.src, removed.player].filter(nonEmpty) }
}
