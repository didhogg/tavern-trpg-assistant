// 人物给 AI 的文字（P11-1 T2c，驾驶员 12-11 定）：用作者整机 GG Sheet Export（vendor/foundry/modules/gg-sheet-export，MIT）原样导出 Markdown。
// 这里只做三件事，不另写人物模板：
//   ① aiNames：交出物品名 / 状况名 / 效果名的来路（主线过唯一显示出口换成中文，和人物页同一套取名）；
//   ② aiSheet：拿中文名换到一份不存的临时副本上，交 gg 原装 extractActorData + actorToMarkdown；
//   ③ 按导出自己的「## 小标题」切块（小标题按 gg 语言键认，不认字），把它算了却没写出的几项（经验 / 生命骰 / 死亡豁免 / 激励）
//      和背景页其余几栏（外貌 / 个性 / 理想 / 羁绊 / 缺点）用 dnd5e 自己的语言键补上，当前状况（状况 / 效果 / 力竭）单独成块。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方全局对象没有类型声明。 */
import type { ActorGetter, Operate } from './commands-items'
import { itemText } from './sheet-texts'
import { activeEffects, effectName } from './shell-rows'

const g = globalThis as any
const GG = 'modules/gg-sheet-export/scripts/'

let gg: Promise<{ extractActorData: (a: any) => Promise<any>; actorToMarkdown: (d: any) => string }> | null = null
function ggModule() {
  gg ??= Promise.all([
    import(/* @vite-ignore */ new URL(`${GG}extract.mjs`, location.href).href),
    import(/* @vite-ignore */ new URL(`${GG}markdown.mjs`, location.href).href),
  ]).then(([e, m]) => ({ extractActorData: e.extractActorData, actorToMarkdown: m.actorToMarkdown }))
  return gg
}

export interface AiSheetSection { key: string; text: string }
export interface AiSheetOut { name: string; head: string; sections: AiSheetSection[]; unknown: string[] }

const t = (key: string): string => (g.game.i18n.has(key) ? g.game.i18n.localize(key) : '')
const line = (label: string, value: string | number): string => `- **${label}:** ${value}`

/** gg 算了、但 dnd5e 版 Markdown 没写出来的几项（数值照官方准备后的人物）。 */
function combatExtras(a: any, d: any): string[] {
  const out: string[] = []
  if (a.type === 'character') {
    const xp = a.system?.details?.xp
    if (xp && Number.isFinite(Number(xp.value))) out.push(line(t('DND5E.ExperiencePoints.Label'), xp.max ? `${xp.value}/${xp.max}` : xp.value))
    if (d.hitDice) out.push(line(t('DND5E.HitDice'), d.hitDice))
    out.push(line(t('DND5E.DeathSave'), `${t('DND5E.DeathSaveSuccesses')} ${d.deathSaves.success} · ${t('DND5E.DeathSaveFailures')} ${d.deathSaves.failure}`))
    out.push(line(t('DND5E.Inspiration'), d.inspiration ? '●' : '○'))
  }
  return out
}

/** 背景页其余几栏（gg 只导传记）。 */
const BIO_FIELDS: ReadonlyArray<[string, string]> = [['appearance', 'DND5E.Appearance'], ['trait', 'DND5E.PersonalityTraits'], ['ideal', 'DND5E.Ideals'], ['bond', 'DND5E.Bonds'], ['flaw', 'DND5E.Flaws']]
function bioExtras(a: any): string[] {
  const details = a.system?.details ?? {}
  return BIO_FIELDS.flatMap(([field, key]) => {
    const value = typeof details[field] === 'string' ? details[field].trim() : ''
    return value ? [`### ${t(key)}`, value, ''] : []
  })
}

