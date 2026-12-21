// 画布上的笔记图钉（P8-5E R2，设计 E07.2）：官方 Scene.notes 里插件放的那一类（flags 里 pin），每个一个小图钉标记。
//   位置归场景，指向归笔记；这里只负责画、点选、拖动搬位置（松手才写，一步可撤销，由调用方做）。限知看不到的（指向秘密笔记 / 页）调用方已经筛掉，这里不再判断。
import L from 'leaflet'
import { iconSvg } from '../kit/icon-svg'

export interface ScenePin { id: string; x: number; y: number; name: string; /** 指向的笔记已经删了：灰色，只能看和删。 */ gone: boolean }
export interface ScenePinsOpts {
  pane?: string
  onSelect: (id: string) => void
  /** 松手：新位置（场景像素，y 向下）。返回 false = 没写成，标记弹回原位。 */
  onMove: (id: string, at: { x: number; y: number }) => Promise<boolean> | boolean
}
export interface ScenePinsLayer {
  select(id: string | null, movable: boolean): void
  update(pins: readonly ScenePin[]): void
  destroy(): void
}

/** 刚拖完图钉（松手后 400 毫秒内）：浏览器会补一个 click，画布不能把它当成「点了空白」去取消选中。 */
let lastPinDrag = 0
export const pinDragJustEnded = (): boolean => Date.now() - lastPinDrag < 400
export function attachScenePins(lf: L.Map, pins: readonly ScenePin[], o: ScenePinsOpts): ScenePinsLayer {
  const group = L.layerGroup().addTo(lf)
  const marks = new Map<string, { m: L.Marker; pin: ScenePin }>()
  let selected: string | null = null
  let movable = false
  const icon = (p: ScenePin, on: boolean): L.DivIcon => L.divIcon({
    className: `mn-pin${on ? ' is-selected' : ''}${p.gone ? ' is-gone' : ''}`,
    html: `<span class="mn-pin__dot" aria-hidden="true">${iconSvg('push-pin-fill', 24)}</span>`, iconSize: [28, 28], iconAnchor: [14, 26],
  })
  const build = (list: readonly ScenePin[]): void => {
    group.clearLayers(); marks.clear()
    for (const p of list) {
      const m = L.marker([-p.y, p.x], { icon: icon(p, p.id === selected), draggable: false, keyboard: true, title: p.name, riseOnHover: true })
      m.on('click', (e) => { L.DomEvent.stopPropagation(e); o.onSelect(p.id) })
      m.on('dragend', async () => {
        lastPinDrag = Date.now()
        const ll = m.getLatLng()
        const ok = await o.onMove(p.id, { x: Math.round(ll.lng), y: Math.round(-ll.lat) })
        if (ok === false) { const now = marks.get(p.id)?.pin; if (now) m.setLatLng([-now.y, now.x]) }
      })
      m.addTo(group)
      const el = m.getElement()
      if (el) { el.dataset.pin = p.id; el.setAttribute('role', 'button'); el.setAttribute('aria-label', `笔记图钉：${p.name}`); L.DomEvent.disableClickPropagation(el) } // 点图钉、拖图钉都不当成「点了画布空白」
      marks.set(p.id, { m, pin: p })
    }
    apply()
  }
  const apply = (): void => {
    for (const [id, { m, pin }] of marks) {
      const on = id === selected
      m.setIcon(icon(pin, on))
      const el = m.getElement()
      if (el) { el.dataset.pin = id; el.setAttribute('aria-label', `笔记图钉：${pin.name}`) }
      if (on && movable) m.dragging?.enable(); else m.dragging?.disable()
    }
  }
  build(pins)
  return {
    select(id, canMove) { selected = id; movable = canMove; apply() },
    update(list) { build(list) },
    destroy() { group.remove() },
  }
}
