// P7-4 第二批：多角色单次原子落盘（消耗资源/法术位/数量/专注 + 目标加减血/停专注/挂效果）。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方文档对象无 TypeScript 声明 */
import type { WorkflowCommitRequest, WorkflowCommitResult, WorkflowUsageOverrides } from '../workflow-types'
import { resolveWorkflowActivity } from './workflow-helpers'

const g = globalThis as any
const NO_DIALOG = { configure: false }
const NO_MESSAGE = { create: false }

function buildCommitUsageConfig(usage: WorkflowUsageOverrides, isCause: boolean): Record<string, unknown> {
  const cfg: Record<string, unknown> = {
    subsequentActions: false,
    legacy: false,
  }
  if (usage.spellSlot) cfg.spell = { slot: usage.spellSlot }
  if (typeof usage.scalingValue === 'number' && Number.isFinite(usage.scalingValue)) {
    cfg.scaling = Math.max(0, Math.trunc(usage.scalingValue) - 1)
  }
  const consume: Record<string, unknown> = {}
  if (usage.consumeAction !== undefined) consume.action = usage.consumeAction
  if (usage.consumeSpellSlot !== undefined) consume.spellSlot = usage.consumeSpellSlot
  if (usage.consumeResources !== undefined) consume.resources = usage.consumeResources
  if (Object.keys(consume).length) cfg.consume = consume
  if (isCause) {
    cfg.cause = { resources: usage.causeResources ?? true }
  }
  if (usage.concentrationBegin !== undefined || usage.concentrationEnd !== undefined) {
    cfg.concentration = {
      ...(usage.concentrationBegin !== undefined ? { begin: usage.concentrationBegin } : {}),
      ...(usage.concentrationEnd ? { end: usage.concentrationEnd } : {}),
    }
  }
  return cfg
}

export async function workflowCommitCommand(
  getActor: (id: string) => any,
  req: WorkflowCommitRequest,
): Promise<WorkflowCommitResult> {
  const caster = getActor(req.casterId)
  const initialCtx = resolveWorkflowActivity(caster, req.itemId, req.activityId, 0)
  const { sourceItem, sourceActivity, degradedReason } = initialCtx

  // CastActivity：若尚未在施法者身上缓存对应法术，先按官方链路创建缓存法术再使用目标活动，避免弹出 ActivityChoiceDialog
  let useActivity = initialCtx.effectiveActivity
  let effectSourceItem = initialCtx.effectiveItem
  const usageCfg = buildCommitUsageConfig(req.usage, !!initialCtx.linkedCauseActivity)

  if (sourceActivity.type === 'cast') {
    let spell = sourceActivity.cachedSpell
    if (!spell && typeof sourceActivity.getCachedSpellData === 'function') {
      const data = await sourceActivity.getCachedSpellData()
      if (data) {
        const created = await caster.createEmbeddedDocuments('Item', [data])
        spell = created?.[0]
      }
    }
    if (spell) {
      effectSourceItem = spell
      const acts = [...(spell.system?.activities?.contents ?? [])].filter((a: any) => !a.isHidden)
      if (acts[0]) {
        useActivity = acts[0]
        usageCfg.cause = {
          activity: sourceActivity.relativeUUID,
          resources: req.usage.causeResources ?? true,
        }
      }
    }
  } else if (sourceActivity.type === 'forward' && initialCtx.linkedCauseActivity) {
    usageCfg.cause = {
      activity: sourceActivity.relativeUUID,
      resources: req.usage.causeResources ?? true,
    }
  }

  // 若启用武器攻击模式/弹药记忆，记入 last 供下次使用；仅在确有变化时由活动本身或显式配置处理
  const usageResult = await useActivity.use(usageCfg, NO_DIALOG, NO_MESSAGE)
  if (!usageResult) throw Error('活动消耗未完成（资源、法术位或专注上限不足）')

  // 若使用后物品数量归零且消耗配置未自动删除，尊重官方 consumption updates 结果，不擅自删除
  if (req.usage.ammunition) {
    const ammoItem = caster.items?.get?.(req.usage.ammunition)
    const qty = Number(ammoItem?.system?.quantity ?? 0)
    const spent = Math.min(qty, Math.max(1, Math.trunc(Number(req.ammoSpent ?? 1))))
    if (ammoItem && qty > 0 && spent > 0) {
      await ammoItem.update({ 'system.quantity': qty - spent })
    }
  }
  const casterSummary: string[] = []
  if (req.usage.consumeSpellSlot && req.usage.spellSlot) {
    const slot = caster.system?.spells?.[req.usage.spellSlot]
    casterSummary.push(`消耗 ${slot?.label ?? req.usage.spellSlot}（余 ${slot?.value ?? 0}/${slot?.max ?? 0}）`)
  }
  const latestSource = caster.items?.get?.(sourceItem.id)
  if (latestSource) {
    const uses = latestSource.system?.uses
    if (uses?.max) casterSummary.push(`${latestSource.name} 次数余 ${uses.value}/${uses.max}`)
    if (Number.isFinite(latestSource.system?.quantity) && latestSource.system.quantity !== sourceItem.system?.quantity) {
      casterSummary.push(`${latestSource.name} 数量余 ${latestSource.system.quantity}`)
    }
  }
  if (req.usage.concentrationBegin) casterSummary.push(`已进入专注（${sourceItem.name}）`)

  const targetResults: WorkflowCommitResult['targetResults'] = []
  if (req.applyToTargets) {
    const availableEffects = [...(effectSourceItem.effects ?? []), ...(sourceItem.effects ?? [])]
    for (const t of req.targets) {
      const targetActor = getActor(t.actorId)
      const hp = targetActor.system?.attributes?.hp ?? {}
      const hpBefore = Number(hp.value ?? 0)
      const tempBefore = Number(hp.temp ?? 0)

      if (t.damages.length > 0 && t.multiplier > 0) {
        await targetActor.applyDamage(g.foundry.utils.deepClone(t.damages), { multiplier: t.multiplier })
      }
      if (t.endConcentration && typeof targetActor.endConcentration === 'function') {
        await targetActor.endConcentration()
      }
      const appliedNames: string[] = []
      if (t.effectIds.length > 0) {
        const toCreate: any[] = []
        const seen = new Set<string>()
        for (const eid of t.effectIds) {
          if (seen.has(eid)) continue
          seen.add(eid)
          const eff = availableEffects.find((e: any) => String(e.id) === eid)
          if (!eff) continue
          const raw = eff.toObject()
          delete raw._id
          raw.transfer = false
          raw.origin = raw.origin ?? effectSourceItem.uuid ?? sourceItem.uuid
          toCreate.push(raw)
          appliedNames.push(String(raw.name ?? '状态效果'))
        }
        if (toCreate.length) await targetActor.createEmbeddedDocuments('ActiveEffect', toCreate)
      }

      const nowHp = targetActor.system?.attributes?.hp ?? {}
      targetResults.push({
        actorId: String(targetActor.id),
        actorName: String(targetActor.name ?? ''),
        hpBefore,
        hpAfter: Number(nowHp.value ?? hpBefore),
        tempBefore,
        tempAfter: Number(nowHp.temp ?? tempBefore),
        concentrationEnded: !!t.endConcentration,
        effectsApplied: appliedNames,
      })
    }
  }

  return {
    casterId: String(caster.id),
    casterName: String(caster.name ?? ''),
    itemName: String(sourceItem.name ?? ''),
    activityName: String(sourceActivity.name ?? useActivity.name ?? ''),
    degradedReason,
    casterSummary,
    targetResults,
  }
}
