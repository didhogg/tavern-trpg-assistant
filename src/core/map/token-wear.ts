// 有人物卡的棋子，样子只有一份、存在人物身上（P8-6B「第 1 批加做」）：图、取景、形状、框色、底色、占格读出来时换成人物现在的。
// 位置、朝向、缩放镜像等仍归图上这一枚。棋子上抄的旧样子不再读。纯函数。
import { MAP_FLAG, mapBlockOf } from './data'
import { gridOf, type GridSpec } from './grid'
import { tokenFootprint } from './space-place'
import { tokenFlags, type TokenAppearance, type TokenDoc } from './token-data'

type Row = Record<string, unknown>
const isRow = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const rows = (v: unknown): Row[] => (Array.isArray(v) ? v.filter(isRow) : [])
/** 人物编号 → 他身上记的样子（没设过 = 空对象，跟着头像）。 */
export type PersonLooks = ReadonlyMap<string, TokenAppearance>

/** 一枚棋子换上这份样子。占格变了中心不动。一样的原样交回。 */
export function wearLook<T extends object>(token: T, look: TokenAppearance, grid: GridSpec | null): T {
  const t = token as T & Row
  const { src, width = 1, height = 1, base: _b, ...face } = look
  const { src: had, ...texture } = (isRow(t.texture) ? t.texture : {}) as Row
  const own = tokenFlags(t)
  const oldW = Number(t.width ?? 1), oldH = Number(t.height ?? 1)
  if ((had ?? '') === (src ?? '') && oldW === width && oldH === height && JSON.stringify(own.appearance ?? null) === JSON.stringify(face)) return token
  const next: Row = { ...t, texture: src ? { ...texture, src } : texture, width, height, flags: { ...(isRow(t.flags) ? t.flags : {}), [MAP_FLAG]: { ...own, appearance: face } } }
  if ((oldW !== width || oldH !== height) && typeof t.x === 'number' && typeof t.y === 'number') {
    const shape = typeof t.shape === 'number' ? { shape: t.shape } : {}
    const a = tokenFootprint({ x: t.x, y: Number(t.y), width: oldW, height: oldH, ...shape }, grid), b = tokenFootprint({ x: t.x, y: Number(t.y), width, height, ...shape }, grid)
    next.x = Math.round(a.cx - b.width / 2)
    next.y = Math.round(a.cy - b.height / 2)
  }
  return next as unknown as T
}

/** 整张地图段里有人物卡的棋子（图上的和收着的）都换上人物的样子。没有要换的 = 原样。 */
export function wearMap<T extends Row>(map: T, looks: PersonLooks): T {
  if (!looks.size) return map
  const block = mapBlockOf(map).block as unknown as Row
  const grids = new Map<string, GridSpec | null>()
  const list = (tokens: unknown, scene: string): { list: unknown[]; changed: boolean } => {
    let changed = false
    const out = (Array.isArray(tokens) ? tokens : []).map((t) => {
      const id = isRow(t) ? tokenFlags(t).personId : undefined, look = id ? looks.get(id) : undefined
      if (!look) return t
      const next = wearLook(t as TokenDoc, look, grids.get(scene) ?? null)
      changed ||= next !== t
      return next
    })
    return { list: out, changed }
  }
  let touched = false
  const scenes = rows(block.scenes).map((s) => {
    grids.set(String(s._id), gridOf(s))
    const r = list(s.tokens, String(s._id))
    if (!r.changed) return s
    touched = true
    return { ...s, tokens: r.list }
  })
  const positions = rows(block.positions).map((p) => {
    const r = list(p.folded, String(p.scene))
    if (!r.changed) return p
    touched = true
    return { ...p, folded: r.list }
  })
  return touched ? { ...map, scenes, ...(Array.isArray(block.positions) ? { positions } : {}) } : map
}
