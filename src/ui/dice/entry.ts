import { useActivityRollStore } from '../../stores/activity-roll'
import { useCampaignStore } from '../../stores/campaign'
import { useCheckMultiStore } from '../../stores/check-multi'
import { useCheckTrayStore, type CheckEntryRequest } from '../../stores/check-tray'
import { isTrashed, useRosterStore } from '../../stores/roster'
import { useUiStore } from '../../stores/ui'

export function triggerCheck(req: CheckEntryRequest, event?: MouseEvent | KeyboardEvent): void {
  useActivityRollStore().clear()
  const tray = useCheckTrayStore()
  if (event && 'shiftKey' in event && event.shiftKey) void tray.quickEntry(req)
  else void tray.openEntry(req)
}

export function openCheckMenu(req: CheckEntryRequest, event: MouseEvent | KeyboardEvent): void {
  useActivityRollStore().clear()
  const tray = useCheckTrayStore()
  if (event instanceof MouseEvent) {
    tray.menu = { x: event.clientX, y: event.clientY, req }
    return
  }
  const el = event.currentTarget as HTMLElement | null
  const r = el?.getBoundingClientRect()
  tray.menu = { x: r ? r.left + r.width / 2 : 120, y: r ? r.bottom + 4 : 120, req }
}

export function openActivityAttack(params: {
  actorId: string
  actorName: string
  itemId: string
  itemName: string
  activityId: string | null
  hasDamage: boolean
  damageActivityId: string | null
  isHealing: boolean
  formulaHint: string
}): void {
  useActivityRollStore().openAttack(params)
}

export function openActivityDamage(params: {
  actorId: string
  actorName: string
  itemId: string
  itemName: string
  activityId: string | null
  hasDamage: boolean
  damageActivityId: string | null
  isHealing: boolean
  formulaHint: string
}): void {
  useActivityRollStore().openDamage(params)
}

export async function openSaveDcGroup(params: {
  actorId: string
  ability: string
  dc: number
}): Promise<void> {
  useActivityRollStore().clear()
  const tray = useCheckTrayStore()
  const multi = useCheckMultiStore()
  const roster = useRosterStore()
  const campaign = useCampaignStore()
  const ui = useUiStore()
  if (!roster.rows.length && campaign.workspace?.data?.kernel) await roster.load()
  tray.queued = null
  tray.tab = 'check'
  tray.collapsed = false
  ui.diceOpen = true
  multi.scope = 'group'
  multi.groupKind = 'save'
  multi.groupKey = params.ability
  multi.groupDc.source = 'manual'
  multi.groupDraft.dc = String(params.dc)
  multi.groupDraft.bonus = ''
  multi.groupDraft.mode = 'rule'
  multi.groupResult = null
  multi.groupError = ''
  const actorRow = roster.rows.find((r) => r.id === params.actorId)
  const targetCat = actorRow?.category === 'enemy' ? 'party' : 'enemy'
  const alive = roster.rows.filter((r) => !isTrashed(r))
  const picked = alive.filter((r) => r.category === targetCat).map((r) => r.id)
  multi.groupIds = picked.length ? picked : alive.filter((r) => r.id !== params.actorId).map((r) => r.id)
  await multi.ensureActorOptions(multi.groupIds[0] ?? params.actorId)
}
