// 地图块（P8-1；数据合同 docs/handoff/P8-0_地基与探针.md §3，P8-1 执行文档 §1 修正）：存档 workspace.data.map。
//   scenes[]     官方 FVTT Scene.toObject() 原样；所属地图集 = 官方 Scene.folder；插件字段只在 flags["trpg-assistant"]：parent（上级地图 ①）、source（出处）
//                （旧的 star 星标 12-12 晚去掉：存档里留着不删，不再读）
//   folders[]    官方 Folder：type = Scene 且没有上级的 = 地图集（UNIT 2a 补，执行文档 P8-U2a补_地图集）；子文件夹原样保存
//                楼层 = 官方 Level（scene.levels[]），底图 = level.background.src，玩家版 = level.flags["trpg-assistant"].playerImage
//   positions[]  { who, scene, level?, point? }：point 没有 = 只知道在这张图里
//   layers[] journal[] groups[]：后面的 UNIT 用，这里原样保留不碰
// 读：坏的条目不进视图、列进 problems；写：只改按编号找到的那一条，别的（包括读不懂的）原样留着，不丢用户数据。
import { z } from 'zod'

export const MAP_FLAG = 'trpg-assistant'

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)

const levelSchema = z.looseObject({
  _id: z.string().min(1),
  name: z.string(),
  sort: z.number().optional(),
  background: z.looseObject({ src: z.string().nullable().optional() }).optional(),
  flags: z.record(z.string(), z.unknown()).optional(),
})
const sceneSchema = z.looseObject({
  _id: z.string().min(1),
  name: z.string(),
  width: z.number().optional(),
  height: z.number().optional(),
  levels: z.array(z.unknown()).optional(),
  initialLevel: z.string().nullable().optional(),
  folder: z.string().nullable().optional(),
  /** 官方 Scene.sort：同一上级下「手动顺序」（P8-4 4A；整数，官方类洗保留）。 */
  sort: z.number().optional(),
  flags: z.record(z.string(), z.unknown()).optional(),
})
const folderSchema = z.looseObject({
  _id: z.string().min(1),
  name: z.string(),
  type: z.string(),
  folder: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  sorting: z.string().optional(),
  sort: z.number().optional(),
})
export const groupSchema = z.looseObject({
  id: z.string().min(1), name: z.string().min(1), members: z.array(z.string().min(1)).min(1),
})
export type MapGroup = z.infer<typeof groupSchema>
export const positionSchema = z.looseObject({
  who: z.string().min(1),
  at: z.string().optional(),
  radius: z.number().min(0.001).max(0.8).optional(),
  scene: z.string().min(1),
  level: z.string().optional(),
  point: z.object({ x: z.number(), y: z.number() }).optional(),
})

export type LevelData = z.infer<typeof levelSchema>
export type SceneData = z.infer<typeof sceneSchema>
export type PositionData = z.infer<typeof positionSchema>
export type FolderData = z.infer<typeof folderSchema>

/** 存档里的原样地图块（写回用）。 */
export interface MapBlock { scenes: unknown[]; layers: unknown[]; journal: unknown[]; folders: unknown[]; positions: unknown[]; groups: unknown[]; [key: string]: unknown }

/** 读出来给界面 / 计算用的视图。 */
export interface MapView { scenes: SceneData[]; positions: PositionData[]; folders: FolderData[] }

const ARRAYS = ['scenes', 'layers', 'journal', 'folders', 'positions', 'groups'] as const

export function emptyMapBlock(): MapBlock {
  return { scenes: [], layers: [], journal: [], folders: [], positions: [], groups: [] }
}

/** 存档里的 map 段 → 原样块（没有 = 空块；某个数组坏了 = 空数组并记一条问题，原值不覆盖直到用户改这一类）。 */
export function mapBlockOf(raw: unknown): { block: MapBlock; problems: string[] } {
  const problems: string[] = []
  if (raw === undefined || raw === null) return { block: emptyMapBlock(), problems }
  if (!isObject(raw)) return { block: emptyMapBlock(), problems: ['map'] }
  const block: MapBlock = { ...raw, ...emptyMapBlock() }
  for (const key of ARRAYS) {
    const v = raw[key]
    if (v === undefined) continue
    if (Array.isArray(v)) block[key] = v
    else problems.push(`map.${key}`)
  }
  return { block, problems }
}

