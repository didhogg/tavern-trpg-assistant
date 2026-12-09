import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue'

export interface TrayRect {
  x: number
  y: number
  w: number
  h: number
}

export type TrayDock = 'none' | 'left' | 'right'
export type DrawerHeight = 'half' | 'full'

export interface TrayWindowPrefs {
  rect: TrayRect
  dock: TrayDock
  drawer: DrawerHeight
  animate: boolean
}

export const TRAY_PREF_KEY = 'trpg-assistant:dice-window'
export const TRAY_MIN_W = 320
export const TRAY_MIN_H = 340
export const TRAY_WIDE_W = 680
export const TRAY_SNAP_PX = 20

const clamp = (v: number, min: number, max: number): number => Math.min(Math.max(v, min), Math.max(min, max))

export const isTrayCompact = (vw: number, vh: number): boolean => vw <= 480 || vh <= 500
export const isTrayWide = (w: number, vw: number, vh: number, collapsed: boolean): boolean => !collapsed && !isTrayCompact(vw, vh) && w >= TRAY_WIDE_W

export function defaultTrayRect(vw: number, vh: number): TrayRect {
  const w = Math.min(360, Math.max(TRAY_MIN_W, vw - 16))
  const h = Math.min(580, Math.max(TRAY_MIN_H, vh - 24))
  return {
    w,
    h,
    x: Math.max(8, vw - w - 16),
    y: Math.max(8, vh - h - 16),
  }
}

export function clampTrayRect(rect: TrayRect, vw: number, vh: number, dock: TrayDock = 'none', minH = TRAY_MIN_H): TrayRect {
  const maxW = Math.max(TRAY_MIN_W, vw - 8)
  const maxH = Math.max(minH, vh - 8)
  const w = clamp(Math.round(rect.w), TRAY_MIN_W, maxW)
  const h = clamp(Math.round(rect.h), minH, maxH)
  const rawX = dock === 'left' ? 0 : dock === 'right' ? vw - w : rect.x
  return {
    w,
    h,
    x: clamp(Math.round(rawX), 0, Math.max(0, vw - w)),
    y: clamp(Math.round(rect.y), 0, Math.max(0, vh - h)),
  }
}

export function snapTrayRect(rect: TrayRect, vw: number, vh: number, snapPx = TRAY_SNAP_PX): { rect: TrayRect; dock: TrayDock } {
  const clamped = clampTrayRect(rect, vw, vh)
  if (clamped.x <= snapPx) return { rect: { ...clamped, x: 0 }, dock: 'left' }
  if (vw - (clamped.x + clamped.w) <= snapPx) return { rect: { ...clamped, x: Math.max(0, vw - clamped.w) }, dock: 'right' }
  return { rect: clamped, dock: 'none' }
}

function reducedMotionDefault(): boolean {
  return !(typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches)
}

export function loadTrayPrefs(vw: number, vh: number): TrayWindowPrefs {
  const fallback: TrayWindowPrefs = { rect: defaultTrayRect(vw, vh), dock: 'none', drawer: 'half', animate: reducedMotionDefault() }
  try {
    const raw = localStorage.getItem(TRAY_PREF_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw) as Partial<TrayWindowPrefs>
    const dock: TrayDock = parsed.dock === 'left' || parsed.dock === 'right' ? parsed.dock : 'none'
    const drawer: DrawerHeight = parsed.drawer === 'full' ? 'full' : 'half'
    const animate = typeof parsed.animate === 'boolean' ? parsed.animate : fallback.animate
    const r = parsed.rect
    const rect = r && [r.x, r.y, r.w, r.h].every(Number.isFinite) ? clampTrayRect(r, vw, vh, dock) : fallback.rect
    return { rect, dock, drawer, animate }
  } catch (err) {
    console.warn('[trpg-assistant] 读取骰盘窗口设置失败', err)
    return fallback
  }
}

