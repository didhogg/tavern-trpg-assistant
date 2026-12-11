import type { AiPool, AiSendMode } from '../ai/settings'

/**
 * 规则体系模块登记表（按 rule.family 归组）：
 * 同一 TRPG 规则体系下的人物页、人物掷骰（及后续战斗 / 地图 / 活动）成对启用与切换；
 * 自由骰与最近记录始终通用，不隶属任何体系。
 *
 * P11-1 D16：AI 可见性也随体系走，不另起来源表——每个体系在这里多登记「给 AI 的部分」
 * （哪些已启用模块交给 AI、人物页分页、自动预设）。留位模块（战斗 / 地图 / 活动）做完页面再登记进 modules。
 */
export type SystemModuleId = 'people' | 'diceCheck' | 'combat' | 'map' | 'activities'

/** 人物页的一个分页：id、页签名、打开时向小窗要哪些部分（人物页与 AI 读同一份）。 */
export interface PersonTabSpec { id: string; label: string; parts: readonly string[] }

export interface SystemPeopleSpec {
  /** 页头那一栏（核心数值），不是页签，但 AI 按一个分区送。 */
  header: { id: string; label: string }
  tabs: readonly PersonTabSpec[]
}

/** 一套自动预设：规则写在开关树的规则节点上（节点编号见 src/ai/tree.ts）。 */
export interface AiPresetSpec {
  id: string
  label: string
  hint: string
  rules: Readonly<Record<string, AiSendMode>>
  pool: AiPool
  /** 数据池含「开着的库」时默认勾的作者类别（K1：默认只勾法术、怪物）。 */
  kinds: readonly string[]
}

export interface SystemAiSpec {
  /** 交给 AI 的模块（必须是已启用的）。人物掷骰留位：等骰盘接线 AI 文字触发宏时一起做。 */
  sources: ReadonlyArray<SystemModuleId>
  presets: readonly AiPresetSpec[]
  /** 手动 → 半自动且什么都没设时预填的那套（温和默认）。 */
  starter: string
}

export interface SystemModuleSpec {
  family: string
  modules: ReadonlyArray<SystemModuleId>
  people?: SystemPeopleSpec
  ai?: SystemAiSpec
}

const DND5E_TABS: readonly PersonTabSpec[] = [
  { id: 'action', label: '行动', parts: ['actions'] }, { id: 'attr', label: '属性', parts: ['features'] },
  { id: 'bag', label: '背包', parts: ['inventory'] }, { id: 'spell', label: '法术', parts: ['spells'] },
  { id: 'feat', label: '特性', parts: ['features'] }, { id: 'effect', label: '效果', parts: ['effects'] },
  { id: 'bio', label: '背景', parts: ['biography'] }, { id: 'note', label: '笔记', parts: [] },
]

/** D4 四套预设（只用现有数据）。规则节点：people / people/<分组> / people/<分组>/<分区> / entry。 */
const DND5E_PRESETS: readonly AiPresetSpec[] = [
  {
    id: 'balanced', label: '均衡跑团', hint: '队伍核心数值与效果常驻，其余提到才送',
    rules: { 'people/party': 'mention', 'people/party/core': 'constant', 'people/party/effect': 'constant', 'people/party/note': 'off', 'people/npc': 'mention', 'people/enemy': 'mention', entry: 'mention' },
    pool: 'save', kinds: [],
  },
  {
    id: 'lean', label: '极致省 Token', hint: '只有队伍核心数值常驻，NPC 与敌人只给名字',
    rules: { 'people/party': 'mention', 'people/party/core': 'constant', 'people/npc': 'names', 'people/enemy': 'names', entry: 'mention' },
    pool: 'save', kinds: [],
  },
  {
    id: 'explore', label: '开放探索', hint: '队伍核心、特性、背景常驻，资料含开着的库',
    rules: { 'people/party': 'mention', 'people/party/core': 'constant', 'people/party/feat': 'constant', 'people/party/bio': 'constant', 'people/party/note': 'off', 'people/npc': 'mention', 'people/enemy': 'mention', entry: 'mention' },
    pool: 'save+library', kinds: ['spell', 'monster'],
  },
  {
    id: 'full', label: '人物详表全开', hint: '队伍除笔记外全部常驻，NPC 与敌人核心、行动、特性提到才送',
    rules: {
      'people/party': 'constant', 'people/party/note': 'off',
      'people/npc': 'off', 'people/npc/core': 'mention', 'people/npc/action': 'mention', 'people/npc/feat': 'mention',
      'people/enemy': 'off', 'people/enemy/core': 'mention', 'people/enemy/action': 'mention', 'people/enemy/feat': 'mention',
      entry: 'mention',
    },
    pool: 'save', kinds: [],
  },
]

const REGISTRY: Record<string, SystemModuleSpec> = {
  dnd5e: {
    family: 'dnd5e',
    modules: ['people', 'diceCheck'],
    people: { header: { id: 'core', label: '核心数值' }, tabs: DND5E_TABS },
    ai: { sources: ['people'], presets: DND5E_PRESETS, starter: 'balanced' },
  },
}

const EMPTY_MODULES: ReadonlySet<SystemModuleId> = new Set()

export function resolveSystemModules(family: string | null | undefined, kernelReady: boolean): ReadonlySet<SystemModuleId> {
  if (!family || !kernelReady) return EMPTY_MODULES
  const spec = REGISTRY[family]
  return spec ? new Set(spec.modules) : EMPTY_MODULES
}

export function hasSystemModule(family: string | null | undefined, kernelReady: boolean, mod: SystemModuleId): boolean {
  if (!family || !kernelReady) return false
  const spec = REGISTRY[family]
  return !!spec?.modules.includes(mod)
}

/** 体系的整份登记（人物页分页、给 AI 的部分）；没登记的体系 = null。 */
export function systemSpec(family: string | null | undefined): SystemModuleSpec | null {
  return family ? REGISTRY[family] ?? null : null
}
