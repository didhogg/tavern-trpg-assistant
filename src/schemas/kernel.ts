// P3-3 存档里的结算内核段：只存引用、选择、状态与版本；不存条目内容，不存能重算的规则数值。
import { z } from 'zod'

export const kernelRefSchema = z.object({
  kind: z.string().min(1),
  set: z.string().min(1),
  prop: z.string().min(1),
  hash: z.string().min(1),
  label: z.string().optional(),
  author: z.string().optional(),
  /** 这件东西在当前人物里的物品编号；只用于把改动对应回引用，不是作者编号。 */
  itemId: z.string().optional(),
})
export type KernelRef = z.infer<typeof kernelRefSchema>

export const kernelLibrarySchema = z.object({
  rule: z.string().min(1),
  codeSet: z.string().min(1),
  scopes: z.array(z.string()).default([]),
  include: z.array(z.string()).default([]),
  exclude: z.array(z.string()).default([]),
  choices: z.record(z.string(), z.string()).default({}),
})
export type KernelLibrary = z.infer<typeof kernelLibrarySchema>

export const kernelActorStateSchema = z.object({
  /** 人物本身的差别（对比重建出来的基准人物）。 */
  actor: z.record(z.string(), z.unknown()).default({}),
  /** 每件物品的差别：物品编号 → 差别。 */
  items: z.record(z.string(), z.record(z.string(), z.unknown())).default({}),
  /** 每个效果的差别：效果编号 → 差别。 */
  effects: z.record(z.string(), z.record(z.string(), z.unknown())).default({}),
  /** 重建时不存在的物品/效果（玩着玩着新加的东西），原样保留。 */
  itemAdded: z.array(z.record(z.string(), z.unknown())).default([]),
  itemRemoved: z.array(z.string()).default([]),
  effectAdded: z.array(z.record(z.string(), z.unknown())).default([]),
  effectRemoved: z.array(z.string()).default([]),
})
export type KernelActorState = z.infer<typeof kernelActorStateSchema>

/**
 * 人物的取下安排（P6）：一行 = 一项暂时不用的自动项目。只记作者来源（Plutonium 标记 prop|source|hash）
 * + 可选的成长编号 / 等级 / 单项（作者按键记录的键），或这件条目上的效果编号；只写来源 = 整件取下。原始来源与原始选择不动，装回 = 删掉这一行。
 */
export const kernelOffRowSchema = z.object({
  ref: z.string().min(1),
  advancement: z.string().min(1).optional(),
  level: z.number().int().optional(),
  part: z.string().min(1).optional(),
  /** 这件条目上的一个效果（作者的「停用」）。 */
  effect: z.string().min(1).optional(),
  /** 只取下这条效果里的第几个 change（多属性效果）；没有 = 整条效果（旧行为）。 */
  change: z.number().int().nonnegative().optional(),
  /** 取下时界面上这一项的名字（已过显示出口）：取下后作者把它从人物身上撤掉，「已取下」那一行靠它显示；不参与取下判断。 */
  label: z.string().optional(),
})
export type KernelOffRow = z.infer<typeof kernelOffRowSchema>

export const kernelActorSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  /** 建卡时内核生成的种子；读档用它重建。旧存档迁移时用名字。 */
  seed: z.string().default(''),
  refs: z.array(kernelRefSchema).default([]),
  choices: z.record(z.string(), z.unknown()).default({}),
  state: kernelActorStateSchema.default({ actor: {}, items: {}, effects: {}, itemAdded: [], itemRemoved: [], effectAdded: [], effectRemoved: [] }),
  adjustments: z.record(z.string(), z.unknown()).default({}),
  /** 取下安排；旧存档没有 = 什么都没取下。 */
  off: z.array(kernelOffRowSchema).default([]),
  dice: z.array(z.number().int()).default([]),
  /** P6-R（照 DiceCloud）：人物的完整数据（dnd5e actor.toObject()）= 唯一真数据；有它就按它建回，不按引用重建。旧存档没有，第一次写入时补上。 */
  doc: z.record(z.string(), z.unknown()).optional(),
  /** 旧格式（整份条目全文）原样保留；不丢、不猜。 */
  legacy: z.boolean().default(false),
  legacyState: z.record(z.string(), z.unknown()).optional(),
})
export type KernelActor = z.infer<typeof kernelActorSchema>

