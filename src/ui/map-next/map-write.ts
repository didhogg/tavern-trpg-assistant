// 在地图上右键（手机长按）就写（稿 §3.2.1）：画布告诉这里点到了谁、在哪，菜单（MapWriteMenu.vue）照着列。
import { shallowRef } from 'vue'
import type { HolderRef } from '../../core/map/refs'
import type { PinAt } from './notes/open'

export interface WriteAsk { /** 菜单开在屏幕哪里。 */ x: number; y: number; on: HolderRef[]; at: PinAt; /** 指着的棋子。 */ token?: string; /** 指着的门标（墙编号）。 */ door?: string; /** 指着的范围模板（区域编号）。 */ template?: string }
export const writeAsk = shallowRef<WriteAsk | null>(null)
/** 手指按住多久算、挪多远就不算（和左栏的树一样）。 */
export const HOLD = 500, SLIP = 8

/**
 * 画布上的右键和长按。free = 现在能不能出（工具开着、正在挑、正在放东西、正在拖都不出）；ask = 出。
 * 交回 eat：长按、Ctrl 点出了菜单以后，松手跟着来的那一下单击不算；off：不听了。
 */
export function writePress(el: HTMLElement, o: { free: () => boolean; ask: (e: { clientX: number; clientY: number }, touch: boolean) => void }): { eat: () => boolean; off: () => void } {
  let timer: ReturnType<typeof setTimeout> | undefined, from: { x: number; y: number } | null = null, eaten = false
  const fingers = new Set<number>()
  // 钉在画布上的图钉、控件自己管自己
  const mine = (e: Event): boolean => !(e.target as HTMLElement | null)?.closest?.('.ol-overlaycontainer-stopevent')
  const stop = (): void => { clearTimeout(timer); from = null }
  const down = (e: PointerEvent): void => {
    eaten = false
    if (e.pointerType !== 'touch') return
    fingers.add(e.pointerId); stop()
    if (fingers.size > 1 || !mine(e) || !o.free()) return // 两根手指是缩放
    const at = { clientX: e.clientX, clientY: e.clientY }
    from = { x: e.clientX, y: e.clientY }
    timer = setTimeout(() => { from = null; if (!o.free()) return; eaten = true; o.ask(at, true) }, HOLD)
  }
  const move = (e: PointerEvent): void => { if (from && Math.hypot(e.clientX - from.x, e.clientY - from.y) > SLIP) stop() }
  const up = (e: PointerEvent): void => { fingers.delete(e.pointerId); stop() }
  const menu = (e: MouseEvent): void => {
    e.preventDefault()
    // 左键按着是在拖，不出；苹果电脑按住 Ctrl 点一下就是右键，这时报的也是左键按着
    const ctrl = !!(e.buttons & 1) && e.ctrlKey
    if (fingers.size || eaten || (e.buttons & 1 && !ctrl) || !mine(e) || !o.free()) return // 安卓长按自己也会报一次右键
    if (ctrl) eaten = true // 松手跟着来的那一下单击不算
    o.ask(e, false)
  }
  const on = [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up], ['contextmenu', menu]] as const
  for (const [k, f] of on) el.addEventListener(k, f as EventListener, true)
  for (const k of ['pointerup', 'pointercancel']) window.addEventListener(k, up as EventListener, true) // 松在画布外面也要认
  return { eat: () => { const was = eaten; eaten = false; return was }, off: () => { stop(); for (const [k, f] of on) el.removeEventListener(k, f as EventListener, true); for (const k of ['pointerup', 'pointercancel']) window.removeEventListener(k, up as EventListener, true) } }
}
