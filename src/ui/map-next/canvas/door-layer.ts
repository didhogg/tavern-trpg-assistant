// 平时点门（P8-6B §3.3 第 1 条）：门标左键开关；锁着的在门上方弹一个小气泡，当场能解。右键菜单在 MapWriteMenu.vue。
import { watch } from 'vue'
import { wallProps } from '../../../core/map/wall-props'
import { doorBadgeSize, type ViewItem } from '../../../core/map/scene-view'
import { useMapStore } from '../../../stores/map'
import { useMapMovementStore } from '../../../stores/map-movement'
import { ICONS } from '../../kit/icons'
import { pinned, type Stage } from './stage'

/** 指针下的门标（只认画出来的门标；限知下暗门没有门标）。k = 场景一像素在屏幕上几像素。 */
export function doorAt(items: readonly ViewItem[], x: number, y: number, k: number, touch = false): ViewItem | null {
  let best: ViewItem | null = null, near = Infinity
  for (const i of items) {
    if (i.shape.type !== 'segment' || !i.badge || i.doorState === undefined) continue
    const d = Math.hypot(x - (i.shape.c[0] + i.shape.c[2]) / 2, y - (i.shape.c[1] + i.shape.c[3]) / 2) * k
    if (d <= doorBadgeSize(i.badge, k) / 2 + (touch ? 10 : 3) && d < near) { best = i; near = d }
  }
  return best
}

/** 画布上现在这一层的点门（走不到时亮着的门用同一套：关着就开，锁着先问）。 */
export const tapDoor: { current: ((door: ViewItem) => void) | null } = { current: null }

export function doorLayer(stage: Stage): { tap(door: ViewItem): void; close(): void; destroy(): void } {
  const map = useMapStore(), movement = useMapMovementStore()
  let bubble: { remove(): void } | null = null
  const close = (): void => { bubble?.remove(); bubble = null }
  function ask(door: ViewItem): void {
    close()
    if (door.shape.type !== 'segment') return
    const el = document.createElement('div'), text = document.createElement('span')
    el.className = 'mn-door-bubble'; el.dataset.testid = 'map-door-bubble'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', '这扇门锁着')
    text.innerHTML = `<svg viewBox="0 0 256 256" width="14" height="14" fill="currentColor" aria-hidden="true">${ICONS.lock}</svg><span>这扇门锁着</span>`
    const button = (label: string, id: string, ds: 0 | 1): HTMLElement => {
      const b = document.createElement('button')
      b.type = 'button'; b.className = 'trpg-btn trpg-btn--small'; b.textContent = label; b.dataset.testid = id
      b.addEventListener('click', () => { close(); void movement.setDoor(door.id, ds) })
      return b
    }
    el.append(text, button('手动解锁', 'map-door-unlock', 0), button('解锁并打开', 'map-door-unlock-open', 1))
    el.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); close() } })
    const [x0, y0, x1, y1] = door.shape.c
    bubble = pinned(stage, el, { x: (x0 + x1) / 2, y: (y0 + y1) / 2 }, [0, -18])
    el.querySelector('button')?.focus({ preventScroll: true })
  }
  const stop = watch([() => map.current?._id, () => map.level?._id, () => map.local?.sight], close)
  const tap = (door: ViewItem): void => {
    close()
    if (door.doorState === 2) ask(door)
    // 画着的可能是最后看见时的样子：开关照它现在真的状态来，不然点了没反应
    else void movement.setDoor(door.id, wallProps(movement.wallById(door.id) ?? {}).ds === 1 ? 0 : 1)
  }
  tapDoor.current = tap
  return {
    tap, close,
    destroy() { stop(); close(); if (tapDoor.current === tap) tapDoor.current = null },
  }
}