/** 原样块 → 视图：读不懂的场景 / 位置不进视图，编号列进 problems。 */
export function readMap(raw: unknown): { view: MapView; problems: string[] } {
  const { block, problems } = mapBlockOf(raw)
  const scenes: SceneData[] = []
  block.scenes.forEach((s, i) => { const p = sceneSchema.safeParse(s); if (p.success) scenes.push(p.data); else problems.push(`map.scenes.${i}`) })
  const positions: PositionData[] = []
  block.positions.forEach((s, i) => { const p = positionSchema.safeParse(s); if (p.success) positions.push(p.data); else problems.push(`map.positions.${i}`) })
  const folders: FolderData[] = []
  block.folders.forEach((s, i) => { const p = folderSchema.safeParse(s); if (p.success) folders.push(p.data); else problems.push(`map.folders.${i}`) })
  return { view: { scenes, positions, folders }, problems }
}

/** 插件 flags（没有 = 空对象）。 */
export function pluginFlags(doc: { flags?: Record<string, unknown> } | null | undefined): Record<string, unknown> {
  const f = doc?.flags?.[MAP_FLAG]
  return isObject(f) ? f : {}
}

export const parentOf = (s: SceneData): string | null => { const p = pluginFlags(s).parent; return typeof p === 'string' && p ? p : null }
export const sourceOf = (s: SceneData): string | null => { const p = pluginFlags(s).source; return typeof p === 'string' ? p : null }

/** 楼层（官方 Level），按官方 sort 排（同 sort 保持原顺序）。读不懂的楼层不进来。 */
export function levelsOf(s: SceneData): LevelData[] {
  const out: LevelData[] = []
  for (const l of s.levels ?? []) { const p = levelSchema.safeParse(l); if (p.success) out.push(p.data) }
  return out.map((l, i) => ({ l, i })).sort((a, b) => (a.l.sort ?? 0) - (b.l.sort ?? 0) || a.i - b.i).map((x) => x.l)
}

export const backgroundOf = (l: LevelData): string | null => (typeof l.background?.src === 'string' && l.background.src ? l.background.src : null)
export const playerImageOf = (l: LevelData): string | null => { const p = pluginFlags(l).playerImage; return typeof p === 'string' && p ? p : null }

/** 这一层有没有底图（图片，或 UNIT 3 的瓦片：level.flags["trpg-assistant"].tiles）。 */
export const levelHasBase = (l: LevelData): boolean => !!backgroundOf(l) || isObject(pluginFlags(l).tiles)
/** 空白地图 = 没有任何一层有底图。 */
export const isBlank = (s: SceneData): boolean => !levelsOf(s).some(levelHasBase)

/** 打开这张图时先看哪层：官方 initialLevel，找不到就第一层。 */
export function initialLevelOf(s: SceneData): LevelData | null {
  const levels = levelsOf(s)
  return levels.find((l) => l._id === s.initialLevel) ?? levels[0] ?? null
}

/** 队伍的位置（who = 'party'）。 */
export const PARTY = 'party'
export const partyPosition = (v: MapView): PositionData | null => v.positions.find((p) => p.who === PARTY) ?? null

/** 自动建的「默认地图集」：固定编号（16 位，官方编号格式），同一份数据在战役和各个存档里迁移出同一个编号。 */
export const DEFAULT_ATLAS_ID = 'trpgDefaultAtlas'
export const DEFAULT_ATLAS_NAME = '默认地图集'
/** 一个新的地图集（官方 Folder 原样字段；写进存档前由调用方交官方 Folder 类洗，迁移里直接用）。 */
export function atlasFolder(id: string, name: string, sort = 0): Record<string, unknown> {
  return { _id: id, name, type: 'Scene', description: '', folder: null, sorting: 'a', sort, color: null, flags: {} }
}
