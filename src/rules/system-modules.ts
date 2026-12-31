import type { AiPartMode, AiPool, AiSendMode } from '../ai/settings'
import { REFERENCES } from './dnd5e-notes.generated'
import { dnd5eHolderLevel } from './dnd5e-ai'
import type { SystemAssets } from '../core/assets/registry/categories'
import { foundryCode } from './dnd5e-foundry'
import { ABILITIES, DAMAGE_TYPES, SKILLS, TOOLS } from './dnd5e-notes.generated'
import type { MovementSpec } from '../core/map/movement'
import type { ExploreSpec } from '../core/map/sight-types'
import { IN_ANY_LIGHT, granting, seeing, sensing, sensesOf } from '../core/map/vendor/atlas-lighting/app/gameSystems/senses/senseHelpers'

/**
 * 规则体系模块登记表（按 rule.family 归组）：
 * 同一 TRPG 规则体系下的人物页、人物掷骰（及后续战斗 / 地图 / 活动）成对启用与切换；
 * 自由骰与最近记录始终通用，不隶属任何体系。
 *
 * P11-1 D16：AI 可见性也随体系走，不另起来源表——每个体系在这里多登记「给 AI 的部分」
 * （哪些已启用模块交给 AI、人物页分页、自动预设）。留位模块（战斗 / 地图 / 活动）做完页面再登记进 modules。
 */
// map 只标记体系提供的地图能力。地图页面本身对所有战役开放。
export type SystemModuleId = 'people' | 'diceCheck' | 'combat' | 'map' | 'activities'

/** 人物页的一个分页：id、页签名、打开时向小窗要哪些部分。 */
export interface PersonTabSpec { id: string; label: string; parts: readonly string[] }

export interface SystemPeopleSpec {
  tabs: readonly PersonTabSpec[]
}

/**
 * 人物给 AI 的一块（开关树上每个人下面的分区）。驾驶员 12-11 定：人物文字用作者整机 GG Sheet Export 的导出，
 * 按导出自己的「## 小标题」切块——sheet = 那个小标题的作者语言键（不认字）；head = 导出页头（名字、种族职业等级一行）并进这块；
 * bio = 背景页其余几栏补进这块；status = 当前状况（状况 / 效果 / 力竭）。
 */
export interface AiPeopleZone {
  id: string
  label: string
  sheet?: string
  head?: true
  bio?: true
  status?: true
  /** 这一块在人物页的哪里（T6 原位眼睛按这个找）：分页编号（people.tabs 的 id），或 'head' = 页头。 */
  at: string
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
  /** 交给 AI 的模块（必须是已启用的）。掷骰等一次性结果不进开关树：结果出来时按「结果一并填入输入框」进酒馆输入框（驾驶员 12-11）。 */
  sources: ReadonlyArray<SystemModuleId>
  /** 人物模块给 AI 的分块（每个人一样）；另外每个分类有一块名单（tree 节点 people/<分类>/list）。 */
  people?: readonly AiPeopleZone[]
  presets: readonly AiPresetSpec[]
  /** 手动 → 半自动且什么都没设时预填的那套（温和默认）。 */
  starter: string
  /**
   * 资料条目按作者分块后，自动 / 半自动里各块的默认送法（P11-2 ④；手动模式一律跟条目，点亮什么送什么）：
   * fluff = 描述那一段；overLevel = 带等级、且高于持有者等级的块（没有持有者 = 都算高于）。其余块跟条目。
   */
  partDefaults: { fluff: AiPartMode; overLevel: AiPartMode }
  /** 持有者等级：存档人物身上和这条资料对应的那一件（itemId，存档池记下的）在几级；没有 = null。 */
  holderLevel?: (actorDoc: Record<string, unknown>, itemId: string) => number | null
}

/**
 * 体系能给地图的资料来源（P8-3 2B，设计 D09-4 / D16）：「资料库」= 作者资料里标成地图的图（书 / 冒险的 map / mapPlayer）。
 * formats = 这个体系的资料库用哪些数据格式（library/formats.ts 登记的编号）；格式不在登记里的资料集，库页不出现地图类别、工作台不出现页签④。
 */
