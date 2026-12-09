import { defineStore } from 'pinia'
import { reactive, ref, shallowRef, watch } from 'vue'
import type { ActivityAttackResult, ActivityDamageResult } from '../rules/kernel/activity-rolls'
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

  async function runAttempt<T>(owner: string, actorId: string, fn: string, req: unknown): Promise<T> {
    const consumed: number[] = []
    for (let step = 0; step < 24; step++) {
      const tried = await backend().attempt(owner, actorId, fn, actorId, req, consumed)
      const status = tried.outcome.status
      if (status === 'missing' && tried.outcome.missing?.dice) {
        if (tried.changes.length) await backend().cancel(owner, [actorId])
        consumed.push(await takeDie(Number(tried.outcome.missing.dice.faces) || 20))
        continue
      }
      if (!executed(status) || !tried.outcome.result) {
        if (tried.changes.length) await backend().cancel(owner, [actorId])
        throw new Error(tried.outcome.error ?? `掷骰未能完成（${status}）`)
      }
      return tried.outcome.result as T
    }
    throw new Error('掷骰步骤过多，已中止')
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
            const res = await runAttempt<ActivityAttackResult>(owner, cur.actorId, 'activityAttackRoll', {
              itemId: cur.itemId, activityId: cur.activityId, mode: draft.mode,
              ...(bonusTrim ? { bonus: bonusTrim } : {}), ...(target !== null ? { target } : {}),
            })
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
            const raw = await runAttempt<ActivityDamageResult>(owner, cur.actorId, 'activityDamageRoll', {
              itemId: cur.itemId, activityId: cur.activityId, critical: draft.critical,
              ...(bonusTrim ? { bonus: bonusTrim } : {}),
            })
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
