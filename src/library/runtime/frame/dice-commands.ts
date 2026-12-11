// 骰子后端（上位设计 §3.3 a、§3.7）：全部转调作者 5etools 的骰子程序（render-dice.js / render.js），不自己解析。
// 掷骰的随机数：不给骰点时用作者自己的随机数入口（RollerUtil._randomise）；给骰点时按顺序消耗（结算、测试吃已掷点数）。
/* eslint-disable @typescript-eslint/no-explicit-any -- 作者程序是没有类型的 JS，这里只做转调 */
import { A, init } from './author'

const tree = (formula: string): any => A.Renderer.dice.lang.getTree3(formula)?.tree ?? null
const plain = (message: string): string => message.replace(/<[^>]+>/g, '')

/** 条目里的骰子标签（{@dice} {@damage} {@hit} {@d20} {@chance} {@recharge} {@scaledamage} 等）→ 作者生成的骰子条目。 */
export async function diceTag(tag: string, text: string): Promise<unknown> {
  await init()
  return A.Renderer.utils.getTagEntry(tag.startsWith('@') ? tag : `@${tag}`, text)
}

/** 作者能否读这个骰式，以及平均值；min/max 是作者定义的“所有骰子各自取最小/最大”。 */
export async function diceStats(formula: string): Promise<{ ok: boolean; average: number | null; min: number | null; max: number | null }> {
  await init()
  const t = tree(formula)
  if (!t) return { ok: false, average: null, min: null, max: null }
  return { ok: true, average: t.avg({}), min: t.min({}), max: t.max({}) }
}

export interface DiceGroupRead { count: number; sides: number; sign: 1 | -1 }
export type DiceRead =
  | { ok: true; simple: true; dice: DiceGroupRead[]; mod: number }
  | { ok: true; simple: false }
  | { ok: false; error: string }

/**
 * 骰盘打字时读骰式：作者读不了 → 作者给的原因。作者读得了，而且作者词法结果只是“若干 XdY 与整数相加减”时，
 * 按顺序交回每组骰子与加值（骰盘的骰子按钮用）；其余作者写法（kh、r、括号…）照样能掷，只是不拆成按钮。
 */
export async function diceRead(text: string): Promise<DiceRead> {
  await init()
  if (!text.trim()) return { ok: true, simple: true, dice: [], mod: 0 }
  try {
    if (!A.Renderer.dice.lang.getTree3(text, false)?.tree) return { ok: false, error: '作者骰子程序读不了这个骰式' }
  } catch (error) {
    return { ok: false, error: plain(error instanceof Error ? error.message : String(error)) }
  }
  const tk = A.Renderer.dice.tk
  const tokens: any[] = A.Renderer.dice.lang._lex3(text).lexed
  const int = (t: any): number | null => (t?.type === tk.TYP_NUMBER && /^\d+$/.test(String(t.value)) ? Number(t.value) : null)
  const dice: DiceGroupRead[] = []
  let mod = 0
  let i = 0
  while (i < tokens.length) {
    let sign: 1 | -1 = 1
    if (tokens[i] === tk.ADD || tokens[i] === tk.SUB) { sign = tokens[i] === tk.SUB ? -1 : 1; i++ } else if (i > 0) return { ok: true, simple: false }
    const n = int(tokens[i])
    if (tokens[i] === tk.DICE || tokens[i + 1] === tk.DICE) {
      const at = tokens[i] === tk.DICE ? i : i + 1
      const sides = int(tokens[at + 1])
      if (sides === null) return { ok: true, simple: false }
      dice.push({ count: at === i ? 1 : (n ?? 0), sides, sign })
      i = at + 2
    } else if (n !== null) { mod += sign * n; i++ } else return { ok: true, simple: false }
    if (dice.some((d) => !d.count)) return { ok: true, simple: false }
  }
  return { ok: true, simple: true, dice, mod }
}

