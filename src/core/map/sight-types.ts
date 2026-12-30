// 6C 共用的类型（只放类型）：观察者、光源、墙高、视野遮罩，以及体系要登记的探索数值。
//   5e 的数在 rules/system-modules.ts 登记，地图和画布只收参数。
import type { SightRegion } from './vendor/atlas-lighting/app/vision/sight'
import type { Perception } from './vendor/atlas-lighting/app/vision/perception'
import type { PerceivedTarget } from './vendor/atlas-lighting/app/vision/perception'
import type { MapBounds } from './vendor/atlas-lighting/app/vision/visibility'
import type { SenseDefinition, TokenSense } from './vendor/atlas-lighting/app/types/senseTypes'

/** 一种常用光源（距离按游戏里的尺写，换算成场景单位由用的地方做）。animation = 官方动画名。 */
export interface LightPreset {
  id: string
  label: string
  bright: number
  dim: number
  color: string
  /** 锥光角度；不写 = 四周。 */
  angle?: number
  animation?: string
  /** 亮度（1 = 正常）。 */
  intensity?: number
  /** 黑暗术一类：吞光。 */
  darkness?: true
  priority?: number
}

/** 体系登记的探索数值。长度一律是尺。 */
export interface ExploreSpec {
  lights: readonly LightPreset[]
  /** 多高以内能翻过去、每翻一段多花多少。 */
  vault: { maxFt: number; costFt: number }
  /** 各体型身高：按占几格取第一条「占格不超过 maxCells」的；都超过取最后一条。 */
  heights: ReadonlyArray<{ maxCells: number; ft: number }>
  /** 这个体系的感官（名字用中文）。 */
  senses: readonly SenseDefinition[]
  /** 收拢的队伍用的通用默认感官（不逐人合并）。 */
  partySenses: readonly TokenSense[]
  /** 没有挡视线的墙时能看多远：室内尺数；每格 farCellFt 尺起算大比例图看 farCells 格；英里图看 outdoorMiles 英里。 */
  reach: { indoorFt: number; farCellFt: number; farCells: number; outdoorMiles: number }
}

/** 一面墙占的高度区间（场景高度单位）。 */
export interface WallHeight { bottom: number; top: number }

/** 在看的那一个（第 2 批接线）。 */
export interface Observer { id: string; x: number; y: number; elevation: number; heightFt: number }

/** 一盏灯落在场景里的事实。 */
export interface LightSource { id: string; x: number; y: number; elevation: number; bright: number; dim: number }

/** 队伍现在看得见的范围：画面遮盖、光影关掉时的兜底、棋子藏不藏都读这一份（sight-visibility.ts 算）。 */
export interface SceneSightMask {
  bounds: MapBounds
  /** 看得到地图的那些范围；dark = 不靠光也看得见。关掉光影时照这个盖黑。 */
  areas: Array<{ polygon: SightRegion['polygon']; dark: boolean }>
  /** 这一点（画布坐标）看不看得见、怎么看见的。 */
  at(point: { x: number; y: number }, target?: PerceivedTarget): Perception
}
