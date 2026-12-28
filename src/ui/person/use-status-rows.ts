// 页头状态栏和效果页「当前状态」共用的一份接线：同一批行、同一套点 × / 调级 / 看来源。
import { computed, ref } from 'vue'
import { activeRows, type ActiveRow, type StatusMeta, type StatusSheet, type StatusSource } from '../../core/status'
import { usePersonStore } from '../../stores/person'
import { useStatusService } from '../../stores/status-service'
import { askConfirm } from '../kit/confirm'
import { openEntry } from '../libview/open'
import { openFields } from './edit-open'
import { openEffectEditor } from './effect-open'
import { shownName, shownRef } from './table/rows'

export function useStatusRows() {
  const person = usePersonStore()
  const service = useStatusService()
  const rows = computed<ActiveRow[]>(() => (person.sheet ? activeRows(person.sheet as StatusSheet, (person.glossary?.statuses ?? []) as StatusMeta[]) : []))
  const busy = ref(false)
  async function guard(action: () => Promise<unknown>): Promise<void> {
    if (busy.value || person.readOnly) return
    busy.value = true
    try { await action() } finally { busy.value = false }
  }

  const dismiss = (row: ActiveRow, source: StatusSource): Promise<void> => guard(async () => {
    const who = person.id
    if (!who) return
    if (source.dismiss === 'break' && !await askConfirm({ title: '打断专注', message: row.name === '专注' ? '打断当前专注？' : `打断「${row.name}」的专注？`, details: ['可以撤销。'], confirmLabel: '打断', danger: false })) return
    if (person.id === who) await service.dismiss(who, row.name, source)
  })
  const level = (row: ActiveRow, value: number): Promise<void> => guard(async () => {
    if (person.id && row.statusId) await service.setLevel(person.id, row.statusId, row.name, value)
  })

  /** 看来源：物品 = 库里那一条（没有就看它的字段）；库条目效果 = 原文；自己写的 = 打开这条效果。 */
  function see(_row: ActiveRow, source: StatusSource): void {
    const sheet = person.sheet
    if (!sheet) return
    if (source.itemId) {
      const ref = shownRef(sheet, source.itemId), name = shownName(sheet, source.itemId)
      if (ref) openEntry(ref as never, name)
      else openFields(name, { itemId: source.itemId, path: 'system' }, { width: 680, itemName: name })
      return
    }
    const effect = ((sheet.effects ?? []) as Array<{ id: string; mark?: { sourceRef?: unknown } | null }>).find((e) => e.id === source.effectId)
    if (effect?.mark?.sourceRef) openEntry(effect.mark.sourceRef as never, source.label)
    else if (effect) openEffectEditor(`效果「${source.label}」`, { effectId: effect.id, itemId: null })
  }
  return { rows, busy, dismiss, level, see }
}
