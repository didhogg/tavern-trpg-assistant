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

// 勾选 / 单选的选项（例：魔契师「选择已学法术」里混进被屏蔽的 2024 版 Burning Hands）：不删，标 hidden；序号不动（答案按序号回写）。
const spell = (name: string, source: string) => ({ label: named(name, { propDroppable: 'spell', source, hash: `${name.toLowerCase()}_${source.toLowerCase()}` }, true) })
const choose = (options: ReturnType<typeof spell>[]): AskQuestion => ({ index: 2, kind: 'cantrip', title: null, note: null, skippable: true, form: { type: 'choose', set: 0, sets: [{ label: null, groups: [{ title: null, count: 2, options }] }] } })
describe('问答选项按战役范围标 hidden', () => {
  const options = [spell('Burning Hands', 'PHB'), spell('Burning Hands', 'XPHB'), spell('Command', 'PHB'), spell('Command', 'XPHB')]
  it('看不见的选项标 hidden，选项数量和顺序不变', async () => {
    const out = await scopeAsk(choose(options), visibleIn(['xphb']) as never)
    const opts = (out.form as Extract<typeof out.form, { type: 'choose' }>).sets[0].groups[0].options
    expect(opts.length).toBe(4)
    expect(opts.map((o) => !!o.hidden)).toEqual([false, true, false, true])
  })
  it('一组里全被筛掉就原样留着，不让题没法答', async () => {
    const only = [spell('Burning Hands', 'XPHB'), spell('Command', 'XPHB')]
    const out = await scopeAsk(choose(only), visibleIn(['xphb']) as never)
    expect((out.form as Extract<typeof out.form, { type: 'choose' }>).sets[0].groups[0].options.some((o) => o.hidden)).toBe(false)
  })
  it('什么都没屏蔽 = 原样不变；单选题已选中的那项不被藏', async () => {
    const q = choose(options)
    expect(await scopeAsk(q, visibleIn([]) as never)).toEqual(q)
    const e: AskQuestion = { index: 3, kind: 'enum', title: null, note: null, skippable: false, form: { type: 'enum', selected: 1, options } }
    const out = await scopeAsk(e, visibleIn(['xphb']) as never)
    expect((out.form as Extract<typeof out.form, { type: 'enum' }>).options.map((o) => !!o.hidden)).toEqual([false, false, false, true])
  })
})