export type DiceRollResult =
  | { status: 'complete'; formula: string; total: number; used: Array<{ min: number; max: number; value: number }>; text: string | null }
  | { status: 'missing'; formula: string; used: Array<{ min: number; max: number; value: number }>; missing: { dice: { min: number; max: number } } }
  | { status: 'unsupported'; formula: string; reason: string }
  | { status: 'error'; formula: string; error: string }

/**
 * 掷作者骰式。points 给了就按掷骰顺序消耗（每颗是 min..max 之间的整数），不够时不掷，返回 missing 并说明下一颗是几面骰
 * （设计 §3.5“缺东西暂停并说明缺什么”）；不给就用作者自己的随机数。两种方式都记下每颗骰子的点数。
 */
export async function diceRoll(formula: string, points?: number[]): Promise<DiceRollResult> {
  await init()
  const t = tree(formula)
  if (!t) return { status: 'unsupported', reason: '作者骰子程序读不了这个骰式', formula }
  const original = A.RollerUtil._randomise
  const used: Array<{ min: number; max: number; value: number }> = []
  let missing: { min: number; max: number } | null = null
  A.RollerUtil._randomise = (range: { min?: number; max: number }) => {
    const { min = 1, max } = range
    // 作者原入口对“最小大于最大”“只有一种结果”不取随机数，这里同样不消耗骰点
    if (min > max) return 0
    if (min === max) return max
    if (!points) {
      const value = original.call(A.RollerUtil, range)
      used.push({ min, max, value })
      return value
    }
    if (used.length >= points.length) { missing = { min, max }; throw Error('KERNEL_NEEDS_DICE') }
    const value = points[used.length]
    if (!Number.isInteger(value) || value < min || value > max) throw Error(`骰点 ${value} 不在 ${min}～${max} 之间`)
    used.push({ min, max, value })
    return value
  }
  try {
    const meta: any = {}
    const total = t.evl(meta)
    const text = meta.text?.join?.('').replace(/\s+/g, ' ').trim() ?? null
    return { status: 'complete', formula, total, used, text }
  } catch (error) {
    if (missing) return { status: 'missing', formula, used, missing: { dice: missing } }
    return { status: 'error', formula, error: error instanceof Error ? error.message : String(error) }
  } finally {
    A.RollerUtil._randomise = original
  }
}

// ── 资料里的骰子：作者「点骰子」整机（render-dice.js pRollerClickUseData → pRollerClick → getEventModifiedRollMeta → _pHandleRoll2）
// 作者在网页里用菜单和输入框问的几样，这里交回成题目（dicePlan），用户在骰盘里答完再按作者同一套办法拼出最终骰式（diceResolve）。
// 不自己判断：几种骰式（分号）、要填的数（#$prompt_number$#）、升环（prompt）、PB / 召唤环阶 / 召唤等级（作者词法标记）、
// 重击 / 减半 / 优势 / 劣势（getEventModifiedRollMeta）、成败门槛（successThresh / successMax）全部照作者。

/** 作者打包在骰子上的数据（Renderer.utils.getTagEntry / data-packed-dice）。 */
export interface DiceEntry {
  type?: string
  toRoll?: unknown
  name?: string
  displayText?: string
  subType?: string
  d20mod?: string
  prompt?: { entry?: string; mode?: string; options?: Record<string, string> }
  successThresh?: number
  successMax?: number
  chanceSuccessText?: string
  chanceFailureText?: string
  autoRoll?: boolean
  rollable?: boolean
}

