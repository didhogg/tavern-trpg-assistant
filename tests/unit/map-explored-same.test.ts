// 探索记忆只算眼前那一块以后，结果必须和整张图逐格算的老写法一模一样（2026-12-30 优化）。老写法原样留在这里当对照。
import { describe, expect, it } from 'vitest'
import { edit, memoryOf, remember, type Memory } from '../../src/core/map/explored'
import type { ExploredShapes } from '../../src/core/map/vendor/atlas-lighting/app/vision/exploredShapes'

type P = Array<{ x: number; y: number }>
function oldFill(out: Uint8Array, m: Memory, polygon: P, value: number): void {
  if (polygon.length < 3) return
  let top = Infinity, bottom = -Infinity
  for (const p of polygon) { if (p.y < top) top = p.y; if (p.y > bottom) bottom = p.y }
  const from = Math.max(0, Math.floor(top * m.scale)), to = Math.min(m.height - 1, Math.ceil(bottom * m.scale))
  for (let row = from; row <= to; row++) {
    const y = (row + 0.5) / m.scale, xs: number[] = []
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) { const a = polygon[i]!, b = polygon[j]!; if (a.y > y !== b.y > y) xs.push(a.x + ((y - a.y) * (b.x - a.x)) / (b.y - a.y)) }
    xs.sort((a, b) => a - b)
    for (let k = 0; k + 1 < xs.length; k += 2) { const left = Math.max(0, Math.ceil(xs[k]! * m.scale - 0.5)), right = Math.min(m.width, Math.floor(xs[k + 1]! * m.scale - 0.5) + 1); if (right > left) out.fill(value, row * m.width + left, row * m.width + right) }
  }
}
function oldRemember(m: Memory, s: ExploredShapes): boolean {
  const union = (list: readonly unknown[]): Uint8Array => { const out = new Uint8Array(m.bytes.length); for (const p of list) oldFill(out, m, p as P, 1); return out }
  const seen = new Uint8Array(m.bytes.length)
  if (s.ambient) { if (s.ambient.base) seen.fill(1); for (const z of s.ambient.zones) oldFill(seen, m, z.polygon as P, z.lit ? 1 : 0) }
  for (const p of s.polygons) oldFill(seen, m, p as P, 1)
  const clip = s.clip ? union(s.clip) : null, dark = s.except ? union(s.except.areas) : null, unless = s.except ? union(s.except.unless) : null
  let grew = false
  for (let i = 0; i < seen.length; i++) { if (!seen[i] || (clip && !clip[i]) || (dark?.[i] && !unless![i]) || m.bytes[i] === 255) continue; m.bytes[i] = 255; grew = true }
  return grew
}
let seed = 7
const rnd = (): number => { seed = (seed * 48271) % 2147483647; return seed / 2147483647 }
const shape = (w: number, h: number): P => {
  if (rnd() < 0.2) { const x = Math.floor(rnd() * w), y = Math.floor(rnd() * h), a = Math.floor(rnd() * 400), b = Math.floor(rnd() * 400); return [{ x, y }, { x: x + a, y }, { x: x + a, y: y + b }, { x, y: y + b }] } // 正着的方块：整数坐标、水平边
  const cx = rnd() * w * 1.3 - w * 0.15, cy = rnd() * h * 1.3 - h * 0.15, n = 3 + Math.floor(rnd() * 40), r = 20 + rnd() * 500
  return Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, k = r * (0.2 + rnd()); return { x: cx + Math.cos(a) * k, y: cy + Math.sin(a) * k } })
}
const many = (n: number, w: number, h: number): P[] => Array.from({ length: Math.floor(rnd() * n) }, () => shape(w, h))

describe('和老写法逐格一样', () => {
  it('随机几百次：光、限定范围、局部明暗、黑暗术、图边外、重走', () => {
    for (const size of [{ width: 900, height: 700 }, { width: 3100, height: 2500 }]) {
      const a = memoryOf(size), b = memoryOf(size)
      for (let k = 0; k < (size.width > 2000 ? 60 : 300); k++) {
        const clip = rnd() < 0.8 ? [shape(size.width, size.height), ...many(2, size.width, size.height)] : null, polygons = many(8, size.width, size.height)
        const s = { polygons, clip, ...(clip && rnd() < 0.4 ? { ambient: { base: rnd() < 0.5, zones: many(4, size.width, size.height).map((polygon) => ({ polygon, lit: rnd() < 0.5 })) } } : {}),
          ...(rnd() < 0.4 ? { except: { areas: many(3, size.width, size.height), unless: many(2, size.width, size.height) } } : {}) } as ExploredShapes
        for (let again = 0; again < 2; again++) expect(remember(a, s)).toBe(oldRemember(b, s))
        if (k % 25 === 0) { const what = { mode: rnd() < 0.7 ? 'forget' : 'reveal', area: { type: 'rectangle', x: rnd() * size.width, y: rnd() * size.height, width: 300, height: 260 } } as never; edit(a, what, size); edit(b, what, size) }
        if (Buffer.compare(a.bytes, b.bytes)) throw new Error(`第 ${k} 次不一样`)
      }
    }
  }, 60_000)
  it('视线里全探过了：不再去算灯照到哪（重走老路不花这份时间）', () => {
    const m = memoryOf({ width: 900, height: 700 }), clip = [[{ x: 100, y: 100 }, { x: 400, y: 120 }, { x: 380, y: 420 }]]
    remember(m, { polygons: clip, clip: null })
    let asked = 0
    const s = Object.defineProperty({ clip }, 'polygons', { get: () => { asked++; return clip } }) as unknown as ExploredShapes
    expect([remember(m, s), asked]).toEqual([false, 0])
  })
})
