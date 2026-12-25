import { TrpgError } from './errors'
import { migrateAtlasV12 } from './map/atlas'
import { DEFAULT_ATLAS_ID, DEFAULT_ATLAS_NAME, atlasFolder } from './map/data'
import { snapshotHash } from './snapshot-hash'
import { SCHEMA_VERSIONS, type RecordKind } from '../schemas/common'

export type Migration = (record: Record<string, unknown>) => Record<string, unknown>
/** 键为"从哪个版本升级"，值把记录升到下一版。 */
export type MigrationTable = Record<RecordKind, Record<number, Migration>>

const isObject = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value)

/** 5→6：旧存档里的人物还是整份条目全文。原样保留到 legacyState，标旧格式；不丢、不猜。 */
function kernelV6(record: Record<string, unknown>, holderKey: 'data' | 'snapshot'): Record<string, unknown> {
  const holder = isObject(record[holderKey]) ? record[holderKey] as Record<string, unknown> : null
  const kernel = holder && isObject(holder.kernel) ? holder.kernel as Record<string, unknown> : null
  if (!holder || !kernel) return record
  const actors = Array.isArray(kernel.actors) ? kernel.actors : []
  let legacy = kernel.legacy === true
  const nextActors = actors.map((actor) => {
    if (!isObject(actor)) return actor
    const state = actor.state
    if (!isObject(state)) return actor
    const full = Array.isArray(state.items) || Array.isArray(state.effects) || Array.isArray(state.actor)
    if (!full) return actor
    legacy = true
    return { ...actor, state: {}, legacy: true, legacyState: state }
  })
  return { ...record, [holderKey]: { ...holder, kernel: { ...kernel, actors: nextActors, legacy } } }
}

/** 6→7（T3）：人物种子记进存档；旧存档没有种子，按建卡旧规则用名字。 */
function kernelV7(record: Record<string, unknown>, holderKey: 'data' | 'snapshot'): Record<string, unknown> {
  const holder = isObject(record[holderKey]) ? record[holderKey] as Record<string, unknown> : null
  const kernel = holder && isObject(holder.kernel) ? holder.kernel as Record<string, unknown> : null
  if (!holder || !kernel || !Array.isArray(kernel.actors)) return record
  const actors = kernel.actors.map((actor) => isObject(actor) ? { ...actor, seed: typeof actor.seed === 'string' && actor.seed ? actor.seed : String(actor.name ?? actor.id ?? '') } : actor)
  return { ...record, [holderKey]: { ...holder, kernel: { ...kernel, actors } } }
}

/** 7→8（T4）：状态差别里的物品 ID 改成作者引用键；旧存档用 refs.itemId 对照。 */
function kernelV8(record: Record<string, unknown>, holderKey: 'data' | 'snapshot'): Record<string, unknown> {
  const holder = isObject(record[holderKey]) ? record[holderKey] as Record<string, unknown> : null
  const kernel = holder && isObject(holder.kernel) ? holder.kernel as Record<string, unknown> : null
  if (!holder || !kernel || !Array.isArray(kernel.actors)) return record
  const actors = kernel.actors.map((actor) => {
    if (!isObject(actor) || !isObject(actor.state) || !Array.isArray(actor.refs)) return actor
    const map = new Map<string, string>()
    for (const ref of actor.refs) {
      if (!isObject(ref) || typeof ref.itemId !== 'string') continue
      if (typeof ref.kind === 'string' && typeof ref.hash === 'string') map.set(ref.itemId, `ref:${ref.kind}|${ref.hash}`)
    }
    if (!map.size) return actor
    const state = actor.state as Record<string, unknown>
    const items = isObject(state.items) ? state.items : {}
    const nextItems: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(items)) nextItems[map.get(key) ?? key] = value
    const removed = Array.isArray(state.itemRemoved) ? state.itemRemoved.map((key) => typeof key === 'string' ? (map.get(key) ?? key) : key) : state.itemRemoved
    return { ...actor, state: { ...state, items: nextItems, itemRemoved: removed } }
  })
  return { ...record, [holderKey]: { ...holder, kernel: { ...kernel, actors } } }
}

/** 第 12 版：地图块里没归属的地图放进「默认地图集」。 */
function atlasV12(record: Record<string, unknown>, key: 'data' | 'snapshot'): Record<string, unknown> {
  const body = record[key]
  if (!isObject(body) || !isObject(body.map)) return record
  const map = migrateAtlasV12(body.map, atlasFolder(DEFAULT_ATLAS_ID, DEFAULT_ATLAS_NAME))
  if (map === body.map) return record
  const next = { ...body, map }
  // 战役数据：原来「已保存」的照样算已保存（存档快照会迁移出一模一样的结果，固定编号），不平白冒出「未保存」
  const saved = key === 'data' && typeof record.savedHash === 'string' && record.savedHash === snapshotHash(body)
  return { ...record, [key]: next, ...(saved ? { savedHash: snapshotHash(next) } : {}) }
}