export interface SystemMapSource {
  kind: 'library'
  formats: readonly string[]
  /** 这个体系的地图数据格式读取器（core/map/sources/registry.ts 里写了 system 的读取器，都要在这里列出，单元测试核对不许漏）。 */
  dataReaders: readonly string[]
}

/** 笔记里这个体系多出来的写法（支线 1，稿 §5.4.3）：单子里列哪几种、打什么字会变、技能和伤害类型叫什么、卡片上写哪几项。骰式、几率、随机表、名字、网址是通用的，不在这里。 */
export interface SystemNotesSpec {
  pills: readonly { id: 'check' | 'save' | 'dc' | 'damage' | 'hit' | 'initiative' | 'recharge'; label: string; sample: string }[]
  /** tag = 作者标签里写的英文名，check = 骰盘用的编号，label = 显示的字。 */
  skills: readonly { tag: string; check: string; label: string }[]
  abilities: readonly { tag: string; label: string }[]
  /** 小窗里点一下就填上的几档难度。 */
  dcs: readonly { value: number; label: string }[]
  /** tag = 骰盘用的编号。 */
  tools: readonly { tag: string; label: string }[]
  damageTypes: readonly { tag: string; label: string }[]
  /** 卡片上写哪几项（类别 → 哪几格）。field = 条目里的路径，几种写法用 | 隔开，取第一个有值的。 */
  cardFields: Readonly<Record<string, readonly { label: string; field: string }[]>>
  /** 列成一张表时要多一列“数量”的类别。 */
  countFor: readonly string[]
  /** 导入的 Foundry 日志里，这个体系自己的括号写法（[[/check …]]、&Reference[…]）→ 作者标签；认不全 = null。 */
  foundry?: (code: string) => string | null
}

/** 能直接拖上地图的资料条目类别，和从一条资料里读棋子起始数值的办法（读不出的留空）。 */
/** 资料棋子能按什么筛。取出的是代号；中文名从 names 指的地方取（种族格式里哪一项 / 类别名 / 原样）。 */
export interface TokenFacet { id: string; label: string; names: 'entry' | 'raw' | { raceField: string }; values: (item: Record<string, unknown>) => string[] }
/** 能按什么排、按什么取范围。number = 可以取「从几到几」。 */
export interface TokenSort { id: string; label: string; range?: boolean; key?: (item: Record<string, unknown>) => number | null; text?: (n: number) => string }
export interface SystemTokenSpec {
  /** 按钮上写的规则名（「套用 5e 资料…」）。 */
  sheet: string
  facets: readonly TokenFacet[]
  sorts: readonly TokenSort[]
  entries: ReadonlyArray<{ prop: string; label: string; disposition: number }>
  stats: (item: Record<string, unknown>) => { hp?: number; ac?: number; speed?: string; moves?: Record<string, number>; size?: number; senses?: string[] }
  /** 移动方式（P8-6B）：没登记 = 只量距离。 */
  movement?: MovementSpec
  /** 一组移动方式（方式键 → 数值）写成卡片上那一句；一个都没有 = 不写。 */
  speed: (speeds: Record<string, unknown> | null | undefined) => string | undefined
}

export interface SystemActionCapability {
  family: string
  /** 是否支持通用行动向导（活动读取、施放与目标结算）。 */
  supportsWorkflow: boolean
  /** 共享行动目录的默认分组模式。 */
  defaultView: 'category' | 'origin' | 'economy'
  /** 是否支持从地图挑选目标 / 模板 / 传送 / 召唤。 */
  supportsMapPick: boolean
  /** 能力显示名称（供提示文案使用）。 */
  label: string
}

export interface SystemModuleSpec {
  family: string
  modules: ReadonlyArray<SystemModuleId>
  people?: SystemPeopleSpec
  ai?: SystemAiSpec
  /** modules 含 map 时，这个体系能从哪些来源选地图导入。没登记 = 地图页只有文件 / 空白图这两种添加方式。 */
  mapSources?: ReadonlyArray<SystemMapSource>
  /** 笔记里的药丸和卡片。没登记 = 笔记里只有通用的那几种。 */
  notes?: SystemNotesSpec
  /** 地图上直接从资料库拖的棋子。没登记 = 左栏【资料】不出现。 */
  tokens?: SystemTokenSpec
  /** 行动读取与向导能力（P8-7A §0.4）：没登记 = 明确降级，不编造动作。 */
  actions?: SystemActionCapability
  /** 地图探索用的数值（光源、翻越、身高）。没登记 = 没有常用光源预设，墙只按数字判断能不能飞过。 */
  explore?: ExploreSpec
  /** 素材库的默认分类与旧分类映射（返修 §0.3-3）：分类由体系登记，素材系统不再自己带「队伍 / NPC / 敌人」。 */
  assets?: SystemAssets
}

