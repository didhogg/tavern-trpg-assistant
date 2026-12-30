/* eslint-disable @typescript-eslint/no-explicit-any -- 测试里搭最小人物页状态 */
import { createPinia, setActivePinia } from 'pinia'
import { describe, expect, it } from 'vitest'
import { useItemMenu } from '../../../src/ui/person/table/item-menu'
import { useCampaignStore } from '../../../src/stores/campaign'
import { usePersonStore } from '../../../src/stores/person'

const row = (ctx: any = {}, system: any = { level: 1 }, type = 'spell') => ({
  id: 'sp1', name: '火球术', type, item: { system: { linkedActivity: system.linkedActivity, level: system.level, quantity: 1 } },
  ctx, ref: { set: 'cn', prop: 'spell', hash: 'fireball' }, children: [], subtitle: '', labels: {},
})
const setup = (readOnly = false) => {
  setActivePinia(createPinia())
  const campaign = useCampaignStore(), person = usePersonStore()
  campaign.workspace = { data: { kernel: { actors: [{ id: 'alice', name: '爱丽丝', adjustments: {} }] } } } as any
  person.id = 'alice'
  person.sheet = { name: '爱丽丝', items: [row().item], off: [], view: { base: { isNPC: false }, parts: {} }, system: { favorites: [] } } as any
  campaign.readOnly = readOnly
  return { person }
}

describe('第 2 批法术页 ⋯ 菜单：职业学来的写取下', () => {
  it('learned 的菜单最后一项是“取下”，不标红；自己加的仍是“删除”红字；物品附带没有这一项', () => {
    setup()
    const learned = useItemMenu().entries(row({ learned: true }))
    expect(learned.at(-1)).toMatchObject({ key: 'learnedOff', label: '取下' })
    expect(learned.at(-1)?.danger).not.toBe(true)
    const own = useItemMenu().entries(row({}))
    expect(own.at(-1)).toMatchObject({ key: 'remove', label: '删除', danger: true })
    const linked = useItemMenu().entries(row({ learned: false }, { level: 1, linkedActivity: { id: 'a' } }))
    expect(linked.some((e) => e.key === 'remove' || e.key === 'learnedOff')).toBe(false)
  })
  it('只读时禁用；行动页同一份菜单也跟着变', () => {
    setup(true)
    expect(useItemMenu().entries(row({ learned: true })).at(-1)).toMatchObject({ key: 'learnedOff', label: '取下', disabled: true })
    setup()
    expect(useItemMenu().entries(row({ learned: true }), { tab: 'action' }).at(-1)).toMatchObject({ key: 'learnedOff', label: '取下' })
  })
})