export interface DicePrompt { min: number; max: number | null; default: number }
export interface DiceNeeds { pb: boolean; spellLevel: boolean; classLevel: boolean }
/** label = 作者菜单里这一种的写法（要填的数显示成 (𝑛)，pRollerClickUseData 同款）。 */
export interface DiceOptionPlan { formula: string; label: string; prompts: DicePrompt[]; needs: DiceNeeds }
export interface DiceSuccess { atLeast: number; successText: string | null; failureText: string | null }
export type DicePlan =
  | {
    ok: true
    name: string | null
    display: string
    options: DiceOptionPlan[]
    /** 升环：作者 prompt。levels 按作者顺序（键升序），add = 这一环加的骰（基础环为 null）。 */
    scaling: { title: string; mode: 'spell' | 'psi'; levels: Array<{ key: string; add: string | null }> } | null
    /** 按住 Shift / Ctrl 作者会怎么改：伤害 = 重击 / 减半；d20 = 优势 / 劣势；其余作者是「掷两次」，骰盘不提供。 */
    modifiers: 'damage' | 'd20' | null
    success: DiceSuccess | null
  }
  | { ok: false; reason: string }

export interface DiceChoice {
  option?: number
  prompts?: number[]
  level?: string | null
  mod?: 'shift' | 'ctrl' | null
  pb?: number
  spellLevel?: number
  classLevel?: number
}
export type DiceResolved =
  | { ok: true; formula: string; levelKey: string | null; success: DiceSuccess | null }
  | { ok: false; reason: string }

const promptOpts = (raw: string): DicePrompt => {
  const o: Record<string, string> = {}
  for (const part of raw.split(',')) {
    const [k, v] = part.split('=').map((x) => x.trim())
    if (k) o[k] = v
  }
  const num = (v: string | undefined): number | null => (v == null || v === '' || Number.isNaN(Number(v)) ? null : Number(v))
  return { min: num(o.min) ?? 0, max: num(o.max), default: num(o.default) ?? 0 }
}

const toRollOf = (entry: DiceEntry): string => (typeof entry.toRoll === 'string' ? entry.toRoll : A.Renderer.legacyDiceToString(entry.toRoll))

function needsOf(formula: string): DiceNeeds {
  const meta = A.Renderer.dice.lang.getTree3(formula)?.meta ?? {}
  return { pb: !!meta.hasPb, spellLevel: !!meta.hasSummonSpellLevel, classLevel: !!meta.hasSummonClassLevel }
}

const successOf = (entry: DiceEntry): DiceSuccess | null => (entry.successThresh == null ? null : {
  // 作者：结果 > (successMax || 100) − successThresh 算成功
  atLeast: (entry.successMax || 100) - entry.successThresh + 1,
  successText: entry.chanceSuccessText ? plain(A.Renderer.get().render(entry.chanceSuccessText)) : null,
  failureText: entry.chanceFailureText ? plain(A.Renderer.get().render(entry.chanceFailureText)) : null,
})