/**
 * dnd5e 的素材分类。依据（返修 §0.4）：Foundry dnd5e 的角色 / 载具类型、DND5E.creatureTypes（生物类型由资料格式表给中文名，见 rules/creature-types.ts）、
 * 5etools 的作者类别（怪物 / 载具 / 物件都有棋子图规则）。这是产品导航分类，不是 5e 官方分类；最终分组等设计稿定，改这里一处即可。
 */
const DND5E_ASSETS: SystemAssets = {
  family: 'dnd5e',
  label: 'D&D 5e',
  formats: ['5etools'],
  categories: {
    portrait: [{ id: 'creature', name: '生物', dynamic: 'creatureTypes' }, { id: 'vehicle', name: '载具' }, { id: 'object', name: '物件' }],
    token: [{ id: 'creature', name: '生物', dynamic: 'creatureTypes' }, { id: 'vehicle', name: '载具' }, { id: 'object', name: '物件' }],
  },
  // 作者的条目类别（5etools 的 monster / vehicle / object 都有棋子图规则）→ 默认落点；怪物再按生物类型细到子分类
  suggest: [
    { props: ['monster'], uses: ['portrait', 'token'], category: 'creature', typeFrom: 'creatureType' },
    { props: ['vehicle'], uses: ['portrait', 'token'], category: 'vehicle' },
    { props: ['object'], uses: ['portrait', 'token'], category: 'object' },
  ],
  // 旧默认「敌人 › 某生物类型」= 现在「生物 › 同一生物类型」（类型值同一份资料）；队伍 / NPC / 敌人本身 / 其他无法确定等价，保留为旧分类
  legacy: [{ from: '^default:(portrait|token):enemy:(.+)$', to: 'sys:dnd5e:$1:creature:$2' }],
}

