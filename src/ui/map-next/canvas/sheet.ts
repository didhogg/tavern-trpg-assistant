// 透明画板（规划 §4.9）：盖在要素上面的一层 SVG + 网页小牌子，画选中框、工具的线和手柄、参考圈。样子全在 CSS（类名 mn-*），这里只管几何。
//   坐标都是场景像素，粗细和圆点大小是屏幕像素。平移时整层挪一下，缩放变了才重算一遍。
import type { Pt } from '../../../core/map/grid'
import { domLayer, type Screen, type Stage } from './stage'

const NS = 'http://www.w3.org/2000/svg'
type Item = { place: (at: (p: Pt) => Pt, k: number) => void }
export type Css = Record<string, string>
export interface Sheet {
  clear(): void
  line(pts: readonly Pt[], cls: string, css?: Css): void
  area(rings: readonly (readonly Pt[])[], cls: string, css?: Css): void
  dot(p: Pt, r: number, cls: string, css?: Css): void
  /** 半径按场景像素的圆（会跟着缩放变大小）。 */
  circle(p: Pt, r: number, cls: string): void
  /** 网页小牌子：center = 元素中心对准这一点；不给 = 左上角对准。 */
  mark(p: Pt, el: HTMLElement, center?: boolean): void
  destroy(): void
}

export function createSheet(stage: Stage, zIndex: number): Sheet {
  const box = document.createElement('div'), svg = document.createElementNS(NS, 'svg'), g = document.createElementNS(NS, 'g'), marks = document.createElement('div')
  box.style.cssText = 'inset:0;overflow:hidden;pointer-events:none'
  svg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible'
  marks.style.cssText = 'position:absolute;left:0;top:0'
  svg.append(g); box.append(svg, marks)
  let items: Item[] = [], base: Screen | null = null
  // 任何一帧都不许有没形状的元素（6C-1b §2）：加的时候就按当前画面写好；清掉的先留着，同一种的下一条接着用，这一轮没用上的才拿走
  const spare = new Map<string, SVGElement[]>()
  let sweeping = false
  const onto = (s: Screen) => (p: Pt): Pt => ({ x: s.ox + p.x * s.k, y: s.oy + p.y * s.k })
  const stale = (s: Screen): boolean => !base || base.k !== s.k || Math.abs(s.ox - base.ox) > 4000 || Math.abs(s.oy - base.oy) > 4000
  function settle(s: Screen): void {
    if (stale(s)) { base = s; for (const i of items) i.place(onto(s), s.k) }
    const dx = s.ox - base!.ox, dy = s.oy - base!.oy
    g.setAttribute('transform', `translate(${dx} ${dy})`)
    marks.style.transform = `translate(${dx}px, ${dy}px)`
  }
  // 小数留一位：路径短一点，屏幕上看不出差别
  const r1 = (v: number): number => Math.round(v * 10) / 10
  const layer = domLayer(box, zIndex, settle)
  stage.map.addLayer(layer)
  function add(i: Item): void {
    items.push(i)
    const s = stage.screen()
    if (stale(s)) settle(s)
    else i.place(onto(base!), base!.k)
    layer.changed()
  }
  const keys = new WeakMap<SVGElement, string>()
  function shape(tag: 'path' | 'circle', cls: string, css: Css = {}): SVGElement {
    const key = `${tag} ${cls}`
    let el = spare.get(key)?.shift()
    if (el) el.removeAttribute('style')
    else { el = document.createElementNS(NS, tag); el.setAttribute('class', cls); keys.set(el, key) }
    for (const [k, v] of Object.entries(css)) el.style.setProperty(k, v)
    g.append(el) // 挪到最后：先后照画的次序
    return el
  }
  const d = (pts: readonly Pt[], at: (p: Pt) => Pt): string => pts.map((p, i) => { const q = at(p); return `${i ? 'L' : 'M'}${r1(q.x)} ${r1(q.y)}` }).join('')
  const round = (el: SVGElement, p: Pt, r: (k: number) => number): void => add({ place: (at, k) => { const q = at(p); el.setAttribute('cx', String(q.x)); el.setAttribute('cy', String(q.y)); el.setAttribute('r', String(r(k))) } })
  return {
    clear() {
      if (!items.length) return
      items = []
      spare.clear()
      for (const el of Array.from(g.children) as SVGElement[]) { const key = keys.get(el)!, list = spare.get(key); if (list) list.push(el); else spare.set(key, [el]) }
      marks.replaceChildren()
      if (!sweeping) { sweeping = true; queueMicrotask(() => { sweeping = false; for (const list of spare.values()) for (const el of list) el.remove(); spare.clear() }) }
      layer.changed()
    },
    line(pts, cls, css) { const el = shape('path', cls, { fill: 'none', ...css }); add({ place: (at) => el.setAttribute('d', d(pts, at)) }) },
    area(rings, cls, css) { const el = shape('path', cls, css); el.setAttribute('fill-rule', 'evenodd'); add({ place: (at) => el.setAttribute('d', rings.map((r) => `${d(r, at)}Z`).join('')) }) },
    dot(p, r, cls, css) { round(shape('circle', cls, css), p, () => r) },
    circle(p, r, cls) { round(shape('circle', cls), p, (k) => r * k) },
    mark(p, el, center = false) { el.style.position = 'absolute'; el.style.left = el.style.top = '0'; marks.append(el); add({ place: (at) => { const q = at(p); el.style.transform = `translate(${q.x}px, ${q.y}px)${center ? ' translate(-50%, -50%)' : ''}` } }) },
    destroy() { stage.map.removeLayer(layer) },
  }
}