/** 导出的 Markdown → 页头（# 名字 + > 一行）+ 各 ## 小节；去掉 gg 的署名尾巴。 */
export function splitSections(md: string, keys: readonly string[]): { head: string; sections: AiSheetSection[]; unknown: string[] } {
  const byHeading = new Map(keys.map((k) => [t(k), k] as const).filter(([label]) => label))
  const body = md.replace(/\n---\n\*[^\n]*\*\s*$/, '\n')
  const parts = body.split(/^## /m)
  const sections: AiSheetSection[] = []
  const unknown: string[] = []
  for (const part of parts.slice(1)) {
    const heading = part.slice(0, part.indexOf('\n') < 0 ? part.length : part.indexOf('\n')).trim()
    const key = byHeading.get(heading)
    const text = `## ${part}`.trim()
    const same = key ? sections.find((s) => s.key === key) : null
    if (same) same.text += `\n\n${text}`
    else if (key) sections.push({ key, text })
    else {
      // 不认识的小标题：并进上一块，不丢字（新版 gg 多了小节时在这里看到，再登记）
      unknown.push(heading)
      if (sections.length) sections[sections.length - 1].text += `\n\n${text}`
      else sections.push({ key: keys[0], text })
    }
  }
  return { head: parts[0].trim(), sections, unknown }
}

export function createAiCommands(operate: Operate, actor: ActorGetter) {
  return {
    /** ① 名字的来路：物品（同人物页 itemText）、生效中的状况 / 效果（同人物列表药丸）。 */
    aiNames: (actorId: string, entries: unknown[] = []) => operate([], async () => {
      const a = actor(actorId)
      const on = activeEffects([...a.allApplicableEffects()])
      return {
        items: [...a.items].map((i: any) => ({ id: i.id, name: itemText(i, entries).name })),
        conditions: on.filter(({ kind }) => kind !== 'effect').map(({ effect }) => effectName(effect)),
        effects: on.filter(({ kind }) => kind === 'effect').map(({ effect }) => effectName(effect)),
      }
    }),
    /**
     * ② ③ 导出。names = 物品编号 → 已过显示出口的名字；plan = 体系登记算出的分块（keys = gg 小标题的语言键，head = 页头和补的战斗几项并进的那块，
     * bio = 背景几栏并进的那块，status = 当前状况块的编号）；shown = 已过显示出口的状况 / 效果名。
     */
    aiSheet: (actorId: string, names: Record<string, string>, plan: { keys: string[]; head: string; bio: string; status: string }, shown: { conditions: string[]; effects: string[] }) => operate([], async (): Promise<AiSheetOut> => {
      const { keys, head: combatKey, bio: bioKey } = plan
      const status = shown
      const a = actor(actorId)
      const items = [...a.items].map((i: any) => ({ ...i.toObject(), name: names[i.id] ?? i.name }))
      const copy = a.clone({ items }, { keepId: true })
      const { extractActorData, actorToMarkdown } = await ggModule()
      const d = await extractActorData(copy)
      const { head, sections, unknown } = splitSections(actorToMarkdown(d), keys)
      const extras = combatExtras(copy, d)
      const combat = sections.find((s) => s.key === combatKey)
      if (combat && extras.length) combat.text += `\n${extras.join('\n')}`
      const bio = bioExtras(copy)
      if (bio.length) {
        const own = sections.find((s) => s.key === bioKey)
        if (own) own.text += `\n\n${bio.join('\n').trim()}`
        else sections.push({ key: bioKey, text: `## ${t(bioKey)}\n${bio.join('\n').trim()}` })
      }
      const statusLines = [
        ...(status.conditions.length ? [line(t('DND5E.Conditions'), status.conditions.join('、'))] : []),
        ...(status.effects.length ? [line(t('DOCUMENT.ActiveEffects'), status.effects.join('、'))] : []),
        ...(Number(copy.system?.attributes?.exhaustion) > 0 ? [line(t('DND5E.Exhaustion'), copy.system.attributes.exhaustion)] : []),
      ]
      if (statusLines.length) sections.push({ key: plan.status, text: statusLines.join('\n') })
      return { name: a.name, head, sections, unknown }
    }),
  }
}
