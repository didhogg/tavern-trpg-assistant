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

type Ring = Array<[number, number]>
/** 能在图上改形状的那一圈（存档坐标，首尾相同）：区域只有一个实的多边形或没转过的长方形时才有；圆、扇形、带洞的 = null，只能改数和删。 */
export function zoneOutline(region: Doc | null | undefined): Ring | null {
  const shapes = Array.isArray(region?.shapes) ? (region!.shapes as unknown[]).filter(isObj) : [], one = shapes[0]
  if (shapes.length !== 1 || !one || one.hole === true) return null
  if (one.type === 'polygon' && Array.isArray(one.points) && one.points.length >= 6) {
    const p = one.points as number[], ring = Array.from({ length: p.length >> 1 }, (_, i): [number, number] => [p[i * 2]!, p[i * 2 + 1]!])
    const [a, z] = [ring[0]!, ring.at(-1)!]
    return a[0] === z[0] && a[1] === z[1] ? ring : [...ring, a]
  }
  const num = (v: unknown): number => (typeof v === 'number' ? v : 0), { x, y, width: w, height: h } = one
  if (one.type === 'rectangle' && num(w) > 0 && num(h) > 0 && !num(one.rotation) && !num(one.anchorX) && !num(one.anchorY)) return [[num(x), num(y)], [num(x) + num(w), num(y)], [num(x) + num(w), num(y) + num(h)], [num(x), num(y) + num(h)], [num(x), num(y)]]
  return null
}
/** 换成这一圈（长方形改过形状就成了多边形）；区域别的字段原样。 */
export function withOutline<T extends Doc>(region: T, ring: ReadonlyArray<readonly number[]>): T {
  const { x: _x, y: _y, width: _w, height: _h, rotation: _r, anchorX: _a, anchorY: _b, ...shape } = (region.shapes as Doc[])[0]!
  return { ...region, shapes: [{ ...shape, type: 'polygon', points: ring.slice(0, -1).flatMap((p) => [Math.round(p[0]!), Math.round(p[1]!)]) }] }
}
