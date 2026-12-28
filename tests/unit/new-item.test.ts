/* eslint-disable @typescript-eslint/no-explicit-any -- 界面组件的内部状态原样看 */
// 第 2 批第 5 步：自定义物品小窗新建数据（只填名字 / 猎弓 / 三次一长休戒指 / 毒药带种类 / 换大类不带旧设置）与防重复提交。
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { createRenderer, h, nextTick, ssrContextKey } from 'vue'
import NewItemPage, { buildNewItemData, newItemName } from '../../src/ui/person/table/NewItemPage.vue'
import { usePersonStore } from '../../src/stores/person'

type Row = Record<string, any>
const node = (): Row => ({}), none = (): void => undefined
const { createApp } = createRenderer<Row, Row>({ createElement: node, createText: node, createComment: node, insert: none, remove: none, setText: none, setElementText: none, patchProp: none, parentNode: () => null, nextSibling: () => null })
let stop: (() => void) | null = null
afterEach(() => { stop?.(); stop = null; vi.restoreAllMocks() })

const leaf = (path: string, kind: string, value: unknown, more: Record<string, unknown> = {}) => ({ path: `system.${path}`, label: path.split('.').pop(), hint: null, kind, value, onPage: true, ...more })
const RARITY = ['common', 'uncommon', 'rare', 'veryRare', 'legendary', 'artifact'].map((v) => ({ value: v, label: v }))
const treeFor = (kind: string) => ({
  tree: { path: 'system', label: null, hint: null, children: [
    ...(kind === 'container' ? [] : [leaf('type.value', 'select', kind === 'weapon' ? 'simpleM' : '', { choices: [{ value: 'simpleM', label: '简易近战' }, { value: 'martialR', label: '军用远程' }] })]),
    leaf('rarities', 'multi', [], { choices: RARITY }),
    leaf('properties', 'multi', [], { choices: [{ value: 'ammunition', label: '弹药' }] }),
  ] },
  effects: [], attribution: null, derived: null, modes: [],
})
const SHEET = {
  name: '测试人物', items: [],
  view: { parts: { inventory: { sections: [
    { label: '武器', groups: { type: 'weapon' } }, { label: '装备', groups: { type: 'equipment' } }, { label: '消耗品', groups: { type: 'consumable' } },
    { label: '工具', groups: { type: 'tool' } }, { label: '容器', groups: { type: 'container' } }, { label: '战利品', groups: { type: 'loot' } },
  ] } } },
}
async function settle(): Promise<void> { for (let i = 0; i < 5; i++) { await Promise.resolve(); await nextTick() } }

function mountNewItem(props: Record<string, unknown> = {}, draft = vi.fn(async (target: { type: string }) => treeFor(target.type))): { state: Row; person: ReturnType<typeof usePersonStore>; draft: typeof draft } {
  const pinia = createPinia(); setActivePinia(pinia)
  const person = usePersonStore()
  person.id = 'hero'
  person.sheet = structuredClone(SHEET) as never
  vi.spyOn(person, 'itemDraftFields').mockImplementation(draft as never)
  let state!: Row
  const app = createApp({ ...(NewItemPage as object), render(this: Row) { state = this.$.setupState; return h('i') } } as never, props)
  app.provide(ssrContextKey, {}); app.use(pinia); app.mount({})
  stop = () => app.unmount()
  return { state, person, draft: draft as typeof draft }
}

