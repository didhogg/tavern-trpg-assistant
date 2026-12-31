// 行动向导 × 地图 统一数据结构（P8-7A 第一批）：纯 TypeScript，不依赖 Vue / Pinia / Foundry。
import type { EntryRef } from '../../library/scopes'
import type { CheckAdvMode, CheckDieSummary } from '../../rules/kernel/checks'
import type { TokenRuntime } from '../map/token-data'
import type { TemplateShape } from '../map/objects'
import type { SheetEdit } from '../../rules/kernel/frame/commands-sheet'

export type MapPickMode = 'target' | 'template' | 'teleport' | 'summon'

export interface ActionPersonTarget {
  id: string
  kind: 'person'
  actorId: string
  tokenId?: string
  sceneId?: string
  name: string
  category?: 'party' | 'npc' | 'enemy'
  ac?: number
}

export interface ActionTokenTarget {
  id: string
  kind: 'token'
  sceneId: string
  tokenId: string
  name: string
  entryRef?: EntryRef
  ac: number | null
  hp: { value: number; max: number; temp: number } | null
  /** 豁免调整值（null = 原件缺失或尚未准备出来，禁止臆造 0）。 */
  saveMods: Record<string, number | null>
  traits?: { di: string[]; dr: string[]; dv: string[]; ci: string[] }
  runtime: TokenRuntime
}

export interface ActionManualTarget {
  id: string
  kind: 'manual'
  name: string
  ac?: number | null
}

/** 唯一三类目标联合类型：同步人物进内核，独立棋子记在棋子自身，手填目标仅记战报。 */
export type ActionTarget = ActionPersonTarget | ActionTokenTarget | ActionManualTarget

/** 最小对象级地图补丁（绝不含整张地图快照、笔记或资产）。 */
export interface KernelMapOp {
  scene: string
  field: 'tokens' | 'regions'
  id: string
  before: Record<string, unknown> | null
  after: Record<string, unknown> | null
  /** 删除后恢复原位时记录集合下标。 */
  index?: number
}

export interface KernelMapUndo {
  items: KernelMapOp[]
}

/** 独立棋子豁免掷骰结果（仅存于向导草稿，不塞进内核 save:<tokenId>）。 */
export interface TokenSaveDraft {
  mode: CheckAdvMode
  manualPassed: boolean | null
  ability: string | null
  mod: number | null
  dc: number
  total: number | null
  passed: boolean | null
  formula: string
  dice?: CheckDieSummary[]
}

/** 地图传送草稿。 */
export interface TeleportDraft {
  sceneId: string
  levelId: string | null
  tokenId: string
  from: { x: number; y: number }
  to: { x: number; y: number }
  distanceUnits: number | null
  unitsLabel: string
  softWarnings: string[]
}

/** 地图召唤草稿（每次施放一个唯一 summonCastId，绝不误删野生同模板棋子）。 */
export interface SummonPlacementDraft {
  sceneId: string
  levelId: string | null
  summonCastId: string
  profileId: string | null
  profileName: string
  actorUuid: string | null
  entryRef?: EntryRef
  positions: Array<{ x: number; y: number }>
  tokenSize: { width: number; height: number }
  tokenBaseName: string
  tokenSrc?: string
  runtime?: TokenRuntime
  disposition?: number
  concentration?: boolean
}

/** 地图模板草稿。 */
export interface TemplatePlacementDraft {
  sceneId: string
  levelId: string | null
  regionId: string
  shape: TemplateShape
  color: string
  clipWalls: boolean
  keepOnMap: boolean
  isEmanation: boolean
  durationLabel: string
  concentration: boolean
  name: string
}

/** 地图挑选草稿（随行动草稿共存，切步或取消重选不丢）。 */
export interface ActionMapDraft {
  teleport: TeleportDraft | null
  summon: SummonPlacementDraft | null
  template: TemplatePlacementDraft | null
  tokenSaves: Record<string, TokenSaveDraft>
  tokenEffects: Record<string, SheetEdit[]>
  /** 多目标/飞弹分配（如魔法飞弹 3 发：2 发给 A、1 发给 B）。键 = ActionTarget.id。 */
  missileCounts: Record<string, number>
}

export interface TokenTargetOutcome {
  targetId: string
  sceneId: string
  tokenId: string
  name: string
  hpBefore: number
  hpAfter: number
  tempBefore: number
  tempAfter: number
  max: number
  multiplier: number
  missiles: number
  rawDamage: number
  appliedDamage: number
  notes: string[]
  savePassed: boolean | null
  effectsAdded: string[]
}

export interface ActionPlan {
  /** 只含 kind === 'person' 的编号，绝不包含 tokenId 或 manual target id。 */
  personTargetIds: string[]
  /** 独立棋子与传送/召唤/模板的最小地图对象操作。 */
  mapOps: KernelMapOp[]
  /** 独立棋子结算预览与战报明细。 */
  tokenOutcomes: TokenTargetOutcome[]
  /** 手填目标战报明细（零存档写入）。 */
  manualOutcomes: Array<{ targetId: string; name: string; missiles: number; note: string }>
  /** 汇总追加行（传送 / 召唤 / 留图模板 / 独立棋子 / 手填目标）。 */
  reportLines: string[]
  /** 是否有任何地图写入。 */
  hasMapChanges: boolean
}
