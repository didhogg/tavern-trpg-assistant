import { defineStore } from 'pinia'
import { reactive, ref, shallowRef, watch } from 'vue'
import type { ActivityAttackResult, ActivityDamageResult } from '../rules/kernel/activity-rolls'
import type { ActionRecipe, ActionReport } from '../rules/kernel/workflow-types'
import { addPoint, newRecipe, touchedOf } from './action-workflow-recipe'
import type { CheckAdvMode } from '../rules/kernel/checks'
import { executed } from '../rules/kernel/host'
import { useAppStore } from './app'
import { useCampaignStore } from './campaign'
import { consumeCheckTestPoint } from './check-runner'
import { useCheckTrayStore } from './check-tray'
import { useDiceStore } from './dice'
import { usePersonStore } from './person'
import { useUiStore } from './ui'

export interface QuickActivityContext {
  kind: 'attack' | 'damage'
  actorId: string
  actorName: string
  itemId: string
  itemName: string
  activityId: string | null
  hasDamage: boolean
  damageActivityId: string | null
  isHealing: boolean
  formulaHint: string
}

export interface ActivityDamagePartView {
  formula: string
  total: number
  label: string
  dice: Array<{ faces: number; results: Array<{ result: number; active: boolean }> }>
}

export interface ActivityDamageView extends Omit<ActivityDamageResult, 'parts'> {
  parts: ActivityDamagePartView[]
}

