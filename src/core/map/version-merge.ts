// 合并到其他楼层作为版本（P8-3 2V；设计 D08-V「合并」）：给旧存档里「白天、夜晚被导成两层楼」的用，不自动迁移。
//   被合并层（from）的底图和玩家版变成目标层（into）的版本；它名下的东西全部改挂目标层（变成这层共用）：
//   只属于它的墙 / 灯等物件、旧图层、位置、来源用途；旧图层编号处处换新（同「搬层级」的写法）；之后被合并层删掉。
//   纯函数：交回新的地图块，整段一次写入，所以撤销也是一步（store 在写入前留一份快照）。
import { MAP_FLAG, mapBlockOf, pluginFlags, type LevelData } from './data'
import { useKeyOf, type SourceDoc } from './sources/records'
import type { SourceUse } from './sources/types'
import { addVersion, currentVersionOf, setCurrentVersion, versionBlocker, versionsOf } from './versions'

type Doc = Record<string, unknown>
const isObject = (v: unknown): v is Doc => !!v && typeof v === 'object' && !Array.isArray(v)
const idOf = (v: unknown): string | null => (isObject(v) && typeof v._id === 'string' ? v._id : null)
const embeddedKeys = (s: Doc): string[] => Object.keys(s).filter((k) => k !== 'levels' && Array.isArray(s[k]) && (s[k] as unknown[]).length > 0 && (s[k] as unknown[]).every((x) => isObject(x) && typeof x._id === 'string'))
export const layerPrefix = (source: string, use: SourceUse): string => `src.${source}.${encodeURIComponent(useKeyOf(use))}.`

export function rewrite(v: unknown, pairs: ReadonlyArray<[string, string]>): unknown {
  if (!pairs.length) return v
  if (typeof v === 'string') { let s = v; for (const [a, b] of pairs) if (s.includes(a)) s = s.split(a).join(b); return s }
  if (Array.isArray(v)) return v.map((x) => rewrite(x, pairs))
  if (isObject(v)) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, rewrite(x, pairs)]))
  return v
}

/** 楼层名里「 · 」后面的那个词（导入旧写法「第 1 层 · 夜晚」）；没有 = 整个楼层名。 */
export const versionNameOfLevel = (name: string): string => { const i = name.lastIndexOf(' · '); return (i >= 0 ? name.slice(i + 3) : name).trim() || name.trim() || '版本' }

const sceneOf = (raw: unknown, sceneId: string): { scene: Doc; levels: Doc[] } => {
  const { block } = mapBlockOf(raw)
  const scene = block.scenes.find((s) => idOf(s) === sceneId) as Doc | undefined
  if (!scene) throw new Error('这张图不存在')
  return { scene, levels: Array.isArray(scene.levels) ? (scene.levels as Doc[]) : [] }
}

/** 能不能把 from 合并进 into；不能 = 原因（界面把按钮灰禁并写这句）。 */
export function mergeBlocker(raw: unknown, sceneId: string, from: string, into: string): string | null {
  if (from === into) return '不能合并到它自己'
  const { levels } = sceneOf(raw, sceneId)
  const a = levels.find((l) => idOf(l) === from), b = levels.find((l) => idOf(l) === into)
  if (!a || !b) return '要合并的楼层不存在'
  return versionBlocker(a as unknown as LevelData) ?? versionBlocker(b as unknown as LevelData)
}

/** 合并前给用户看的：两边各有多少东西会变成共用（0 = 一边是空的，没有重复风险）。 */
export function mergeImpact(raw: unknown, sceneId: string, from: string, into: string): { fromOwn: number; intoOwn: number } {
  const { block } = mapBlockOf(raw)
  const { scene } = sceneOf(raw, sceneId)
  const count = (level: string): number => {
    let n = 0
    for (const k of embeddedKeys(scene)) for (const o of scene[k] as Doc[]) { const ls = Array.isArray(o.levels) ? o.levels : []; if (o.level === level || (ls.length === 1 && ls[0] === level)) n++ }
    n += block.layers.filter((l) => isObject(l) && l.scene === sceneId && l.level === level).length
    return n
  }
  return { fromOwn: count(from), intoOwn: count(into) }
}

export interface VersionMerge { map: Doc; warnings: string[]; /** 并进来的版本名（按顺序）。 */ added: string[] }