describe('自定义物品：新建数据', () => {
  it('只填名字：只有名字、类型、标记和数量；没填的不写', () => {
    const data = buildNewItemData({ name: '钥匙', kind: 'loot', kindLabel: '战利品', hasTypeField: true, subtype: '', subtypeLabel: '', quantity: 1, rarity: '', weight: '', price: '', description: '', extra: {} })
    expect(data).toEqual({ name: '钥匙', type: 'loot', flags: { 'tavern-trpg': { named: true } }, system: { quantity: 1 } })
    expect(newItemName({ name: '', kindLabel: '战利品', subtypeLabel: '' })).toBe('新战利品')
    expect(newItemName({ name: '   ', kindLabel: '消耗品', subtypeLabel: '毒药' })).toBe('新毒药')
  })

  it('猎弓：细分类军用远程、勾弹药、伤害和射程都带进 system；默认名字用细分类名', () => {
    const data = buildNewItemData({
      name: '  祖父的猎弓  ', kind: 'weapon', kindLabel: '武器', hasTypeField: true, subtype: 'martialR', subtypeLabel: '军用远程', quantity: 1, rarity: '', weight: '2', price: '50', description: '第一段\n换行\n\n第二段', 
      extra: { type: { baseItem: 'longbow' }, properties: ['ammunition'], damage: { base: { number: 1, denomination: 'd8', bonus: '' } }, ammunition: { type: 'arrow' }, range: { value: 150, long: 600, units: 'ft' } },
    })
    expect(data.name).toBe('祖父的猎弓')
    expect(data.flags).toEqual({ 'tavern-trpg': { named: true } })
    expect(data.system).toEqual({
      quantity: 1,
      type: { value: 'martialR', baseItem: 'longbow' },
      properties: ['ammunition'],
      damage: { base: { number: 1, denomination: 'd8', bonus: '' } },
      ammunition: { type: 'arrow' },
      range: { value: 150, long: 600, units: 'ft' },
      weight: { value: 2 }, price: { value: 50 },
      description: { value: '<p>第一段<br>换行</p><p>第二段</p>' },
    })
  })

  it('三次一长休的戒指：类型、最多次数、长休恢复都在；没填名字叫「新戒指」', () => {
    const data = buildNewItemData({
      name: '', kind: 'equipment', kindLabel: '装备', hasTypeField: true, subtype: 'ring', subtypeLabel: '戒指', quantity: 1, rarity: 'rare', weight: '', price: '', description: '',
      extra: { uses: { max: '3', recovery: [{ period: 'lr', type: 'recoverAll', formula: '' }] } },
    })
    expect(data.name).toBe('新戒指')
    expect(data.system).toEqual({ quantity: 1, type: { value: 'ring' }, rarities: ['rare'], uses: { max: '3', recovery: [{ period: 'lr', type: 'recoverAll', formula: '' }] } })
  })

  it('毒药带种类：消耗品细分类和种类都在同一个 type 里', () => {
    const data = buildNewItemData({
      name: '毒药瓶', kind: 'consumable', kindLabel: '消耗品', hasTypeField: true, subtype: 'poison', subtypeLabel: '毒药', quantity: 2, rarity: '', weight: '', price: '', description: '',
      extra: { type: { subtype: 'inhaled' }, properties: ['poison'] },
    })
    expect(data.system).toEqual({ quantity: 2, type: { value: 'poison', subtype: 'inhaled' }, properties: ['poison'] })
  })

  it('数量至少 1 整数、容器固定 1；负数重量 / 价格不写', () => {
    const data = buildNewItemData({ name: '袋', kind: 'container', kindLabel: '容器', hasTypeField: false, subtype: '', subtypeLabel: '', quantity: 9, rarity: '', weight: '-2', price: '-1', description: '', extra: {} })
    expect(data.system).toEqual({ quantity: 1 })
    const two = buildNewItemData({ name: '箭', kind: 'loot', kindLabel: '战利品', hasTypeField: true, subtype: '', subtypeLabel: '', quantity: '2.8' as never, rarity: '', weight: '0', price: '0.5', description: '', extra: {} })
    expect(two.system).toEqual({ quantity: 2, weight: { value: 0 }, price: { value: 0.5 } })
  })
})

