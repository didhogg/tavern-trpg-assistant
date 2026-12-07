import { describe, expect, it } from 'vitest'
import { scopeAsk } from '../../src/rules/kernel/ask-scope'
import { named } from '../../src/rules/kernel/shown'
import type { AskQuestion } from '../../src/rules/kernel/author-ask-types'

// 问答里的起始装备「任选一件」：候选只留本战役看得见的（被屏蔽的书里的不列）；条目序号不能错位。
const flag = (name: string, source: string) => ({ propDroppable: 'item', source, hash: `${name.toLowerCase()}_${source.toLowerCase()}` })
const cand = (name: string, source: string) => ({ uid: `${name}|${source}`, name: named(name, flag(name, source)) })
const category = (candidates: ReturnType<typeof cand>[]) => ({ kind: 'category' as const, quantity: 1, candidates })
const visibleIn = (hidden: string[]) => async (ids: Array<{ source?: string }>) => ids.every((id) => !hidden.includes(String(id.source).toLowerCase()))

const equipment = (entries: ReturnType<typeof category>[]): AskQuestion => ({ index: 0, kind: 'equipment', title: null, note: null, skippable: true, form: { type: 'equipment', gold: null, groups: [{ choices: [{ entries: [{ kind: 'item', quantity: 1, name: named('Dagger', flag('Dagger', 'PHB')) }, ...entries] }] }] } })

describe('问答起始装备按战役范围筛候选', () => {
  const candidates = [cand('Handaxe', 'PHB'), cand('Handaxe', 'XPHB'), cand('Javelin', 'PHB'), cand('Javelin', 'XPHB')]
  it('被屏蔽的书里的候选去掉，看得见的留着，顺序不变', async () => {
    const out = await scopeAsk(equipment([category(candidates)]), visibleIn(['xphb']) as never)
    const form = out.form as Extract<typeof out.form, { type: 'equipment' }>
    expect(form.groups[0].choices[0].entries[1].candidates?.map((c) => c.uid)).toEqual(['Handaxe|PHB', 'Javelin|PHB'])
  })
  it('条目位置不变（答案的键是「组.方案.条目.第几个」），固定给的物品原样留着', async () => {
    const out = await scopeAsk(equipment([category(candidates), category([cand('Mace', 'XPHB')])]), visibleIn(['xphb']) as never)
    const form = out.form as Extract<typeof out.form, { type: 'equipment' }>
    const entries = form.groups[0].choices[0].entries
    expect(entries.map((e) => e.kind)).toEqual(['item', 'category', 'category'])
    expect(entries[2].candidates).toEqual([])
  })
  it('什么都没屏蔽 = 原样不变', async () => {
    const q = equipment([category(candidates)])
    expect(await scopeAsk(q, visibleIn([]) as never)).toEqual(q)
  })
  it('组合题里的起始装备也筛；别的题原样不动', async () => {
    const part = { kind: 'equipment', title: null, note: null, skippable: true, form: equipment([category(candidates)]).form }
    const q: AskQuestion = { index: 1, kind: 'parts', title: null, note: null, skippable: true, form: { type: 'parts', parts: [part, { kind: 'x', title: null, note: null, skippable: true, form: { type: 'bool' } as never }] } }
    const out = await scopeAsk(q, visibleIn(['xphb']) as never)
    const parts = (out.form as Extract<typeof out.form, { type: 'parts' }>).parts
    expect((parts[0].form as Extract<typeof part.form, { type: 'equipment' }>).groups[0].choices[0].entries[1].candidates?.length).toBe(2)
    expect(parts[1].form).toEqual({ type: 'bool' })
  })
})
