// 各人物分页 / 侧栏收藏 / 物品卡「活动」共用：判断能否进入行动自动化流程、打开向导弹窗与列上快速掷骰。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方文档与上下文显示数据没有完整 TS 声明 */
import { markRaw } from 'vue'
import type { ShownActionItemMeta } from '../../rules/kernel/action-meta'
import { useModalStore } from '../../stores/modal'
import { openActivityAttack, openActivityDamage, openSaveDcGroup } from '../dice/entry'
import { filterZeroDiceDamages } from '../person/actions-groups'
import type { ActivityRowData } from '../person/activity-row'
import type { DocRow } from '../person/table/rows'
import ActionWorkflowDialog from './ActionWorkflowDialog.vue'

const NON_USABLE_TYPES = new Set(['effect', 'class', 'subclass', 'race', 'background', 'container', 'facility'])

export function canUseRawItem(item: any, ctx?: any): boolean {
  if (!item || NON_USABLE_TYPES.has(String(item.type ?? ''))) return false
  if (item.system?.identified === false) return false
  if (Array.isArray(ctx?.allActivities)) {
    return ctx.allActivities.some((a: any) => !a?.hidden && a?.canUse !== false)
  }
  const ctxActs = Array.isArray(ctx?.activities) ? ctx.activities : []
  const sysActs = item.system?.activities && typeof item.system.activities === 'object' ? Object.keys(item.system.activities) : []
  return ctxActs.length > 0 || sysActs.length > 0
}

export function canUseDocRow(row: DocRow): boolean {
  if (NON_USABLE_TYPES.has(String(row.type ?? ''))) return false
  return canUseRawItem(row.item, row.ctx)
}

export function canUseActivity(item: any, ctx: any, activityId: string): boolean {
  if (!activityId || !item || NON_USABLE_TYPES.has(String(item.type ?? ''))) return false
  if (item.system?.identified === false) return false
  if (Array.isArray(ctx?.allActivities)) {
    const found = ctx.allActivities.find((a: any) => String(a?.id ?? '') === activityId)
    return !!found && !found.hidden && found.canUse !== false
  }
  return !!item.system?.activities?.[activityId]
}

export function openActionWorkflow(params: {
  actorId: string
  itemId: string
  itemType?: string
  itemDisplayName: string
  activityId?: string | null
  mode?: 'create' | 'openDraft' | 'resume'
}): void {
  useModalStore().open({
    key: 'action-workflow',
    title: `${params.itemType === 'spell' ? '施放' : '使用'} · ${params.itemDisplayName}`,
    component: markRaw(ActionWorkflowDialog),
    props: {
      actorId: params.actorId,
      itemId: params.itemId,
      itemDisplayName: params.itemDisplayName,
      ...(params.activityId ? { activityId: params.activityId } : {}),
      ...(params.mode ? { mode: params.mode } : {}),
    },
    variant: 'dialog',
    width: 640,
    height: 680,
  })
}

function orderedRawActivities(row: DocRow): Array<{ id: string; type?: string; sort?: number; damage?: { parts?: unknown[] } }> {
  const raw = row.item?.system?.activities
  if (!raw || typeof raw !== 'object') return []
  return Object.entries(raw)
    .map(([id, a]: [string, any]) => ({ id: String(a?._id ?? a?.id ?? id), ...(a ?? {}) }))
    .sort((x, y) => Number(x.sort ?? 0) - Number(y.sort ?? 0))
}

export function quickRollDocRow(params: {
  actorId: string
  actorName: string
  row: DocRow
  kind: 'hit' | 'save' | 'damage'
  meta?: ShownActionItemMeta
  foldZeroDice?: boolean
}): void {
  const { actorId, actorName, row, kind, meta, foldZeroDice } = params
  if (!actorId) return
  const rawActs = orderedRawActivities(row)
  const atkAct = rawActs.find((a) => a.type === 'attack') ?? null
  const atkId = meta?.primaryAttackId ?? atkAct?.id ?? null
  const dmgAct = rawActs.find((a) => a.id === atkId && a.damage?.parts?.length)
    ?? rawActs.find((a) => a.damage?.parts?.length)
    ?? rawActs.find((a) => a.type === 'heal')
    ?? null
  const dmgId = meta?.primaryDamageId ?? dmgAct?.id ?? null
  const isHealing = meta ? !!meta.isHealing : dmgAct?.type === 'heal'
  const rawDamages = (Array.isArray(row.labels?.damages) ? row.labels.damages : [])
    .map((d: { label?: unknown; formula?: unknown }) => String(d.label ?? d.formula ?? ''))
    .filter(Boolean)
  const formulaHint = filterZeroDiceDamages(rawDamages, !!foldZeroDice).shown.join(' · ')

  if (kind === 'hit') {
    openActivityAttack({
      actorId,
      actorName,
      itemId: row.id,
      itemName: row.name,
      activityId: atkId,
      hasDamage: !!dmgId,
      damageActivityId: dmgId,
      isHealing,
      formulaHint,
    })
    return
  }
  if (kind === 'damage') {
    openActivityDamage({
      actorId,
      actorName,
      itemId: row.id,
      itemName: row.name,
      activityId: dmgId,
      hasDamage: !!dmgId,
      damageActivityId: dmgId,
      isHealing,
      formulaHint,
    })
    return
  }
  const ctxSave = row.ctx?.save
  const fallbackAbility = Array.isArray(ctxSave?.ability) ? String(ctxSave.ability[0] ?? '') : String(ctxSave?.ability ?? '')
  const fallbackDc = Number(ctxSave?.dc?.value ?? 0)
  const saveAbility = meta?.primarySave?.ability || fallbackAbility
  const saveDc = meta?.primarySave?.dc || fallbackDc
  if (saveAbility && saveDc > 0) {
    void openSaveDcGroup({ actorId, ability: saveAbility, dc: saveDc })
  }
}


/** 动作行（展开区 / 物品卡）点命中、豁免、伤害：编号用 §4.2 的 roll（cast 动作指到法术自己的动作），不拿 cast 自己的编号去掷。 */
export function quickRollActivity(params: {
  actorId: string
  actorName: string
  itemName: string
  activity: ActivityRowData
  kind: 'hit' | 'save' | 'damage'
}): void {
  const { actorId, actorName, itemName, activity, kind } = params
  if (!actorId) return
  const roll = activity?.roll
  if (!roll) return
  const itemId = roll.itemId
  const activityId = kind === 'hit' ? roll.attackId : kind === 'damage' ? roll.damageId : null
  if (kind !== 'save' && !activityId) return
  const rawDamages = (Array.isArray(activity.labels?.damages) ? activity.labels!.damages as Array<{ label?: unknown; formula?: unknown }> : [])
    .map((d) => String(d?.label ?? d?.formula ?? '')).filter(Boolean)
  const formulaHint = rawDamages.join(' · ')
  if (kind === 'hit') {
    openActivityAttack({
      actorId, actorName, itemId, itemName,
      activityId: roll.attackId, hasDamage: !!roll.damageId, damageActivityId: roll.damageId,
      isHealing: roll.isHealing, formulaHint,
    })
    return
  }
  if (kind === 'damage') {
    openActivityDamage({
      actorId, actorName, itemId, itemName,
      activityId: roll.damageId, hasDamage: !!roll.damageId, damageActivityId: roll.damageId,
      isHealing: roll.isHealing, formulaHint,
    })
    return
  }
  const save = activity.save
  const ability = String(save?.ability?.[0] ?? '')
  const dc = Number(save?.dc ?? 0)
  if (ability && dc > 0) void openSaveDcGroup({ actorId, ability, dc })
}
