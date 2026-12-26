// 校准时的放大镜（设计 D03 T4）：里面是放大的原图（同一张图片元素另摆一份，只画、不读像素，跨网站的图也能用），
//   十字线照这个格角真实的几条边画、中心留空，旁边写每格多少像素。
import type { Pt } from '../../../core/map/grid'
import type { Stage } from './stage'

const SIDE = 132
const GAP = 28

export function lensOf(stage: Stage, root: HTMLElement): { show(at: Pt, pointer: Pt, touch: boolean, scene: { w: number; h: number }, k: number, edges: readonly Pt[], text: string): void; hide(): void; destroy(): void } {
  let box: HTMLDivElement | null = null, picture: HTMLImageElement | null = null, lines: SVGSVGElement | null = null, label: HTMLSpanElement | null = null
  function build(): void {
    box = document.createElement('div'); box.className = 'mn-lens'; box.dataset.testid = 'map-grid-lens'
    const view = document.createElement('div'); view.className = 'mn-lens__view'; view.style.width = view.style.height = `${SIDE}px`
    picture = document.createElement('img'); picture.alt = ''; picture.draggable = false
    lines = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); lines.setAttribute('viewBox', `0 0 ${SIDE} ${SIDE}`); lines.setAttribute('width', String(SIDE)); lines.setAttribute('height', String(SIDE)); lines.setAttribute('aria-hidden', 'true')
    label = document.createElement('span'); label.className = 'mn-lens__text'
    view.append(picture, lines); box.append(view, label); stage.host.append(box)
  }
  const hide = (): void => { if (box) box.hidden = true }
  return {
    show(at, pointer, touch, scene, k, edges, text) {
      const base = root.querySelector<HTMLImageElement>('img.mn-basepic')
      if (!box) build()
      const b = box!, img = picture!, mid = SIDE / 2
      // 放大到现在的 3 倍；原图更细就看到原图一个像素对屏幕一个像素为止
      const lk = Math.max(k * 3, base?.naturalWidth && scene.w ? base.naturalWidth / scene.w : 0)
      img.hidden = !base
      if (base) {
        if (img.src !== base.src) img.src = base.src
        img.style.width = `${scene.w * lk}px`; img.style.height = `${scene.h * lk}px`
        img.style.left = `${mid - at.x * lk}px`; img.style.top = `${mid - at.y * lk}px`
      }
      lines!.innerHTML = edges.map((d) => `<path d="M${mid + d.x * 9} ${mid + d.y * 9} L${mid + d.x * SIDE} ${mid + d.y * SIDE}"/>`).join('')
      label!.textContent = text
      b.hidden = false
      const { w, h } = stage.size()
      // 手指：浮在手指上方；顶边放不下就翻到下面。鼠标：光标右下，贴边翻过去
      let x = touch ? pointer.x - mid : pointer.x + GAP, y = touch ? pointer.y - SIDE - GAP * 2 : pointer.y + GAP
      if (touch && y < 4) { y = pointer.y + GAP * 2; if (y + SIDE > h - 4) { y = Math.max(4, pointer.y - mid); x = pointer.x > w / 2 ? pointer.x - SIDE - GAP * 2 : pointer.x + GAP * 2 } }
      if (!touch && x + SIDE > w - 4) x = pointer.x - SIDE - GAP
      if (!touch && y + SIDE > h - 4) y = pointer.y - SIDE - GAP
      b.style.left = `${Math.min(Math.max(4, x), Math.max(4, w - SIDE - 4))}px`
      b.style.top = `${Math.max(4, y)}px`
    },
    hide,
    destroy() { box?.remove(); box = null },
  }
}
