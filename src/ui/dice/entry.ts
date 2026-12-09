import { useCheckTrayStore, type CheckEntryRequest } from '../../stores/check-tray'

export function triggerCheck(req: CheckEntryRequest, event?: MouseEvent | KeyboardEvent): void {
  const tray = useCheckTrayStore()
  if (event && 'shiftKey' in event && event.shiftKey) void tray.quickEntry(req)
  else void tray.openEntry(req)
}

export function openCheckMenu(req: CheckEntryRequest, event: MouseEvent | KeyboardEvent): void {
  const tray = useCheckTrayStore()
  if (event instanceof MouseEvent) {
    tray.menu = { x: event.clientX, y: event.clientY, req }
    return
  }
  const el = event.currentTarget as HTMLElement | null
  const r = el?.getBoundingClientRect()
  tray.menu = { x: r ? r.left + r.width / 2 : 120, y: r ? r.bottom + 4 : 120, req }
}
