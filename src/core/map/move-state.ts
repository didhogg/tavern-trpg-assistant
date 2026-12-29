// 一次移动的账（P8-6B §2.6）和给 6C 的四样东西的形状（指令 §5）。只有类型。
import type { Pt } from './grid'

export type MoveIntent = 'place' | 'move' | 'teleport'
export type MoveSubject = { kind: 'token'; tokenId: string; personId?: string } | { kind: 'party-marker'; who: string; memberIds: string[] }
export interface Spot { sceneId: string; levelId: string | null; at: Pt; elevation: number }
export interface Blocked { wallId: string; kind: 'wall' | 'door' | 'locked-door' }
export interface MoveActorResult {
  subject: MoveSubject
  from: Spot
  to: Spot
  /** 依次经过的点（含起终点）。传送只有终点。 */
  path: Pt[]
  cells: number
  cost: number
  difficultExtra: number
  /** 用哪种移动方式（体系的编号）。 */
  mode?: string
  blocked?: Blocked
}
export interface MoveResult { id: number; intent: MoveIntent; actors: MoveActorResult[] }

/** 谁在哪看：一枚棋子或一个收拢的队伍标记。 */
export interface Observer { subject: MoveSubject; sceneId: string; levelId: string | null; at: Pt; elevation: number; rotation: number }
/** 什么时候要重算。undid = 撤掉的是哪一次移动。 */
export type MoveNotice =
  | { kind: 'move'; move: MoveResult }
  | { kind: 'undo' | 'redo'; move: MoveResult | null }
  | { kind: 'door' | 'walls' | 'level' }