/** 5etools 的体型字母 → 占几格。 */
const DND5E_SPACE: Record<string, number> = { T: 0.5, S: 1, M: 1, L: 2, H: 3, G: 4 }
/** 走路以外的移动方式叫什么：取官方规则条目名（「飞行速度」去掉「速度」）。 */
const moveName = (key: string): string => REFERENCES.find((r) => r.tag === `${key}speed`)?.raw.replace(/^\{@variantrule /, '').replace(/速度\|.*$/, '') ?? key
/** 走得动就只写走路；走不动、又有别的方式 = 写最快的那一种。 */
function dnd5eSpeed(speeds: Record<string, unknown> | null | undefined): string | undefined {
  const feet = (v: unknown): number | undefined => { const n = typeof v === 'object' && v ? (v as { number?: unknown }).number : v; return typeof n === 'number' && Number.isFinite(n) ? n : undefined }
  const walk = feet(speeds?.walk)
  if (walk) return `${walk} 尺`
  const best = ['fly', 'swim', 'climb', 'burrow'].map((key) => ({ key, n: feet(speeds?.[key]) ?? 0 })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n)[0]
  return best ? `${moveName(best.key)} ${best.n} 尺` : walk === 0 ? '0 尺' : undefined
}
/** 5etools 原样：cr 字符串或 { cr }；"1/8" 按数值。 */
function dnd5eCr(item: Record<string, unknown>): number | null {
  const raw = (item.cr as { cr?: unknown } | undefined)?.cr ?? item.cr
  const m = /^(\d+)(?:\/(\d+))?$/.exec(String(raw ?? ''))
  return m ? Number(m[1]) / Number(m[2] ?? 1) : null
}
const letters = (v: unknown): string[] => (Array.isArray(v) ? v : [v]).filter((x): x is string => typeof x === 'string')
/** 生物类型：字符串、{ type: 字符串 } 或 { type: { choose } }。 */
function dnd5eTypes(item: Record<string, unknown>): string[] {
  const t = item.type as string | { type?: unknown } | undefined
  if (typeof t === 'string') return [t]
  const inner = t?.type as string | { choose?: unknown } | undefined
  return typeof inner === 'string' ? [inner] : letters(inner?.choose)
}
/** 官方 CONFIG.DND5E.movementTypes：jump 标着隐藏不列；爬、游没有专门速度时按走路算、每格多花一格。 */
const DND5E_MOVES: MovementSpec = {
  modes: [
    { id: 'walk', label: '走路', icon: 'walk' }, { id: 'burrow', label: '掘地', icon: 'burrow' }, { id: 'climb', label: '攀爬', icon: 'climb', walkFallback: true },
    { id: 'fly', label: '飞行', icon: 'fly', airborne: true }, { id: 'swim', label: '游泳', icon: 'swim', walkFallback: true },
  ],
}
// 常用光源照 Atlas 的 5e 灯光表（src/app/gameSystems/lightPresets/dnd5e.ts 和 lightPresetHelpers.ts，AGPL-3.0-only；
//   数值依 SRD 5.2.1，微光写外圈半径，常用的四种在前），中文名用资料库里的；动画换成官方灯的动画名（candle→flame，magic→energy）。
//   翻越：5 尺内的矮墙能翻过去，多花 5 尺；身高按体型占格。
const CANDLE = { color: '#ffb347', animation: 'flame', intensity: 0.9 } as const
const TORCH = { color: '#ff9a3c', animation: 'torch' } as const
const LANTERN = { color: '#ffd28a' } as const
const SPELL = { color: '#8fb8ff', animation: 'energy' } as const
const STEADY = { color: '#fff1d6' } as const
// 感官照 Atlas 的 5e 表（src/app/gameSystems/senses/dnd5e.ts，AGPL-3.0-only；依 SRD 5.2.1），中文名用资料库里的
const DND5E_SENSES = sensesOf('dnd5e', {
  darkvision: { name: '黑暗视觉', description: '范围内微光当亮光、黑暗当微光，黑暗里只分灰度。', ...seeing({ bright: 'normal', dim: 'as-bright', dark: 'as-dim', magicalDark: 'none' }, 'monochrome'), range: 'required', defaultRange: 60, role: 'darkvision' },
  blindsight: { name: '盲视', description: '范围内不靠光就能感知一切，隐形的也行；墙挡得住。', ...seeing(IN_ANY_LIGHT), seesInvisible: true, worksWhileBlinded: true, range: 'required', defaultRange: 60 },
  tremorsense: { name: '震颤感知', description: '隔墙感到范围内地面上的生物，只看得出轮廓。', ...sensing(), range: 'required', defaultRange: 60, ignores: 'airborne', role: 'tremorsense' },
  truesight: { name: '真实视觉', description: '范围内黑暗、魔法黑暗和隐形的都看得见。', ...seeing(IN_ANY_LIGHT), seesInvisible: true, range: 'required', defaultRange: 120 },
  'devils-sight': { name: '魔鬼视界', description: '范围内黑暗和魔法黑暗里照常看见。', ...seeing(IN_ANY_LIGHT), range: 'required', defaultRange: 120 },
  'see-invisibility': { name: '识破隐形', description: '眼睛看得到的地方，隐形的也看得见。', ...granting('see-invisible') },
})
const DND5E_EXPLORE: ExploreSpec = {
  lights: [
    { id: 'dnd5e-candle', label: '蜡烛', bright: 5, dim: 10, ...CANDLE },
    { id: 'dnd5e-torch', label: '火把', bright: 20, dim: 40, ...TORCH },
    { id: 'dnd5e-hooded-lantern', label: '附盖提灯', bright: 30, dim: 60, ...LANTERN },
    { id: 'dnd5e-light', label: '光亮术', bright: 20, dim: 40, ...SPELL },
    { id: 'dnd5e-lamp', label: '油灯', bright: 15, dim: 45, color: '#ffc46b' },
    { id: 'dnd5e-continual-flame', label: '不灭明焰', bright: 20, dim: 40, color: '#ffc46b' },
    { id: 'dnd5e-daylight', label: '昼明术', bright: 60, dim: 120, ...STEADY, priority: 1 },
    { id: 'dnd5e-darkness', label: '黑暗术', bright: 0, dim: 15, color: '#8f7cf0', darkness: true },
    { id: 'dnd5e-bullseye-lantern', label: '牛眼提灯', bright: 60, dim: 120, angle: 53, ...LANTERN },
  ],
  vault: { maxFt: 5, costFt: 5 },
  heights: [{ maxCells: 1, ft: 5 }, { maxCells: 2, ft: 10 }, { maxCells: Infinity, ft: 15 }],
  senses: DND5E_SENSES,
  partySenses: [{ id: 'dnd5e-darkvision', range: 60 }],
  // 60 尺、3 格是主规划定的；2 英里出自 2014 版《城主指南》的户外能见度
  reach: { indoorFt: 60, farCellFt: 50, farCells: 3, outdoorMiles: 2 },
}
const SIZE_ORDER = ['F', 'D', 'T', 'S', 'M', 'L', 'H', 'G', 'C', 'V']
const DND5E_TOKENS: SystemTokenSpec = {
  speed: dnd5eSpeed,
  facets: [
    { id: 'kind', label: '类别', names: 'entry', values: () => [] },
    { id: 'type', label: '生物类型', names: { raceField: 'creatureTypes' }, values: dnd5eTypes },
    { id: 'size', label: '体型', names: { raceField: 'size' }, values: (item) => letters(item.size) },
    { id: 'source', label: '来源', names: 'raw', values: () => [] },
  ],
  sorts: [
    { id: 'name', label: '名称' },
    { id: 'cr', label: '挑战等级', range: true, key: dnd5eCr, text: (n) => (n > 0 && n < 1 ? `1/${Math.round(1 / n)}` : String(n)) },
    { id: 'size', label: '体型', key: (item) => { const at = SIZE_ORDER.indexOf(letters(item.size)[0] ?? ''); return at < 0 ? null : at } },
    { id: 'source', label: '来源' },
  ],
  sheet: '5e',
  movement: DND5E_MOVES,
  entries: [{ prop: 'monster', label: '生物', disposition: -1 }, { prop: 'vehicle', label: '载具', disposition: 0 }, { prop: 'object', label: '物件', disposition: 0 }],
  stats: (item) => {
    // 5etools 原样：hp { average | special }；ac [数 | {ac}] 或数；speed 数 | { walk, fly, … }；size 字母或字母数组
    const num = (v: unknown): number | undefined => (typeof v === 'number' && Number.isFinite(v) ? v : undefined)
    const hpRaw = item.hp as { average?: unknown; special?: unknown } | number | undefined
    const hp = typeof hpRaw === 'object' && hpRaw ? num(hpRaw.average) ?? (/^\d+$/.test(String(hpRaw.special ?? '')) ? Number(hpRaw.special) : undefined) : num(hpRaw)
    const first = Array.isArray(item.ac) ? item.ac[0] : item.ac
    const ac = num(first) ?? num((first as { ac?: unknown } | undefined)?.ac)
    const sp = item.speed as number | Record<string, unknown> | undefined
    const speeds = typeof sp === 'number' ? { walk: sp } : sp
    const speed = dnd5eSpeed(speeds)
    // 原文里一种方式可能是数，也可能是 { number, condition }
    const moves = Object.fromEntries(Object.entries(speeds ?? {}).flatMap(([k, v]) => { const n = num(v) ?? num((v as { number?: unknown } | null)?.number); return n !== undefined && DND5E_MOVES.modes.some((m) => m.id === k) ? [[k, n] as const] : [] }))
    const size = DND5E_SPACE[String((Array.isArray(item.size) ? item.size[0] : item.size) ?? '')]
    return { ...(letters(item.senses).length ? { senses: letters(item.senses) } : {}), ...(hp !== undefined ? { hp } : {}), ...(ac !== undefined ? { ac } : {}), ...(speed ? { speed } : {}), ...(Object.keys(moves).length ? { moves } : {}), ...(size !== undefined ? { size } : {}) }
  },
}

const DND5E_TABS: readonly PersonTabSpec[] = [
  { id: 'action', label: '行动', parts: ['actions'] }, { id: 'attr', label: '属性', parts: ['features'] },
  { id: 'bag', label: '背包', parts: ['inventory'] }, { id: 'spell', label: '法术', parts: ['spells'] },
  { id: 'feat', label: '特性', parts: ['features'] }, { id: 'effect', label: '效果', parts: ['effects'] },
  { id: 'bio', label: '背景', parts: ['biography'] }, { id: 'notes', label: '笔记', parts: [] }, { id: 'related', label: '关联', parts: [] },
]

const DND5E_AI_PEOPLE: readonly AiPeopleZone[] = [
  { id: 'core', label: '核心数值', sheet: 'GGSE.Combat', head: true, at: 'head' },
  { id: 'abilities', label: '属性', sheet: 'GGSE.Abilities', at: 'attr' },
  { id: 'skills', label: '技能', sheet: 'GGSE.Skills', at: 'attr' },
  { id: 'traits', label: '特质', sheet: 'GGSE.Traits', at: 'attr' },
  { id: 'attacks', label: '攻击', sheet: 'GGSE.Attacks', at: 'action' },
  { id: 'spells', label: '法术', sheet: 'GGSE.Spells', at: 'spell' },
  { id: 'features', label: '特性', sheet: 'GGSE.Features', at: 'feat' },
  { id: 'inventory', label: '物品', sheet: 'GGSE.Inventory', at: 'bag' },
  { id: 'bio', label: '背景', sheet: 'GGSE.Biography', bio: true, at: 'bio' },
  { id: 'status', label: '当前状况', status: true, at: 'effect' },
]

/** D4 四套预设（只用现有数据）。规则节点：people / people/<分组> / people/<分组>/<分区>（含 list = 名单）/ entry。 */
const LISTS = { 'people/party/list': 'constant', 'people/npc/list': 'constant', 'people/enemy/list': 'constant' } as const
const DND5E_PRESETS: readonly AiPresetSpec[] = [
  {
    id: 'balanced', label: '均衡跑团', hint: '各分类名单与队伍核心数值、当前状况常驻，其余提到才送',
    rules: { ...LISTS, 'people/party': 'mention', 'people/party/core': 'constant', 'people/party/status': 'constant', 'people/npc': 'mention', 'people/enemy': 'mention', entry: 'mention' },
    pool: 'save', kinds: [],
  },
  {
    id: 'lean', label: '极致省 Token', hint: '各分类名单与队伍核心数值常驻，NPC 与敌人只给名字',
    rules: { ...LISTS, 'people/party': 'mention', 'people/party/core': 'constant', 'people/npc': 'names', 'people/enemy': 'names', entry: 'mention' },
    pool: 'save', kinds: [],
  },
  {
    id: 'explore', label: '开放探索', hint: '名单与队伍核心、特性、背景常驻，资料含开着的库',
    rules: { ...LISTS, 'people/party': 'mention', 'people/party/core': 'constant', 'people/party/status': 'constant', 'people/party/features': 'constant', 'people/party/bio': 'constant', 'people/npc': 'mention', 'people/enemy': 'mention', entry: 'mention' },
    pool: 'save+library', kinds: ['spell', 'monster'],
  },
  {
    id: 'full', label: '人物详表全开', hint: '队伍全部常驻，NPC 与敌人核心、攻击、特性、状况提到才送',
    rules: {
      ...LISTS,
      'people/party': 'constant',
      'people/npc': 'off', 'people/npc/core': 'mention', 'people/npc/attacks': 'mention', 'people/npc/features': 'mention', 'people/npc/status': 'mention',
      'people/enemy': 'off', 'people/enemy/core': 'mention', 'people/enemy/attacks': 'mention', 'people/enemy/features': 'mention', 'people/enemy/status': 'mention',
      entry: 'mention',
    },
    pool: 'save', kinds: [],
  },
]

const DND5E_NOTES: SystemNotesSpec = {
  pills: [
    { id: 'damage', label: '伤害', sample: '2d6 火焰伤害' }, { id: 'hit', label: '命中', sample: '命中 +5' }, { id: 'check', label: '检定', sample: 'DC 15 察觉' }, { id: 'save', label: '豁免', sample: 'DC 13 敏捷豁免' },
    { id: 'initiative', label: '先攻', sample: '先攻 +2' }, { id: 'recharge', label: '恢复骰', sample: '5–6 恢复' }, { id: 'dc', label: '只写难度', sample: 'DC 15' },
  ],
  // 官方规则书「典型难度」那张表
  dcs: [{ value: 5, label: '非常容易' }, { value: 10, label: '容易' }, { value: 15, label: '中等' }, { value: 20, label: '困难' }, { value: 25, label: '非常困难' }, { value: 30, label: '几乎不可能' }],
  skills: SKILLS, abilities: ABILITIES, tools: TOOLS, damageTypes: DAMAGE_TYPES,
  countFor: ['monster'],
  cardFields: { monster: [{ label: '护甲', field: 'ac.0.ac|ac.0' }, { label: '生命', field: 'hp.average|hp.special' }, { label: '挑战', field: 'cr.cr|cr' }] },
}

const DND5E_ACTIONS: SystemActionCapability = {
  family: 'dnd5e',
  supportsWorkflow: true,
  defaultView: 'category',
  supportsMapPick: true,
  label: 'D&D 5e 行动',
}

const REGISTRY: Record<string, SystemModuleSpec> = {
  dnd5e: {
    family: 'dnd5e',
    modules: ['people', 'diceCheck', 'map'],
    mapSources: [{ kind: 'library', formats: ['5etools'], dataReaders: ['5etools-maps'] }],
    people: { tabs: DND5E_TABS },
    tokens: DND5E_TOKENS,
    actions: DND5E_ACTIONS,
    explore: DND5E_EXPLORE,
    assets: DND5E_ASSETS,
    notes: { ...DND5E_NOTES, foundry: foundryCode(DND5E_NOTES) },
    ai: { sources: ['people'], people: DND5E_AI_PEOPLE, presets: DND5E_PRESETS, starter: 'balanced', partDefaults: { fluff: 'names', overLevel: 'names' }, holderLevel: dnd5eHolderLevel },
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

/** 这个数据格式的资料库里有没有可选的地图（任一体系登记了它）。库页的地图类别、阅读器的地图按钮按它决定出不出现，未开战役也一样。 */
export function libraryHasMaps(format: string | null | undefined): boolean {
  return !!format && Object.values(REGISTRY).some((spec) => spec.modules.includes('map') && !!spec.mapSources?.some((m) => m.kind === 'library' && m.formats.includes(format)))
}

/** 这个体系的地图页要不要有「从资料库选取」页签：体系登记了资料库来源，且战役当前的资料集格式在登记里。 */
export function mapLibraryTab(family: string | null | undefined, format: string | null | undefined): boolean {
  const spec = family ? REGISTRY[family] : null
  return !!spec && spec.modules.includes('map') && !!format && !!spec.mapSources?.some((m) => m.kind === 'library' && m.formats.includes(format))
}

/** 这个体系登记了资料库地图来源（不看战役当前的资料集格式）：资料集还没读出来时先按它决定页签④出不出现。 */
export function familyHasLibraryMaps(family: string | null | undefined): boolean {
  const spec = family ? REGISTRY[family] : null
  return !!spec && spec.modules.includes('map') && !!spec.mapSources?.some((m) => m.kind === 'library')
}

/** 这个体系在笔记里登记的药丸和卡片；没登记 = null（笔记里只有通用的那几种）。 */
export const systemTokens = (family: string | null | undefined): SystemTokenSpec | null => systemSpec(family)?.tokens ?? null
export const systemActions = (family: string | null | undefined): SystemActionCapability | null => systemSpec(family)?.actions ?? null
export const systemExplore = (family: string | null | undefined): ExploreSpec | null => systemSpec(family)?.explore ?? null
export const systemNotes = (family: string | null | undefined): SystemNotesSpec | null => systemSpec(family)?.notes ?? null

/** 一个体系登记了的全部地图数据读取器。 */
export const systemMapReaders = (family: string): readonly string[] => REGISTRY[family]?.mapSources?.flatMap((m) => m.dataReaders) ?? []
/** 所有登记了地图来源的体系编号。 */
export const mapSystemFamilies = (): string[] => Object.entries(REGISTRY).filter(([, spec]) => spec.mapSources?.length).map(([family]) => family)

/** 全部已登记体系的素材分类（素材目录 AssetCatalog 用）。 */
export function systemAssetSpecs(): SystemAssets[] {
  return Object.values(REGISTRY).flatMap((spec) => (spec.assets ? [spec.assets] : []))
}