/** 这颗骰子要问用户什么（作者点骰时会问的那几样）。 */
export async function dicePlan(entry: DiceEntry): Promise<DicePlan> {
  await init()
  if (!entry || entry.toRoll == null) return { ok: false, reason: '这颗骰子没有骰式' }
  const formulas = toRollOf(entry).split(';').map((x) => x.trim()).filter(Boolean)
  const options = formulas.map((formula) => {
    const prompts = [...formula.matchAll(A.Renderer.dice.RE_PROMPT)].map((m) => promptOpts(m[1] ?? ''))
    let i = 0
    const filled = formula.replace(A.Renderer.dice.RE_PROMPT, () => String(prompts[i++]?.default ?? 0))
    return { formula, label: formula.replace(/#\$prompt_number[^$]*\$#/g, '(𝑛)'), prompts, needs: needsOf(filled) }
  })
  const p = entry.prompt
  const scaling = p?.options ? {
    title: p.entry ?? '',
    mode: (p.mode === 'psi' ? 'psi' : 'spell') as 'spell' | 'psi',
    levels: Object.keys(p.options).sort(A.SortUtil.ascSortLower).map((key) => ({ key, add: p.options?.[key] || null })),
  } : null
  const modifiers = entry.subType === 'damage' ? 'damage' : entry.subType === 'd20' ? 'd20' : null
  return { ok: true, name: entry.name ?? null, display: plain(A.Renderer.getEntryDiceDisplayText(entry)), options, scaling, modifiers, success: successOf(entry) }
}

/** 用户答完 → 作者同一套办法拼出最终骰式，再经作者词法 / 语法树规整成标准写法（× → *、千位逗号、大写 D 等）。 */
export async function diceResolve(entry: DiceEntry, choice: DiceChoice = {}): Promise<DiceResolved> {
  await init()
  const plan = await dicePlan(entry)
  if (!plan.ok) return plan
  const option = plan.options[choice.option ?? 0]
  if (!option) return { ok: false, reason: '没有这种骰式' }
  const answers = choice.prompts ?? []
  let i = 0
  let toRoll = option.formula.replace(A.Renderer.dice.RE_PROMPT, () => {
    const p = option.prompts[i]
    const v = answers[i++] ?? p?.default ?? 0
    return String(v)
  })
  let levelKey: string | null = null
  if (plan.scaling) {
    const lv = plan.scaling.levels.find((l) => l.key === choice.level) ?? plan.scaling.levels[0]
    levelKey = lv?.key ?? null
    if (lv?.add) toRoll += `+${lv.add}`
  }
  const copy: DiceEntry = { ...JSON.parse(JSON.stringify(entry)), toRoll }
  const mod = A.Renderer.dice.getEventModifiedRollMeta({ shiftKey: choice.mod === 'shift', ctrlKey: choice.mod === 'ctrl', metaKey: false }, copy)
  let finalRoll = String(mod.entry.toRoll)
  // 作者词法里的三个变量（_lex3 的 pb / summonspelllevel / summonclasslevel），作者是弹框问数再放进求值 meta；这里直接换成用户填的数
  const sub: Array<[RegExp, number | undefined, boolean]> = [
    [/\bpb\b/gi, choice.pb, option.needs.pb],
    [/summonspelllevel/gi, choice.spellLevel, option.needs.spellLevel],
    [/summonclasslevel/gi, choice.classLevel, option.needs.classLevel],
  ]
  for (const [re, v, need] of sub) {
    if (!need) continue
    if (v == null || !Number.isFinite(v)) return { ok: false, reason: '还有要填的数' }
    finalRoll = finalRoll.replace(re, `(${v})`)
  }
  const t = tree(finalRoll)
  if (!t) return { ok: false, reason: '作者骰子程序读不了这个骰式' }
  return { ok: true, formula: String(t.toString()).replace(/\s+/g, ' ').trim(), levelKey, success: plan.success }
}

// ── 给 AI 的本次骰出结果（P7-12 ④）：按记号里的作者骰子数据掷，和骰盘同一套（dicePlan / diceResolve / diceRoll）。
// 要用户自己答的（几种骰式以外的：填数、PB、召唤环阶 / 等级）不替用户编数 → 不掷（null）；几种骰式取作者列的第一种。
// 升环骰（{@scaledice} {@scaledamage}）作者显示的是「每升一环加几颗」，掷基础骰会写成「1d6（本次骰出 30）」误导 AI → 不掷。
export type AiDiceRoll = { total: number; outcome: string | null } | null

export async function aiDiceRoll(entry: DiceEntry): Promise<AiDiceRoll> {
  const plan = await dicePlan(entry)
  if (!plan.ok || plan.scaling) return null
  const o = plan.options[0]
  if (!o || o.prompts.length || o.needs.pb || o.needs.spellLevel || o.needs.classLevel) return null
  const r = await diceResolve(entry, { option: 0 })
  if (!r.ok) return null
  const rolled = await diceRoll(r.formula)
  if (rolled.status !== 'complete') return null
  const s = r.success
  const outcome = s ? (rolled.total >= s.atLeast ? s.successText ?? '成功' : s.failureText ?? '失败') : null
  return { total: rolled.total, outcome }
}