/** 结构变更的迁移登记；键是「从哪个版本升级」。 */
export const MIGRATIONS: MigrationTable = {
  // 第 5 版（P3-3）：workspace / save 增加可选的 kernel 段（规则、选书、引用、选择、状态、修订、撤销）。
  // 第 6 版（P3-3b）：人物改为引用/选择/状态差别；旧格式整份内容保留到 legacyState，标 legacy。
  // 第 9 版（P5 反馈 2026-11-12）：加可选的战役编号 campaignId。单条记录算不出属于哪棵存档树，
  // 这一步不改内容；编号在第一次读到时按存档树根补上（CampaignService.campaignIdOf），和旧的 campaignLibrary:<树根> 键一致，原有选书设置不丢。
  // 第 10 版（P11-1 T1）：当前数据加可选的 AI 开关表 data.ai（src/ai/settings.ts）。旧数据没有 = 读成默认（总开关关、手动、仅存档池），这一步不改内容。
  // 第 11 版（P8-1）：当前数据加可选的地图块 data.map（src/core/map/data.ts；官方 Scene / Level 原样 + 插件 flags）。旧数据没有 = 空地图块，这一步不改内容。
  // 第 12 版（P8 UNIT 2a 补）：地图集 = 官方顶层场景文件夹。有地图没归属 → 放进固定编号的「默认地图集」（src/core/map/atlas.ts migrateAtlasV12）。
  // 第 13 版（P8-F 地图数据地基）：地图块加可选的栅格层（layers[] 里 kind = 'raster'）、楼层地理配准（level.flags.georef）、场景 3D 模型记录（scene.flags.models）、要素坐标保留第三位高度。旧数据没有 = 空，这一步不改内容。
  // 第 14 版（P8-F F3 地图数据地基）：地图块加可选的来源记录 map.sources[]（src/core/map/sources/records.ts：读取器、入口、依赖、读法、原件表、子层设置、对原对象的修改）；
  //   旧的转换层 layers[] 一字不动（D4：读的时候按真实来源和资产状态标「旧导入」，不改存档）。旧数据没有 = 空，这一步不改内容。
  // 第 15 版（随机表合成一套）：战役数据可带 rollTables（抽过哪几行、资料库的表的设置，src/stores/roll-tables.ts）；笔记正文的表可带 trpgRoll。旧数据没有 = 空，这一步不改内容。
  // 第 17 版（P8-rendering 单元 2）：笔记文件夹可带 flags["trpg-assistant"].note（这个文件夹是哪一篇的下级）。旧数据没有 = 照旧，这一步不改内容。
  // 第 16 版（P8-rendering 支线 2 返工）：来源记录可带 notes（原件笔记里动过的去向）；笔记正文可带 trpgRow（指着表里的一行）。旧数据没有 = 全都没动过，这一步不改内容。
  workspace: { 4: (record) => record, 5: (record) => kernelV6(record, 'data'), 6: (record) => kernelV7(record, 'data'), 7: (record) => kernelV8(record, 'data'), 8: (record) => record, 9: (record) => record, 10: (record) => record, 11: (record) => atlasV12(record, 'data'), 12: (record) => record, 13: (record) => record, 14: (record) => record, 15: (record) => record, 16: (record) => record },
  save: { 4: (record) => record, 5: (record) => kernelV6(record, 'snapshot'), 6: (record) => kernelV7(record, 'snapshot'), 7: (record) => kernelV8(record, 'snapshot'), 8: (record) => record, 9: (record) => record, 10: (record) => record, 11: (record) => atlasV12(record, 'snapshot'), 12: (record) => record, 13: (record) => record, 14: (record) => record, 15: (record) => record, 16: (record) => record },
}

/**
 * 2026-11-07 起（D2-P2 B2-9 旧格式退役）：战役与存档数据重新从第 4 版开始。
 * 之前的版本带着旧扩展包、旧条目、旧人物数据，驾驶员定为不迁移，读到就明确拒绝。
 */
export const FIRST_SUPPORTED_VERSION = 4

export interface MigrateOptions {
  current?: number
  migrations?: Record<number, Migration>
}

const NEWER_MESSAGE = '这个存档由更新版本的扩展创建，请先更新扩展'

/** 把记录逐级升级到当前版本；版本高于当前时拒绝，不做任何修改。 */
export function migrateRecord<T extends Record<string, unknown>>(kind: RecordKind, record: T, options: MigrateOptions = {}): T {
  const current = options.current ?? SCHEMA_VERSIONS[kind]
  const table = options.migrations ?? MIGRATIONS[kind]
  let version = Number(record.schemaVersion)
  if (!Number.isInteger(version) || version < 0) throw new TrpgError('E_BAD_VERSION', '文件内容损坏：缺少有效的版本号')
  if (version > current) throw new TrpgError('E_NEWER_DATA', NEWER_MESSAGE, { kind, version, current })
  if (!options.migrations && version < FIRST_SUPPORTED_VERSION) throw new TrpgError('E_OLD_DATA', '这是旧版扩展的存档（旧扩展包格式），新版不再读取', { kind, version })
  let out: Record<string, unknown> = record
  while (version < current) {
    const step = table[version]
    if (!step) throw new TrpgError('E_BAD_VERSION', `无法升级版本 ${version} 的数据`, { kind, version })
    out = { ...step(out), schemaVersion: version + 1 }
    version += 1
  }
  return out as T
}