export const kernelVersionSchema = z.object({
  official: z.string().default(''),
  /**
   * 结算小窗实际读的那套官方资料（sources.ts kernelDataSource，英文）的版本；只给换算缓存用。
   * 另一种语言的官方资料、自制包变了，小窗读到的文件不变，换算结果也不变，所以不算进来。没有（旧数据）→ 换算缓存按 official 算。
   */
  kernelFiles: z.string().optional(),
  brews: z.record(z.string(), z.string()).default({}),
})
export type KernelDataVersion = z.infer<typeof kernelVersionSchema>

export const kernelChangeSchema = z.object({
  action: z.enum(['create', 'update', 'delete']),
  type: z.string().min(1),
  pack: z.string().nullable().default(null),
  parentUuid: z.string().nullable().default(null),
  data: z.unknown(),
})
export type KernelChange = z.infer<typeof kernelChangeSchema>

export const kernelMapOpSchema = z.object({
  scene: z.string().min(1),
  field: z.enum(['tokens', 'regions']),
  id: z.string().min(1),
  before: z.record(z.string(), z.unknown()).nullable(),
  after: z.record(z.string(), z.unknown()).nullable(),
  index: z.number().int().nonnegative().optional(),
})

export const kernelMapUndoSchema = z.object({
  items: z.array(kernelMapOpSchema),
})

export const kernelUndoSchema = z.object({
  at: z.number().int().nonnegative(),
  revision: z.number().int().nonnegative(),
  actorIds: z.array(z.string()),
  before: z.record(z.string(), z.unknown()),
  /** 这次改动前的战役战斗（没有战斗改动时为空）。 */
  combatBefore: z.record(z.string(), z.unknown()).optional(),
  /** P8-7A 联合提交的最小地图对象记录（可选；旧档无此字段完全兼容；禁存整图/笔记/资产）。 */
  mapBefore: kernelMapUndoSchema.optional(),
})
export type KernelUndo = z.infer<typeof kernelUndoSchema>

export const kernelOverrideSchema = z.object({
  target: kernelRefSchema,
  house: kernelRefSchema,
  digest: z.string(),
})
export type KernelOverride = z.infer<typeof kernelOverrideSchema>

export const kernelCombatantSchema = z.object({
  id: z.string().min(1),
  actorId: z.string().min(1),
  name: z.string().optional(),
  initiative: z.number().nullable().default(null),
  defeated: z.boolean().default(false),
  hidden: z.boolean().default(false),
})
export type KernelCombatant = z.infer<typeof kernelCombatantSchema>

/** 战役层只存一份战斗：没有归属人物的战斗改动放这里，最少必要，不扩展战斗功能。 */
export const kernelCombatSchema = z.object({
  id: z.string().nullable().default(null),
  name: z.string().default(''),
  round: z.number().int().nonnegative().default(0),
  turn: z.number().int().nullable().default(null),
  active: z.boolean().default(false),
  combatants: z.array(kernelCombatantSchema).default([]),
})
export type KernelCombat = z.infer<typeof kernelCombatSchema>

export const kernelCampaignSchema = z.object({
  rule: z.string().min(1),
  kernelVersion: z.number().int().nonnegative(),
  library: kernelLibrarySchema,
  dataVersion: kernelVersionSchema.default({ official: '', brews: {} }),
  overrides: z.array(kernelOverrideSchema).default([]),
  actors: z.array(kernelActorSchema).default([]),
  /**
   * 作者整机建好的人物完整数据（驾驶员定 C1 = B′：人物存数据 + 记录来源）：人物编号 → 建好时的整份人物。
   * 读档直接按它建回，不重跑作者流程；人物记录里只放来源、改动、取下安排。放在战役层，撤销快照不含它（每份约 100–200KB）。
   * 旧人物没有这一项，照旧按引用 + 选择重建。
   */
  bases: z.record(z.string(), z.record(z.string(), z.unknown())).default({}),
  combat: kernelCombatSchema.default({ id: null, name: '', round: 0, turn: null, active: false, combatants: [] }),
  revision: z.number().int().nonnegative().default(0),
  undo: z.array(kernelUndoSchema).default([]),
  /** 整个存档的内核段是旧格式（只有整份内容，没有引用/选择/状态差别）。 */
  legacy: z.boolean().default(false),
})
export type KernelCampaign = z.infer<typeof kernelCampaignSchema>
