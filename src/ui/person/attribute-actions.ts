// 属性账本的界面动作：逐值取下 / 恢复、整列取下 / 恢复。
// 取下记录走现有 off（advancement 的 part、单属性效果的 effect、多属性效果的 change）；
// 没有作者父物品的效果走官方「停用」，不另存第二套状态。
import { usePersonStore } from '../../stores/person'
import type { OffRow } from '../../rules/kernel/frame/off'
import type { AttributeColumnKey, ShownAttributePanel } from '../../rules/kernel/person-views'

export type ShownAttributeRow = ShownAttributePanel['abilities'][number]
export type ShownAdjustment = ShownAttributeRow['columns'][AttributeColumnKey][number]

export const COLUMN_LABEL: Record<AttributeColumnKey, string> = {
  race: '种族', background: '背景', class: '职业', growth: '成长', feat: '专长', item: '物品', other: '其他', manual: '手动加成', override: '手动覆盖',
}
export const AUTO_COLUMNS: AttributeColumnKey[] = ['race', 'background', 'class', 'growth', 'feat', 'item', 'other']
export const isAutoColumn = (col: AttributeColumnKey): boolean => AUTO_COLUMNS.includes(col)

export const signed = (raw: string | number): string => {
  const v = String(raw ?? '').trim()
  return /^-?\d+(\.\d+)?$/.test(v) ? (Number(v) >= 0 ? `+${Number(v)}` : `−${Math.abs(Number(v))}`) : v
}
export function valueText(a: ShownAdjustment): string {
  if (a.label) return a.label
  if (a.modeCode === 'override') return `覆盖 ${a.value}`
  if (a.modeCode === 'add') return signed(a.value)
  if (a.modeCode === 'subtract') return `−${a.value}`
  if (a.modeCode === 'multiply') return `×${a.value}`
  return a.modeLabel ? `${a.modeLabel} ${a.value}` : a.value
}
export function sourceText(a: ShownAdjustment): string {
  return a.sourceName || a.effectName || ''
}
export function sourceTitle(a: ShownAdjustment): string {
  return [a.sourceName, a.effectName].filter((x, i, all) => !!x && all.indexOf(x) === i).join(' · ')
}
const labelOf = (row: ShownAttributeRow, a: ShownAdjustment): string => `${row.label ?? a.key} ${valueText(a)}`
const same = (a: OffRow, b: OffRow): boolean => a.ref === b.ref && (a.advancement ?? '') === (b.advancement ?? '') && (a.level ?? -1) === (b.level ?? -1)
  && (a.part ?? '') === (b.part ?? '') && (a.effect ?? '') === (b.effect ?? '') && (a.change ?? -1) === (b.change ?? -1)
const offRows = (): OffRow[] => (usePersonStore().sheet?.off ?? []) as OffRow[]

export async function takeOne(row: ShownAttributeRow, a: ShownAdjustment): Promise<boolean> {
  const person = usePersonStore()
  if (a.takenDown) return true
  if (a.off) {
    const target = { ...a.off, label: labelOf(row, a) }
    return person.setOff(`取下${labelOf(row, a)}`, [...offRows(), target])
  }
  if (a.effectId) return person.edit(`取下${labelOf(row, a)}`, [{ kind: 'effect', effectId: a.effectId, itemId: a.sourceItemId ?? undefined, path: 'disabled', value: true }])
  return false
}

export async function restoreOne(row: ShownAttributeRow, a: ShownAdjustment): Promise<boolean> {
  const person = usePersonStore()
  if (!a.takenDown) return true
  if (a.off) return person.setOff(`恢复${labelOf(row, a)}`, offRows().filter((o) => !same(o, a.off!)))
  if (a.effectId) return person.edit(`恢复${labelOf(row, a)}`, [{ kind: 'effect', effectId: a.effectId, itemId: a.sourceItemId ?? undefined, path: 'disabled', value: false }])
  return false
}

/** 整列取下：整张表这一列所有生效的自动调整，一次写入（同一条撤销）；没有 off 的效果另走一条停用。 */
export async function takeColumn(panel: ShownAttributePanel, col: AttributeColumnKey): Promise<boolean> {
  const person = usePersonStore()
  const all = panel.abilities.flatMap((row) => row.columns[col].filter((a) => !a.takenDown).map((a) => ({ row, a })))
  const off = all.filter(({ a }) => a.off).map(({ row, a }) => ({ ...a.off!, label: labelOf(row, a) }))
  const direct = all.filter(({ a }) => !a.off && a.effectId).map(({ a }) => a)
  let ok = true
  if (off.length) ok = await person.setOff(`全部取下${COLUMN_LABEL[col]}`, [...offRows(), ...off]) && ok
  if (direct.length) ok = await person.edit(`取下${COLUMN_LABEL[col]}的停用效果`, direct.map((a) => ({ kind: 'effect' as const, effectId: a.effectId!, itemId: a.sourceItemId ?? undefined, path: 'disabled', value: true }))) && ok
  return ok
}

/** 整列恢复：整张表这一列所有已取下的调整一次恢复。 */
export function setManualEnabled(panel: ShownAttributePanel, col: AttributeColumnKey, enabled: boolean): Promise<boolean> {
  const person = usePersonStore()
  const rows = panel.abilities.flatMap((row) => row.columns[col]).filter((a) => a.effectId)
  if (!rows.length) return Promise.resolve(false)
  return person.edit(enabled ? '全部启用' : '全部停用', rows.map((a) => ({ kind: 'effect' as const, effectId: a.effectId!, itemId: a.sourceItemId ?? undefined, path: 'disabled', value: !enabled })))
}

export async function restoreColumn(panel: ShownAttributePanel, col: AttributeColumnKey): Promise<boolean> {
  const person = usePersonStore()
  const all = panel.abilities.flatMap((row) => row.columns[col].filter((a) => a.takenDown).map((a) => a))
  const gone = all.filter((a) => a.off).map((a) => a.off!)
  const direct = all.filter((a) => !a.off && a.effectId)
  let ok = true
  if (gone.length) ok = await person.setOff(`恢复${COLUMN_LABEL[col]}`, offRows().filter((o) => !gone.some((g) => same(o, g)))) && ok
  if (direct.length) ok = await person.edit(`恢复${COLUMN_LABEL[col]}的停用效果`, direct.map((a) => ({ kind: 'effect' as const, effectId: a.effectId!, itemId: a.sourceItemId ?? undefined, path: 'disabled', value: false }))) && ok
  return ok
}
