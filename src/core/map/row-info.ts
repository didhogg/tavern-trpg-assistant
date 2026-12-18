// 地图行的统一文字（设计 §5.4 M1，规则 1「同一张地图到哪都长一个样」）：左栏树、本战役管理、地图库、未开战役地图库页、
// 添加工作台「从地图库选取」、导出勾选树共用这一处算，楼层 / 层级版本 / 玩家版 / 数据份数写法只在这里定。纯函数，只读场景文档。
import { initialLevelOf, levelsOf, type LevelData, type SceneData } from './data'
import { playerImageOf } from './data'
import { currentVersionOf, versionsOf } from './versions'

/** 一层楼的玩家版情况：m = 设了玩家版的版本数，n = 版本数（没有层级版本 = 1）。 */
export function playerCount(l: LevelData): { m: number; n: number } {
  const vs = versionsOf(l)
  return vs.length ? { m: vs.filter((v) => !!v.player).length, n: vs.length } : { m: playerImageOf(l) ? 1 : 0, n: 1 }
}

export interface SceneLine {
  /** 楼层数。 */
  levels: number
  /** 任一层设了玩家版。 */
  hasPlayer: boolean
  /** 现在显示的楼层 + 版本，例「1F 夜晚」（只有 ≥2 个版本才写版本名；单层图只写版本名）。 */
  where: string
}
export function sceneLine(scene: SceneData): SceneLine {
  const lv = levelsOf(scene)
  const first = initialLevelOf(scene)
  const ver = first && versionsOf(first).length >= 2 ? currentVersionOf(first)?.name ?? '' : ''
  const where = lv.length >= 2 ? [first?.name ?? '', ver].filter(Boolean).join(' ') : ver
  return { levels: lv.length, hasPlayer: lv.some((l) => playerCount(l).m > 0), where }
}
/** 次要信息（M1 顺序固定）：`N层` · `含玩家版` · `当前楼层 当前版本`。 */
export function sceneSecondary(scene: SceneData): string {
  const s = sceneLine(scene)
  return [s.levels >= 2 ? `${s.levels}层` : '', s.hasPlayer ? '含玩家版' : '', s.where].filter(Boolean).join(' · ')
}

export interface LevelLine {
  /** 楼层名 + 现在的版本名（≥2 个版本才写）。 */
  title: string
  /** 版本数（≥2 才有意义）。 */
  versions: number
  /** 「2 个版本」「玩家版 1/2」，没有的不写。 */
  detail: string
  files: number
}
export function levelLine(l: LevelData, files: number): LevelLine {
  const vs = versionsOf(l)
  const p = playerCount(l)
  const cur = vs.length >= 2 ? currentVersionOf(l)?.name ?? '' : ''
  return {
    title: [l.name, cur].filter(Boolean).join(' '),
    versions: vs.length,
    detail: [vs.length >= 2 ? `${vs.length} 个版本` : '', p.m > 0 ? `玩家版 ${p.m}/${p.n}` : ''].filter(Boolean).join(' · '),
    files,
  }
}
