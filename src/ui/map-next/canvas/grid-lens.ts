// 校准时的放大镜（设计 D03 T4）：里面是放大的原图（同一张图片元素另摆一份，只画、不读像素，跨网站的图也能用），
//   十字线照这个格角真实的几条边画、中心留空，旁边写每格多少像素。没有整张图片的底图（瓦片、视频）不出圆，只写那行字。
import type { Pt } from '../../../core/map/grid'
import { lensPicture, lensPlace, type Placed } from './lens-math'
import type { Stage } from './stage'

const SIDE = 132

export function lensOf(stage: Stage, root: HTMLElement): { show(at: Pt, pointer: Pt, touch: boolean, scene: { w: number; h: number }, k: number, edges: readonly Pt[], text: string): void; hide(): void; destroy(): void } {
  let box: HTMLDivElement | null = null, view: HTMLDivElement | null = null, picture: HTMLImageElement | null = null, lines: SVGSVGElement | null = null, label: HTMLSpanElement | null = null
  function build(): void {
    box = document.createElement('div'); box.className = 'mn-lens'; box.dataset.testid = 'map-grid-lens'; box.style.width = `${SIDE}px`
    view = document.createElement('div'); view.className = 'mn-lens__view'; view.style.width = view.style.height = `${SIDE}px`
    picture = document.createElement('img'); picture.alt = ''; picture.draggable = false
    lines = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); lines.setAttribute('viewBox', `0 0 ${SIDE} ${SIDE}`); lines.setAttribute('width', String(SIDE)); lines.setAttribute('height', String(SIDE)); lines.setAttribute('aria-hidden', 'true')
    label = document.createElement('span'); label.className = 'mn-lens__text'
    view.append(picture, lines); box.append(view, label); stage.host.append(box)
  }
  const hide = (): void => { if (box) box.hidden = true }
  /** 画布上边被顶栏和提示条占掉的那一截（提示条没有时就只有顶栏）。 */
  function topTaken(): number {
    const top = stage.host.getBoundingClientRect().top, around = stage.host.getRootNode() as Document | ShadowRoot
    return Math.max(0, ...[...around.querySelectorAll('.mn-pill, .mn-notices')].map((e) => e.getBoundingClientRect().bottom - top))
  }
  return {
    show(at, pointer, touch, scene, k, edges, text) {
      const base = root.querySelector<HTMLImageElement>('img.mn-basepic')
      if (!box) build()
      const b = box!, mid = SIDE / 2
      view!.hidden = !base
      if (base) {
        const img = picture!, placed = base.dataset.place ? (JSON.parse(base.dataset.place) as Placed) : null
        if (img.src !== base.src) img.src = base.src
        const p = lensPicture(at, placed, scene, base.naturalWidth, k, mid)
        img.style.width = `${p.width}px`; img.style.height = `${p.height}px`
        img.style.transform = `matrix(${p.matrix.join(',')})`
        lines!.innerHTML = edges.map((d) => `<path d="M${mid + d.x * 9} ${mid + d.y * 9} L${mid + d.x * SIDE} ${mid + d.y * SIDE}"/>`).join('')
      }
      label!.textContent = text
      b.hidden = false
      const { x, y } = lensPlace(pointer, touch, stage.size(), { w: SIDE, h: b.offsetHeight }, topTaken())
      b.style.left = `${x}px`; b.style.top = `${y}px`
    },
    hide,
    destroy() { box?.remove(); box = null },
  }
}
