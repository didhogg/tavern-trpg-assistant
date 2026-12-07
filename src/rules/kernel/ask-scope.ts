// 问答里的起始装备「任选一件」：候选只留本战役看得见的物品（被屏蔽的书 / 包 / 条目里的不列）。
// 和建卡起始装备（starting-options.ts labelSections）同一条规则：起名出口取不到库里的名字 = 本战役看不见 = 去掉；
// 作者的加载器读的是装了的全部书，不认战役范围，所以问答这条路也要在交给界面前筛一遍（驾驶员 12-07：战役屏蔽了 2024 版，下拉里却混进英文名的 Handaxe、Javelin）。
// 只去掉候选，不改条目的位置：答案里用「组.方案.条目.第几个」做键，条目序号不能错位。
import type { KernelRefFlags } from '../../core/saves/split'
import type { AskEquip, AskForm, AskQuestion } from './author-ask-types'

type Visible = (ids: KernelRefFlags[]) => Promise<boolean>

async function scopeEntry(entry: AskEquip, visible: Visible): Promise<AskEquip> {
  if (!entry.candidates) return entry
  const keep = await Promise.all(entry.candidates.map((c) => (c.name.$t === 'name' ? visible(c.name.ids) : Promise.resolve(true))))
  return { ...entry, candidates: entry.candidates.filter((_, i) => keep[i]) }
}

async function scopeForm(form: AskForm, visible: Visible): Promise<AskForm> {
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
