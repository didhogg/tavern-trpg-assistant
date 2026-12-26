// 删一层的一个版本时，场景里归版本的物件怎么办（单元 3A §3.5）。纯函数。
//   只归这一版的（本层没有别的版本能用它、别的层也不在）→ 删；还在别的层 → 只从这一层摘掉；还归别的版本 → 只去掉这一版的编号；没写归属的不动。
import { MAP_FLAG } from './data'
import { versionsOf } from './versions'
import type { LevelData } from './data'
import { wallKind } from './scene-view'

type Row = Record<string, unknown>
const isRow = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const COLLECTIONS: Record<string, string> = { walls: '墙', lights: '光源', sounds: '声音', tiles: '图块', tokens: '棋子', drawings: '绘图', regions: '区域', notes: '图钉' }
const WALL_NAMES = { wall: '墙', door: '门', secret: '暗门', window: '窗' } as const

export interface VersionPlan {
  /** 要删的：集合名 + 编号。 */
  gone: Array<{ collection: string; id: string }>
  /** 各类要删几个（弹窗上写）。 */
  counts: Array<{ name: string; count: number }>
  scene: Row
}

export function planVersionDelete(scene: Row, levelId: string, versionId: string): VersionPlan {
  const level = (Array.isArray(scene.levels) ? scene.levels.filter(isRow) : []).find((l) => l._id === levelId)
  if (!level) throw new Error('这一层已经不在了')
  const here = new Set(versionsOf(level as unknown as LevelData).map((v) => v.id))
  if (!here.has(versionId)) throw new Error('这一层没有这个版本')
  const gone: VersionPlan['gone'] = [], counts = new Map<string, number>()
  const out: Row = { ...scene }
  for (const [collection, name] of Object.entries(COLLECTIONS)) {
    if (!Array.isArray(scene[collection])) continue
    out[collection] = (scene[collection] as Row[]).flatMap((o) => {
      const flags = isRow(o.flags) ? o.flags : {}, mine = isRow(flags[MAP_FLAG]) ? flags[MAP_FLAG] as Row : {}
      const members = Array.isArray(mine.versions) ? mine.versions as string[] : null
      const levels = Array.isArray(o.levels) ? o.levels as string[] : typeof o.level === 'string' && o.level ? [o.level] : []
      if (!members || !members.includes(versionId) || (levels.length && !levels.includes(levelId))) return [o]
      const left = members.filter((v) => v !== versionId)
      const patched = { ...o, flags: { ...flags, [MAP_FLAG]: { ...mine, versions: left } } }
      if (left.some((v) => here.has(v))) return [patched]
      // 这一层没有版本能用它了：别的层还在就只摘掉这一层，否则删
      const others = levels.filter((l) => l !== levelId)
      if (others.length) return [{ ...patched, levels: others }]
      if (!levels.length && left.length) return [patched]
      gone.push({ collection, id: String(o._id) })
      const kind = collection === 'walls' ? WALL_NAMES[wallKind(o)] : name
      counts.set(kind, (counts.get(kind) ?? 0) + 1)
      return []
    })
  }
  return { gone, counts: [...counts].map(([n, c]) => ({ name: n, count: c })), scene: out }
}