describe('自定义物品：窗口状态与防重复', () => {
  it('打开调 itemDraftFields({ type }, {})，工具条默认战利品、细分类不选；武器默认第一个细分类', async () => {
    const loot = mountNewItem()
    await settle()
    expect(loot.draft).toHaveBeenCalledWith({ type: 'loot' }, {})
    expect(loot.state.kind).toBe('loot')
    expect(loot.state.subtype).toBe('')
    expect(loot.state.subtypeLabel).toBe('')
    expect(loot.state.subtypeOptions[0]).toEqual({ value: '', label: '不选' })
    stop?.(); stop = null
    const weapon = mountNewItem({ type: 'weapon' })
    await settle()
    expect(weapon.state.kind).toBe('weapon')
    expect(weapon.state.subtype).toBe('simpleM')
    expect(weapon.state.subtypeOptions.some((o: Row) => o.value === '')).toBe(false)
  })

  it('换大类：名称、数量、稀有度、重量、价格、说明保留；按类型的设置清掉（不回传旧值）；旧表不留在下面', async () => {
    const draft = vi.fn(async (target: { type: string }) => treeFor(target.type))
    const { state } = mountNewItem({ type: 'weapon' }, draft)
    await settle()
    state.name = '留着的名字'; state.qty = 3; state.rarity = 'rare'; state.weight = '2.5'; state.price = '10'; state.desc = '说明还在'
    state.editor = { patch: () => ({ properties: ['ammunition'], damage: { base: { number: 2 } } }) }
    const beforeCalls = draft.mock.calls.length
    await state.setKind('loot')
    await settle()
    expect(state.kind).toBe('loot')
    expect(state.name).toBe('留着的名字')
    expect(state.qty).toBe(3)
    expect(state.rarity).toBe('rare')
    expect(state.weight).toBe('2.5')
    expect(state.price).toBe('10')
    expect(state.desc).toBe('说明还在')
    expect(draft.mock.calls.length).toBe(beforeCalls + 1)
    expect(draft.mock.calls.at(-1)).toEqual([{ type: 'loot' }, {}])
    const data = state.buildItemData()
    expect(data.system.properties).toBeUndefined()
    expect(data.system.damage).toBeUndefined()
    expect(data.system).toEqual({ quantity: 3, rarities: ['rare'], weight: { value: 2.5 }, price: { value: 10 }, description: { value: '<p>说明还在</p>' } })
  })

  it('取字段表失败：still 能只填名字加入（显示原因可重试）', async () => {
    const draft = vi.fn(async () => { throw new Error('后端没开') })
    const { state, person } = mountNewItem({}, draft)
    await settle()
    expect(state.error).toBe('后端没开')
    expect(state.loading).toBe(false)
    state.name = '钥匙'
    vi.spyOn(person, 'create').mockResolvedValue(true)
    await state.add()
    expect(person.create).toHaveBeenCalledWith('新建了钥匙', [expect.objectContaining({ name: '钥匙', type: 'loot', system: { quantity: 1 } })], { quiet: true })
  })

  it('连按两次回车只加一件；输入法选字的回车不提交', async () => {
    const { state, person } = mountNewItem()
    await settle()
    let release!: (v: boolean) => void
    const create = vi.spyOn(person, 'create').mockImplementation(() => new Promise<boolean>((resolve) => { release = resolve }))
    state.name = '双按钥匙'
    const prevent = vi.fn()
    state.onNameKeydown({ key: 'Enter', isComposing: false, preventDefault: prevent })
    state.onNameKeydown({ key: 'Enter', isComposing: false, preventDefault: vi.fn() })
    expect(prevent).toHaveBeenCalled()
    expect(create).toHaveBeenCalledTimes(1)
    release(true)
    await settle()
    stop?.(); stop = null
    const input = mountNewItem()
    await settle()
    const create2 = vi.spyOn(input.person, 'create').mockResolvedValue(true)
    const prevent2 = vi.fn()
    input.state.onNameKeydown({ key: 'Enter', isComposing: true, preventDefault: prevent2 })
    await settle()
    expect(create2).not.toHaveBeenCalled()
    expect(prevent2).not.toHaveBeenCalled()
  })
})
