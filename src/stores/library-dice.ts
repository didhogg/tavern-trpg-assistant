import { defineStore } from 'pinia'
import { computed, ref, shallowRef, type ComputedRef, type InjectionKey } from 'vue'
import type { DiceChoice, DiceEntry, DicePlan, DiceResolved } from '../library/runtime/frame/dice-commands'
import { useAppStore } from './app'
import { useCheckTrayStore } from './check-tray'
import { useDiceStore } from './dice'
import { useToastStore } from './toast'
import { useUiStore } from './ui'

type Plan = Extract<DicePlan, { ok: true }>

/** 资料页把「这是哪一条」交给页里的骰子（provide / inject），骰盘说明写成「火球术 · 8d6」。 */
export const DICE_SOURCE: InjectionKey<ComputedRef<string>> = Symbol('trpg-dice-source')

/**
 * 资料里的骰子 → 骰盘（P7-12 ③）：点了 → 问作者这颗骰子要问什么（dicePlan）→ 默认答案拼出骰式（diceResolve）→
 * 填进骰盘自由骰页并打开；用户在骰盘里改答案就重新拼。掷、记录、复制、填入酒馆都走自由骰原来那一条。
 * 判断与拼骰式全在作者小窗里（frame/dice-commands.ts），这里只存题目和答案。
 */
export const useLibraryDiceStore = defineStore('library-dice', () => {
  const app = useAppStore()
  const dice = useDiceStore()
  const toast = useToastStore()

  const entry = shallowRef<DiceEntry | null>(null)
  const codeSet = ref('cn')
  const label = ref('')
  const plan = shallowRef<Plan | null>(null)
  const choice = ref<DiceChoice>({})
  /** 最近一次拼好的骰式；骰盘里的骰式被用户改掉后这一条就不再显示（题目只对它有效）。 */
  const formula = ref('')
  const error = ref('')
  let seq = 0

  const active = computed(() => !!plan.value && !!formula.value && dice.text.trim() === formula.value)
  /** 作者点骰时会问的东西有没有（几种骰式 / 填数 / 升环 / PB 等）：有就不能 Shift 直接掷。 */
  const hasQuestions = computed(() => {
    const p = plan.value
    if (!p) return false
    const o = p.options[choice.value.option ?? 0]
    return p.options.length > 1 || !!p.scaling || !!o?.prompts.length || !!(o && (o.needs.pb || o.needs.spellLevel || o.needs.classLevel))
  })

  const frame = async () => app.svc().backend.library.service.frameOf(codeSet.value)

  function defaults(p: Plan): DiceChoice {
    const o = p.options[0]
    return {
      option: 0,
      prompts: o?.prompts.map((x) => x.default) ?? [],
      level: p.scaling?.levels[0]?.key ?? null,
      mod: null,
      // 作者弹框的默认值：PB 2、召唤环阶 / 等级 1（render-dice.js _pHandleRoll2）
      ...(o?.needs.pb ? { pb: 2 } : {}),
      ...(o?.needs.spellLevel ? { spellLevel: 1 } : {}),
      ...(o?.needs.classLevel ? { classLevel: 1 } : {}),
    }
  }

  async function resolve(): Promise<DiceResolved | null> {
    if (!entry.value || !plan.value) return null
    const mine = ++seq
    const r = await (await frame()).call('diceResolve', JSON.parse(JSON.stringify(entry.value)), JSON.parse(JSON.stringify(choice.value))) as DiceResolved
    if (mine !== seq) return null
    if (!r.ok) { error.value = r.reason; return r }
    error.value = ''
    formula.value = r.formula
    dice.setText(r.formula)
    dice.setNote(label.value)
    dice.setOutcome(r.formula, r.success)
    return r
  }

  function showTray(): void {
    const tray = useCheckTrayStore()
    dice.settingsOpen = false
    tray.tab = 'free'
    tray.collapsed = false
    useUiStore().diceOpen = true
  }

  /** 点资料里的骰子。source = 所在条目名；name = 这颗骰子的名字（作者给的，可空）；quick（Shift）= 没有要问的就直接掷。 */
  async function open(next: DiceEntry, set: string, opts: { source?: string; name?: string; quick?: boolean } = {}): Promise<void> {
    try {
      entry.value = JSON.parse(JSON.stringify(next)) as DiceEntry
      codeSet.value = set
      const p = await (await frame()).call('dicePlan', entry.value) as DicePlan
      if (!p.ok) { toast.error(`这颗骰子掷不了：${p.reason}`); return }
      plan.value = p
      const own = opts.name || p.name || p.display
      label.value = [opts.source, own].filter((x, i, a) => x && a.indexOf(x) === i).join(' · ')
      choice.value = defaults(p)
      const r = await resolve()
      showTray()
      if (r?.ok && opts.quick && !hasQuestions.value) await dice.roll()
    } catch (e) {
      console.error('[trpg-assistant] 资料骰子没能交给骰盘', e)
      toast.error('这颗骰子没能交给骰盘')
    }
  }

  async function update(patch: Partial<DiceChoice>): Promise<void> {
    const p = plan.value
    if (!p) return
    const next = { ...choice.value, ...patch }
    if (patch.option !== undefined && patch.option !== choice.value.option) {
      const o = p.options[patch.option]
      next.prompts = o?.prompts.map((x) => x.default) ?? []
      if (o?.needs.pb && next.pb == null) next.pb = 2
      if (o?.needs.spellLevel && next.spellLevel == null) next.spellLevel = 1
      if (o?.needs.classLevel && next.classLevel == null) next.classLevel = 1
    }
    choice.value = next
    await resolve()
  }

  function dismiss(): void { plan.value = null; entry.value = null; formula.value = ''; error.value = '' }

  return { entry, codeSet, label, plan, choice, formula, error, active, hasQuestions, open, update, dismiss }
})
