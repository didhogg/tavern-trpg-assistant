/* eslint-disable @typescript-eslint/no-explicit-any -- 测试里搭最小人物页状态 */
import { createPinia, setActivePinia } from 'pinia'
import { ref } from 'vue'
import { describe, expect, it } from 'vitest'
import GivePage, { useGiveRows } from '../../src/ui/person/GivePage.vue'
import { giveCounter, otherActors } from '../../src/ui/person/give-targets'
import { useItemMenu } from '../../src/ui/person/table/item-menu'
import { useCampaignStore } from '../../src/stores/campaign'
import { useModalStore } from '../../src/stores/modal'
import { usePersonStore } from '../../src/stores/person'

const actor = (id: string, name: string, category = 'party', trashed = false) => ({ id, name, category, img: null, adjustments: { category, ...(trashed ? { trashed: true } : {}) }, classes: [] })
const row = (extra: any = {}) => ({ id: 'i1', name: '治疗药水', type: 'consumable', item: { system: { container: null, quantity: 5, type: { value: 'potion' } } }, ctx: {}, ref: null, children: [], subtitle: '', labels: {}, ...extra })

function setup(actors: any[], readOnly = false) {
  setActivePinia(createPinia())
  const campaign = useCampaignStore(), person = usePersonStore()
  campaign.workspace = { data: { kernel: { actors } } } as any
  person.id = 'alice'; person.sheet = { name: '爱丽丝', items: [row().item], view: { base: { isNPC: false }, parts: {} }, system: { favorites: [] } } as any
  campaign.readOnly = readOnly
  return { campaign, person }
}

describe('交给…的入口与列表', () => {
  it('可交给的人：不含自己、不含回收站', () => {
    const list = [actor('alice', '爱丽丝'), actor('bob', '邦妮', 'npc'), actor('carl', '卡尔', 'enemy', true)]
    expect(otherActors(list, 'alice').map((a) => a.id)).toEqual(['bob'])
  })

  it('提示量词：药水写瓶，没登记的写个', () => {
    expect(giveCounter({ type: 'consumable', system: { type: { value: 'potion' } } })).toBe('瓶')
    expect(giveCounter({ type: 'weapon', system: { type: { value: 'martialM' } } })).toBe('个')
    expect(giveCounter({})).toBe('个')
  })

  it('行尾菜单：放在放到哪个容器…下面；法术没有；没别人或只读时禁用并写明原因；点了开 GivePage', () => {
    const { person } = setup([actor('alice', '爱丽丝'), actor('bob', '邦妮', 'npc')])
    const menu = useItemMenu(), modal = useModalStore()
    const keys = menu.entries(row()).map((e) => e.key)
    expect(keys.indexOf('give')).toBe(keys.indexOf('place') + 1)
    expect(menu.entries(row({ type: 'spell', item: { system: { level: 1 } } })).some((e) => e.key === 'give')).toBe(false)
    const give = menu.entries(row()).find((e) => e.key === 'give')!
    expect(give).toMatchObject({ label: '交给…', disabled: false })
    expect(menu.run(row(), 'give')).toBe(true)
    expect(modal.top?.component).toBe(GivePage)
    expect(modal.top?.props?.itemIds).toEqual(['i1'])
    // 没有别的人物
    void person
    const { campaign } = setup([actor('alice', '爱丽丝'), actor('carl', '卡尔', 'enemy', true)])
    void campaign
    const none = useItemMenu().entries(row()).find((e) => e.key === 'give')!
    expect(none).toMatchObject({ label: '交给…', disabled: true, reason: '战役里还没有别的人物' })
    // 只读禁用
    setup([actor('alice', '爱丽丝'), actor('bob', '邦妮', 'npc')], true)
    expect(useItemMenu().entries(row()).find((e) => e.key === 'give')?.disabled).toBe(true)
  })

  it('列表：三组、默认只展开队伍、搜索只留命中、收着也能看到组', () => {
    const actors = ref([actor('bob', '邦妮', 'party'), actor('tom', '天狗', 'party'), actor('npc1', '铁匠', 'npc'), actor('enemy1', '守卫', 'enemy')]) as any
    const { query, rows, members, folds } = useGiveRows(actors)
    expect(members('party').length).toBe(2)
    expect(rows.value.map((r) => [r.key, r.depth, r.open])).toEqual([
      ['party', 0, true], ['bob', 1, undefined], ['tom', 1, undefined], ['npc', 0, false], ['enemy', 0, false],
    ])
    folds.setOpen('npc', true)
    expect(rows.value.some((r) => r.key === 'npc1')).toBe(true)
    query.value = '天狗'
    expect(rows.value.filter((r) => r.depth === 1).map((r) => r.key)).toEqual(['tom'])
    expect(rows.value.some((r) => r.key === 'npc')).toBe(false)
    query.value = ''
    expect(rows.value.some((r) => r.key === 'npc1')).toBe(true)
  })
})
