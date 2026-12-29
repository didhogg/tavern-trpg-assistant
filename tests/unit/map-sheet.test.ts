// 透明画板（6C-1b §2）：任何时候都没有“元素在、形状没写”；逐帧改坐标时元素不拆掉重建。
import { beforeAll, describe, expect, it, vi } from 'vitest'

vi.mock('../../src/ui/map-next/canvas/stage', () => ({ domLayer: () => ({ changed: () => undefined }) }))

/** 够用的假网页元素。 */
class El {
  children: El[] = []; parent: El | null = null; attrs = new Map<string, string>()
  style = { cssText: '', transform: '', position: '', left: '', top: '', setProperty: () => undefined }
  constructor(readonly tag: string) {}
  setAttribute(k: string, v: string): void { this.attrs.set(k, v) }
  removeAttribute(k: string): void { this.attrs.delete(k) }
  append(...list: El[]): void { for (const c of list) { c.remove(); c.parent = this; this.children.push(c) } }
  remove(): void { if (this.parent) this.parent.children.splice(this.parent.children.indexOf(this), 1); this.parent = null }
  replaceChildren(): void { for (const c of [...this.children]) c.remove() }
}
const made: El[] = []
beforeAll(() => { vi.stubGlobal('document', { createElement: (t: string) => new El(t), createElementNS: (_n: string, t: string) => { const el = new El(t); made.push(el); return el } }) })

async function sheet() {
  made.length = 0
  const { createSheet } = await import('../../src/ui/map-next/canvas/sheet')
  const s = createSheet({ map: { addLayer: () => undefined, removeLayer: () => undefined }, screen: () => ({ k: 2, ox: 10, oy: 20, w: 100, h: 100 }) } as never, 1)
  const g = made.find((e) => e.tag === 'g')!
  return { s, g }
}
const tick = () => new Promise<void>((r) => queueMicrotask(r))

describe('透明画板', () => {
  it('加完立刻就有形状和坐标', async () => {
    const t = await sheet()
    t.s.line([{ x: 0, y: 0 }, { x: 5, y: 5 }], 'mn-a'); t.s.dot({ x: 1, y: 1 }, 4, 'mn-b')
    expect([t.g.children[0]!.attrs.get('d'), t.g.children[1]!.attrs.get('cx'), t.g.children[1]!.attrs.get('r')]).toEqual(['M10 20L20 30', '12', '4'])
  })
  it('清掉重画 50 次：同一条线一直是同一个元素，任何时候都有形状', async () => {
    const t = await sheet()
    t.s.line([{ x: 0, y: 0 }, { x: 1, y: 1 }], 'mn-a')
    const first = t.g.children[0]!
    for (let i = 0; i < 50; i++) {
      t.s.clear()
      expect(t.g.children.every((c) => c.attrs.has('d'))).toBe(true)
      t.s.line([{ x: 0, y: 0 }, { x: i, y: i }], 'mn-a')
      await tick()
    }
    expect([t.g.children.length, t.g.children[0] === first, first.attrs.get('d')]).toEqual([1, true, 'M10 20L108 118'])
  })
  it('这一轮没再画的拿走；先后照画的次序', async () => {
    const t = await sheet()
    t.s.line([{ x: 0, y: 0 }], 'mn-a'); t.s.line([{ x: 0, y: 0 }], 'mn-b')
    t.s.clear(); t.s.line([{ x: 0, y: 0 }], 'mn-b'); t.s.line([{ x: 0, y: 0 }], 'mn-c')
    await tick()
    expect(t.g.children.map((c) => c.attrs.get('class'))).toEqual(['mn-b', 'mn-c'])
    t.s.clear(); await tick()
    expect(t.g.children).toEqual([])
  })
})
