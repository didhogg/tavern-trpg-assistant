// 问答里的候选（起始装备「任选一件」、各种勾选 / 单选的选项，例如已学法术）：只留本战役看得见的（被屏蔽的书 / 包 / 条目里的不列）。
// 和建卡起始装备（starting-options.ts labelSections）同一条规则：起名出口取不到库里的名字 = 本战役看不见 = 去掉；
// 作者的加载器读的是装了的全部书，不认战役范围，所以问答这条路也要在交给界面前筛一遍（驾驶员 12-07：战役屏蔽了 2024 版，下拉里却混进英文名的 Handaxe、Javelin）。
// 只去掉候选，不改条目的位置：起始装备答案用「组.方案.条目.第几个」做键；勾选 / 单选答案用选项序号，所以选项不删，只标 hidden 让界面不列。
// 一组里的选项要是全被筛掉就原样留着（宁可显示英文名，也不让一道题没法答）。
import type { KernelRefFlags } from '../../core/saves/split'
import type { AskEquip, AskForm, AskOption, AskQuestion } from './author-ask-types'

type Visible = (ids: KernelRefFlags[]) => Promise<boolean>

async function scopeEntry(entry: AskEquip, visible: Visible): Promise<AskEquip> {
  if (!entry.candidates) return entry
  const keep = await Promise.all(entry.candidates.map((c) => (c.name.$t === 'name' ? visible(c.name.ids) : Promise.resolve(true))))
  return { ...entry, candidates: entry.candidates.filter((_, i) => keep[i]) }
}

/** 选项里名字取不到的标 hidden（已经选着的、作者不让选的不动）；全被筛掉就不动这一组。 */
async function scopeOptions(options: AskOption[], visible: Visible, keep: number | null = null): Promise<AskOption[]> {
  const seen = await Promise.all(options.map((o, i) => (o.label.$t === 'name' && i !== keep ? visible(o.label.ids) : Promise.resolve(true))))
  if (!seen.some(Boolean)) return options
  return options.map((o, i) => (seen[i] ? o : { ...o, hidden: true as const }))
}

async function scopeForm(form: AskForm, visible: Visible): Promise<AskForm> {
  if (form.type === 'enum') return { ...form, options: await scopeOptions(form.options, visible, form.selected) }
  if (form.type === 'choose') return { ...form, sets: await Promise.all(form.sets.map(async (set) => ({ ...set, groups: await Promise.all(set.groups.map(async (group) => ({ ...group, options: await scopeOptions(group.options, visible) }))) }))) }
  if (form.type === 'texts') return { ...form, groups: await Promise.all(form.groups.map(async (group) => ({ ...group, options: await scopeOptions(group.options, visible) }))) }
  if (form.type === 'equipment') {
    const groups = await Promise.all(form.groups.map(async (group) => ({ ...group, choices: await Promise.all(group.choices.map(async (choice) => ({ ...choice, entries: await Promise.all(choice.entries.map((entry) => scopeEntry(entry, visible))) }))) })))
    return { ...form, groups }
  }
  if (form.type === 'parts') return { ...form, parts: await Promise.all(form.parts.map(async (part) => ({ ...part, form: await scopeForm(part.form, visible) }))) }
  return form
}

export async function scopeAsk(question: AskQuestion, visible: Visible): Promise<AskQuestion> {
  return { ...question, form: await scopeForm(question.form, visible) }
}