export const useActivityRollStore = defineStore('activity-roll', () => {
  const app = useAppStore()
  const campaign = useCampaignStore()
  const dice = useDiceStore()
  const person = usePersonStore()
  const ui = useUiStore()

  const active = shallowRef<QuickActivityContext | null>(null)
  const draft = reactive<{ mode: CheckAdvMode; bonus: string; targetAc: string | number; critical: boolean }>({
    mode: 'rule', bonus: '', targetAc: '', critical: false,
  })
  const rolling = ref(false)
  const rollError = ref('')
  const attackResult = shallowRef<ActivityAttackResult | null>(null)
  const damageResult = shallowRef<ActivityDamageView | null>(null)
  const lastRecordId = ref<number | null>(null)
  const fillState = ref<'idle' | 'done' | 'failed'>('idle')
  const copied = ref(false)
  let fillTimer: ReturnType<typeof setTimeout> | undefined
  let copyTimer: ReturnType<typeof setTimeout> | undefined

  const backend = () => app.svc().backend.people
  const ownerKey = () => campaign.owner?.ownerKey ?? null

  watch(() => campaign.contextVersion, () => { clear() })

  function clearResult(): void {
    attackResult.value = null; damageResult.value = null; lastRecordId.value = null
    rollError.value = ''; fillState.value = 'idle'; copied.value = false
  }

  function clear(): void {
    active.value = null; clearResult(); rolling.value = false
  }

  function resetDraft(): void {
    draft.mode = 'rule'; draft.bonus = ''; draft.targetAc = ''; draft.critical = false
  }

  function openAttack(ctx: Omit<QuickActivityContext, 'kind'>): void {
    const checkTray = useCheckTrayStore()
    checkTray.queued = null; checkTray.tab = 'check'; checkTray.collapsed = false; ui.diceOpen = true
    active.value = { ...ctx, kind: 'attack' }
    resetDraft()
    clearResult()
  }

  function openDamage(ctx: Omit<QuickActivityContext, 'kind'>): void {
    const checkTray = useCheckTrayStore()
    checkTray.queued = null; checkTray.tab = 'check'; checkTray.collapsed = false; ui.diceOpen = true
    active.value = { ...ctx, kind: 'damage' }
    resetDraft()
    clearResult()
  }

  function switchToDamage(autoCritical = false): void {
    if (!active.value || !active.value.hasDamage) return
    active.value = {
      ...active.value,
      kind: 'damage',
      activityId: active.value.damageActivityId ?? active.value.activityId,
    }
    draft.critical = autoCritical
    draft.bonus = ''
    clearResult()
  }

  async function takeDie(faces: number): Promise<number> {
    const preset = consumeCheckTestPoint(faces)
    if (preset !== null) return preset
    const r = await dice.rollFormula(`1d${faces}`)
    if (r.status !== 'complete' || !r.used?.length) throw new Error('骰子程序未能掷出所需骰点')
    return r.used[0].value
  }

  /** P7-11：列上试掷也走行动整机（官方「用」→ 卡 → 按道掷骰），不扣资源、不改目标，跑完撤销。缺骰点向骰盘要。 */
  async function runTrial(owner: string, recipe: ActionRecipe): Promise<ActionReport> {
    let r = recipe
    for (let step = 0; step < 48; step++) {
      const tried = await backend().attempt(owner, r.casterId, 'actionRun', r)
      const status = tried.outcome.status
      if (tried.changes.length) await backend().cancel(owner, touchedOf(r))
      const need = tried.outcome.missing?.dice as { faces: number; lane?: string } | undefined
      if (status === 'missing' && need?.lane) { r = addPoint(r, need.lane, await takeDie(Number(need.faces) || 20)); continue }
      if (!executed(status) || !tried.outcome.result) throw new Error(tried.outcome.error ?? `掷骰未能完成（${status}）`)
      const rep = tried.outcome.result as ActionReport
      if (rep.blocked.length) throw new Error(rep.blocked.join('；'))
      return rep
    }
    throw new Error('掷骰步骤过多，已中止')
  }

  /** 试掷用的选择单：不消耗、不开专注、不选目标。 */
  function trialRecipe(cur: QuickActivityContext, activityId: string | null): ActionRecipe {
    const id = activityId ?? ''
    return {
      ...newRecipe(cur.actorId, cur.itemId, id, { activityId: id || undefined, consumeAction: false, consumeSpellSlot: false, consumeResources: false, causeResources: false, concentrationBegin: false }),
      apply: false,
    }
  }

  function typeName(key: string, fallback: string | null): string {
    const tables = person.glossary?.tables as Record<string, Record<string, string> | undefined> | undefined
    return (key && (tables?.damageTypes?.[key] ?? tables?.healingTypes?.[key])) || fallback || ''
  }

  async function roll(): Promise<void> {
    const cur = active.value, owner = ownerKey()
    if (!cur || !owner || rolling.value) return
    rolling.value = true; clearResult()
    try {
      await person.serial(async () => {
        try {
          if (cur.kind === 'attack') {
            const acTrim = String(draft.targetAc ?? '').trim()
            const target = acTrim !== '' && Number.isFinite(Number(acTrim)) ? Number(acTrim) : null
            const bonusTrim = String(draft.bonus ?? '').trim()
            const rep = await runTrial(owner, { ...trialRecipe(cur, cur.activityId), attacks: [{ targetId: null, mode: draft.mode, bonus: bonusTrim, acOverride: target, manualHit: null, manualCrit: null }], lanes: { 'attack:0': [] } })
            const a = rep.attacks[0]
            if (!a) throw new Error('这项物品没有可用的命中动作')
            const res: ActivityAttackResult = {
              itemId: cur.itemId, activityId: rep.card?.activityId ?? String(cur.activityId ?? ''), formula: a.formula, total: a.total, target: a.targetAc,
              success: a.targetAc !== null ? a.hit : null, natural: a.natural, mode: a.mode, isCritical: a.isCritical, isFumble: a.isFumble, dice: a.dice,
              hasDamage: !!rep.card?.hasDamage, damageActivityId: rep.card?.hasDamage ? rep.card.activityId : null,
            }
            attackResult.value = res
            const modeTag = res.mode === 'adv' ? ' 优势' : res.mode === 'dis' ? ' 劣势' : ''
            const acTag = res.target !== null ? ` · 对 AC ${res.target} ${res.success ? '命中' : '未中'}` : ''
            const critTag = res.isCritical ? '（暴击）' : res.isFumble ? '（大失败）' : ''
            const line = `${res.formula}${modeTag} = ${res.total}${acTag}${critTag}`
            lastRecordId.value = dice.record({
              source: 'attack',
              title: `${cur.actorName} · ${cur.itemName}（命中）`,
              subtitle: line,
              note: `${cur.itemName} 命中`,
              expression: res.formula,
              formula: res.formula,
              mode: res.mode,
              total: res.total,
              ...(res.natural ? { natural: res.natural } : {}),
              line,
              details: [`公式：${res.formula}`, ...res.dice.map((d) => `d${d.faces}：${d.results.map((x) => (x.active ? String(x.result) : `${x.result}(舍弃)`)).join('、')}`)],
              applied: true,
            }).id
          } else {
            const bonusTrim = String(draft.bonus ?? '').trim()
            const base = trialRecipe(cur, cur.activityId)
            const first = await runTrial(owner, base)
            const viaAttack = !!first.card?.hasAttack
            const rep = await runTrial(owner, viaAttack
              ? { ...base, damageBonus: bonusTrim, attacks: [{ targetId: null, mode: 'rule', bonus: '', acOverride: null, manualHit: true, manualCrit: draft.critical }], lanes: { 'damage:0': [] } }
              : { ...base, damageBonus: bonusTrim, damageCritical: draft.critical, lanes: { damage: [] } })
            const d = rep.damages[viaAttack ? 'damage:0' : 'damage']
            if (!d) throw new Error('这项物品没有可用的伤害或治疗公式')
            const raw: ActivityDamageResult = { itemId: cur.itemId, activityId: rep.card?.activityId ?? '', isCritical: d.isCritical || draft.critical, isHealing: d.isHealing, total: d.total, formula: d.formula, parts: d.parts }
            const parts: ActivityDamagePartView[] = raw.parts.map((p) => ({
              formula: p.formula, total: p.total, label: typeName(p.type, p.typeLabel), dice: p.dice,
            }))
            damageResult.value = { ...raw, parts }
            const kindLabel = raw.isHealing ? '治疗' : '伤害'
            const segs = parts.map((p) => `${p.formula}=${p.total}${p.label ? ` ${p.label}` : ''}`).join(' + ')
            const line = `${segs}${raw.isCritical ? '（暴击）' : ''} → 合计 ${raw.total}`
            lastRecordId.value = dice.record({
              source: 'damage',
              title: `${cur.actorName} · ${cur.itemName}（${kindLabel}）`,
              subtitle: line,
              note: `${cur.itemName} ${kindLabel}`,
              expression: raw.formula || cur.formulaHint,
              formula: raw.formula || cur.formulaHint,
              mode: 'normal',
              total: raw.total,
              line,
              details: parts.map((p) => `${p.label || kindLabel}：${p.formula} = ${p.total}`),
              applied: true,
            }).id
          }
        } finally {
          await backend().cancel(owner, [cur.actorId]).catch((e) => console.warn('[trpg-assistant] 快捷掷骰恢复失败', e))
        }
      })
    } catch (e) {
      rollError.value = e instanceof Error ? e.message : String(e)
    } finally {
      rolling.value = false
    }
  }

  function fillResult(): boolean {
    const rec = lastRecordId.value ? dice.history.find((h) => h.id === lastRecordId.value) : null
    if (!rec) return false
    const ok = dice.fill(rec)
    fillState.value = ok ? 'done' : 'failed'
    if (fillTimer !== undefined) clearTimeout(fillTimer)
    if (ok) fillTimer = setTimeout(() => (fillState.value = 'idle'), 2000)
    return ok
  }

  async function copyResult(): Promise<boolean> {
    const rec = lastRecordId.value ? dice.history.find((h) => h.id === lastRecordId.value) : null
    if (!rec) return false
    const ok = await dice.copy(rec)
    copied.value = ok
    if (copyTimer !== undefined) clearTimeout(copyTimer)
    if (ok) copyTimer = setTimeout(() => (copied.value = false), 2000)
    return ok
  }

  return {
    active, draft, rolling, rollError, attackResult, damageResult, fillState, copied,
    openAttack, openDamage, switchToDamage, clear, roll, fillResult, copyResult,
  }
})