export function mergeLevelAsVersion(raw: unknown, sceneId: string, from: string, into: string): VersionMerge {
  const why = mergeBlocker(raw, sceneId, from, into)
  if (why) throw new Error(why)
  const { block } = mapBlockOf(raw)
  const { scene, levels } = sceneOf(raw, sceneId)
  const src = levels.find((l) => idOf(l) === from)!
  const dst = levels.find((l) => idOf(l) === into)!
  const warnings: string[] = []
  // 版本：被合并层自己的版本（有就全带过来）或它唯一的那张底图，按顺序接在目标层后面；目标层现在显示的还是现在这个
  const showing = currentVersionOf(dst as unknown as LevelData)?.id ?? null
  const srcVersions = versionsOf(src as unknown as LevelData)
  const incoming: Array<{ name: string; src: string; player: string | null; id?: string; environment?: Doc }> = srcVersions.length ? srcVersions.map((v) => ({ name: v.name, src: v.src!, player: v.player, id: v.id, environment: v.environment })) : [{ name: versionNameOfLevel(String(src.name ?? '')), src: String((src.background as Doc).src), player: (pluginFlags(src as unknown as LevelData).playerImage as string | undefined) ?? null }]
  // 编号和目标层撞了才换新的；挂在原编号上的对象跟着换
  const renumbered = new Map<string, string>()
  let level: Doc = dst
  const dstName = versionNameOfLevel(String(dst.name ?? ''))
  const added: string[] = []
  const taken = (n: string): boolean => versionsOf(level as unknown as LevelData).some((v) => v.name.toLowerCase() === n.toLowerCase()) || (!versionsOf(level as unknown as LevelData).length && n.toLowerCase() === dstName.toLowerCase())
  for (const v of incoming) {
    let name = v.name, n = 2
    while (taken(name)) name = `${v.name} ${n++}`
    const made = addVersion(level, { name, src: v.src, playerImage: v.player, firstName: dstName, id: v.id, environment: v.environment })
    level = made.level
    if (v.id && made.id !== v.id) renumbered.set(v.id, made.id)
    added.push(name)
  }
  const first = versionsOf(level as unknown as LevelData)[0]!.id
  level = setCurrentVersion(level, showing ?? first)
  // 配准 / 摆放偏移：每层只有一份，版本共用目标层的；被合并层不同的就如实提示
  const sg = JSON.stringify(pluginFlags(src as unknown as LevelData).georef ?? null), dg = JSON.stringify(pluginFlags(dst as unknown as LevelData).georef ?? null)
  if (sg !== dg) warnings.push('被合并的楼层有自己的地理配准，和目标楼层不同：合并后版本一律用目标楼层的配准')
  const off = (l: Doc): string => JSON.stringify([(l.background as Doc | undefined)?.offsetX ?? 0, (l.background as Doc | undefined)?.offsetY ?? 0])
  if (off(src) !== off(dst)) warnings.push('两层在整张图里的摆放位置不同：合并后版本一律用目标楼层的摆放')
  // 数据：只属于被合并层的改挂目标层；属于几层的把 from 换成 into（去重）
  const nextScene: Doc = { ...scene, levels: levels.filter((l) => idOf(l) !== from).map((l) => (idOf(l) === into ? level : l)), ...(scene.initialLevel === from ? { initialLevel: into } : {}) }
  /** 原来在被合并层上的对象：版本归属换成新编号。 */
  const reversion = (o: Doc): Doc => {
    const flags = isObject(o.flags) ? o.flags : {}, mine = isObject(flags[MAP_FLAG]) ? flags[MAP_FLAG] as Doc : {}
    if (!renumbered.size || !Array.isArray(mine.versions) || !(o.level === from || (Array.isArray(o.levels) && o.levels.includes(from)))) return o
    return { ...o, flags: { ...flags, [MAP_FLAG]: { ...mine, versions: mine.versions.map((v) => renumbered.get(v as string) ?? v) } } }
  }
  for (const k of embeddedKeys(scene)) {
    nextScene[k] = (scene[k] as Doc[]).map(reversion).map((o) => {
      if (o.level === from) return { ...o, level: into }
      const ls = Array.isArray(o.levels) ? (o.levels as unknown[]) : []
      return ls.includes(from) ? { ...o, levels: [...new Set(ls.map((x) => (x === from ? into : x)))] } : o
    })
  }
  const onFrom = (x: unknown): boolean => isObject(x) && x.scene === sceneId && x.level === from
  const layers = block.layers.map((l) => (onFrom(l) ? { ...(l as Doc), level: into } : l))
  const positions = block.positions.map((p) => (onFrom(p) ? { ...(p as Doc), level: into } : p))
  const pairs: Array<[string, string]> = []
  const list = Array.isArray((raw as Doc | undefined)?.sources) ? ((raw as Doc).sources as unknown[]) : []
  const sources = list.map((x) => {
    if (!isObject(x) || !Array.isArray(x.uses)) return x
    const s = x as unknown as SourceDoc
    let changed = false
    const uses = s.uses.map((u) => {
      if (u.as === 'notes' || u.scene !== sceneId || u.level !== from) return u
      changed = true
      const moved = { ...u, level: into }
      pairs.push([layerPrefix(s.id, u), layerPrefix(s.id, moved)])
      return moved
    })
    return changed ? { ...s, uses } : x
  })
  const next = { ...(raw as Doc), scenes: block.scenes.map((s) => (idOf(s) === sceneId ? nextScene : s)), layers, positions, sources }
  return { map: rewrite(next, pairs) as Doc, warnings, added }
}
