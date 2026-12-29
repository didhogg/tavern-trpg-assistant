// 明暗区（6C-1 §4）：官方 Region + adjustDarknessLevel 行为。纯函数。
//   mode 0 = 暗度设成这个数；1 = 在原来的基础上调亮；2 = 调暗。改数时只动那一个行为，方式和区域的别的东西原样。
type Doc = Record<string, unknown>
const isObj = (v: unknown): v is Doc => !!v && typeof v === 'object' && !Array.isArray(v)
const TYPE = 'adjustDarknessLevel'
const behaviorsOf = (r: Doc): Doc[] => (Array.isArray(r.behaviors) ? (r.behaviors as unknown[]).filter(isObj) : [])

export interface ZoneState { mode: number; modifier: number }
/** 这块区域调的明暗；不是明暗区 = null。停用的行为也读（能看能改）。 */
export function zoneOf(region: Doc | null | undefined): ZoneState | null {
  const b = region ? behaviorsOf(region).find((x) => x.type === TYPE) : undefined
  if (!b) return null
  const s = isObj(b.system) ? b.system : {}
  return { mode: typeof s.mode === 'number' ? s.mode : 0, modifier: typeof s.modifier === 'number' ? s.modifier : 0 }
}

export function withZone<T extends Doc>(region: T, patch: Partial<ZoneState>): T {
  let done = false
  return { ...region, behaviors: (region.behaviors as unknown[] ?? []).map((b) => {
    if (done || !isObj(b) || b.type !== TYPE) return b
    done = true
    return { ...b, system: { ...(isObj(b.system) ? b.system : {}), ...patch } }
  }) }
}

export function newZone(ids: { region: string; behavior: string }, points: ReadonlyArray<{ x: number; y: number }>, darkness: number, name: string, level: string | null): Doc & { _id: string } {
  return {
    _id: ids.region, name, color: '#5b5f8a', ...(level ? { levels: [level] } : {}),
    shapes: [{ type: 'polygon', hole: false, points: points.flatMap((p) => [Math.round(p.x), Math.round(p.y)]) }],
    behaviors: [{ _id: ids.behavior, type: TYPE, disabled: false, system: { mode: 0, modifier: darkness } }],
  }
}