export function saveTrayPrefs(prefs: TrayWindowPrefs): void {
  try {
    localStorage.setItem(TRAY_PREF_KEY, JSON.stringify(prefs))
  } catch (err) {
    console.warn('[trpg-assistant] 保存骰盘窗口设置失败', err)
  }
}

export function useTrayWindow(options: { el: Ref<HTMLElement | null>; open: Ref<boolean>; collapsed: Ref<boolean> }) {
  const vw = ref(window.innerWidth)
  const vh = ref(window.innerHeight)
  const vvh = ref(window.visualViewport?.height ?? window.innerHeight)
  const vvTop = ref(window.visualViewport?.offsetTop ?? 0)

  const initial = loadTrayPrefs(vw.value, vh.value)
  const rect = ref<TrayRect>(initial.rect)
  const dock = ref<TrayDock>(initial.dock)
  const drawer = ref<DrawerHeight>(initial.drawer)
  const animate = ref<boolean>(initial.animate)

  const compact = computed(() => isTrayCompact(vw.value, vh.value))
  const wide = computed(() => isTrayWide(rect.value.w, vw.value, vh.value, options.collapsed.value))

  const persist = () => saveTrayPrefs({ rect: rect.value, dock: dock.value, drawer: drawer.value, animate: animate.value })

  function tabBarGap(): number {
    if (vw.value > 480) return 0
    const kb = Math.max(0, vh.value - (vvTop.value + vvh.value))
    if (kb >= 80) return kb
    const root = options.el.value?.getRootNode() as ShadowRoot | undefined
    const tabs = root?.querySelector('.trpg-tabs')?.getBoundingClientRect()
    return tabs ? Math.max(56, Math.round(vh.value - tabs.top)) : 56
  }

  function fit(): void {
    vw.value = window.innerWidth
    vh.value = window.innerHeight
    vvh.value = window.visualViewport?.height ?? window.innerHeight
    vvTop.value = window.visualViewport?.offsetTop ?? 0
    const minH = options.collapsed.value ? 44 : TRAY_MIN_H
    rect.value = clampTrayRect(rect.value, vw.value, vh.value, dock.value, minH)
  }

  const style = computed(() => {
    if (compact.value) {
      const gap = tabBarGap()
      const avail = Math.max(220, Math.round(vvh.value - gap - 12))
      const h = drawer.value === 'full' ? avail : Math.min(avail, Math.max(280, Math.round(vvh.value * 0.58)))
      return { left: '0px', right: '0px', top: 'auto', width: '100%', bottom: `${gap}px`, height: `${h}px` }
    }
    if (options.collapsed.value) {
      const w = Math.min(360, Math.max(260, vw.value - 16))
      const x = clamp(rect.value.x, 0, Math.max(0, vw.value - w))
      const y = clamp(rect.value.y, 0, Math.max(0, vh.value - 44))
      return { left: `${x}px`, top: `${y}px`, width: `${w}px` }
    }
    return { left: `${rect.value.x}px`, top: `${rect.value.y}px`, width: `${rect.value.w}px`, height: `${rect.value.h}px` }
  })

  function startDrag(event: PointerEvent): void {
    if (event.button !== 0) return
    if ((event.target as HTMLElement).closest('button')) return
    const handle = event.currentTarget as HTMLElement
    handle.setPointerCapture(event.pointerId)
    const sx = event.clientX, sy = event.clientY
    const origin = { ...rect.value }
    let moved = false

    const onMove = (e: PointerEvent) => {
      const dx = e.clientX - sx, dy = e.clientY - sy
      if (!moved && Math.hypot(dx, dy) < 5) return
      moved = true
      if (compact.value) {
        if (dy < -36) drawer.value = 'full'
        else if (dy > 36) drawer.value = 'half'
        return
      }
      const boxW = options.collapsed.value ? (options.el.value?.offsetWidth ?? 320) : origin.w
      const boxH = options.collapsed.value ? (options.el.value?.offsetHeight ?? 44) : origin.h
      dock.value = 'none'
      rect.value = {
        ...rect.value,
        x: clamp(Math.round(origin.x + dx), 0, Math.max(0, vw.value - boxW)),
        y: clamp(Math.round(origin.y + dy), 0, Math.max(0, vh.value - boxH)),
      }
    }
    const onUp = (e: PointerEvent) => {
      handle.removeEventListener('pointermove', onMove)
      handle.removeEventListener('pointerup', onUp)
      handle.removeEventListener('pointercancel', onUp)
      if (handle.hasPointerCapture(e.pointerId)) handle.releasePointerCapture(e.pointerId)
      if (moved) {
        if (!compact.value && !options.collapsed.value) {
          const snapped = snapTrayRect(rect.value, vw.value, vh.value)
          rect.value = snapped.rect
          dock.value = snapped.dock
        }
        persist()
      }
    }
    handle.addEventListener('pointermove', onMove)
    handle.addEventListener('pointerup', onUp)
    handle.addEventListener('pointercancel', onUp)
  }

  function startResize(event: PointerEvent): void {
    if (compact.value || options.collapsed.value || event.button !== 0) return
    const handle = event.currentTarget as HTMLElement
    handle.setPointerCapture(event.pointerId)
    const sx = event.clientX, sy = event.clientY
    const origin = { ...rect.value }
    const onMove = (e: PointerEvent) => {
      rect.value = clampTrayRect({
        ...origin,
        w: origin.w + (e.clientX - sx),
        h: origin.h + (e.clientY - sy),
      }, vw.value, vh.value, 'none')
      dock.value = 'none'
    }
    const onUp = (e: PointerEvent) => {
      handle.removeEventListener('pointermove', onMove)
      handle.removeEventListener('pointerup', onUp)
      handle.removeEventListener('pointercancel', onUp)
      if (handle.hasPointerCapture(e.pointerId)) handle.releasePointerCapture(e.pointerId)
      const snapped = snapTrayRect(rect.value, vw.value, vh.value)
      rect.value = snapped.rect
      dock.value = snapped.dock
      persist()
    }
    handle.addEventListener('pointermove', onMove)
    handle.addEventListener('pointerup', onUp)
    handle.addEventListener('pointercancel', onUp)
  }

  const dockLeft = (): void => { dock.value = 'left'; rect.value = clampTrayRect(rect.value, vw.value, vh.value, 'left'); persist() }
  const dockRight = (): void => { dock.value = 'right'; rect.value = clampTrayRect(rect.value, vw.value, vh.value, 'right'); persist() }
  const resetSize = (): void => { dock.value = 'none'; rect.value = defaultTrayRect(vw.value, vh.value); persist() }
  const toggleCollapse = (): void => { options.collapsed.value = !options.collapsed.value; void nextTick(fit) }
  const toggleDrawer = (): void => { drawer.value = drawer.value === 'full' ? 'half' : 'full'; persist() }
  const toggleAnimate = (): void => { animate.value = !animate.value; persist() }

  onMounted(() => {
    window.addEventListener('resize', fit)
    window.visualViewport?.addEventListener('resize', fit)
    window.visualViewport?.addEventListener('scroll', fit)
    void nextTick(fit)
  })
  onBeforeUnmount(() => {
    window.removeEventListener('resize', fit)
    window.visualViewport?.removeEventListener('resize', fit)
    window.visualViewport?.removeEventListener('scroll', fit)
  })
  watch(() => options.open.value, (open) => { if (open) void nextTick(fit) })
  watch(() => options.collapsed.value, () => void nextTick(fit))

  return {
    rect, dock, drawer, animate, compact, wide, style,
    fit, startDrag, startResize, dockLeft, dockRight, resetSize, toggleCollapse, toggleDrawer, toggleAnimate,
  }
}
