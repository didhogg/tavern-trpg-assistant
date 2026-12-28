/* eslint-disable @typescript-eslint/no-explicit-any -- 界面组件的内部状态原样看 */
// 第 2 批第 3 步：FieldEditor 真挂载（真 setup、真监视、真 onMounted）：换细分类保留已填/清失效选项/隐藏不进 patch、连变只认最后一次、草稿刷新不清空。
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { createRenderer, h, nextTick, ssrContextKey } from 'vue'
import FieldEditor from '../../src/ui/person/FieldEditor.vue'
import { usePersonStore } from '../../src/stores/person'

type Row = Record<string, any>
const node = (): Row => ({}), none = (): void => undefined
const { createApp } = createRenderer<Row, Row>({ createElement: node, createText: node, createComment: node, insert: none, remove: none, setText: none, setElementText: none, patchProp: none, parentNode: () => null, nextSibling: () => null })

const leaf = (path: string, kind: string, value: unknown, more: Record<string, unknown> = {}) => ({ path: `system.${path}`, label: path, hint: null, kind, value, ...more })
const info = (children: Row[]) => ({ tree: { path: 'system', label: null, hint: null, children: [...children, { path: 'system.locked', label: 'locked', hint: null, kind: 'text', value: 'x' }] }, effects: [], attribution: null, derived: null, modes: [] })

function baseInfo(): Row {
  return info([
    leaf('type.value', 'select', 'poison', { choices: [{ value: 'poison', label: '毒药' }, { value: 'potion', label: '药水' }], onPage: true }),
    leaf('type.subtype', 'select', 'inhaled', { choices: [{ value: 'inhaled', label: '吸入' }, { value: 'contact', label: '接触' }], onPage: true }),
    leaf('properties', 'multi', ['heavy'], { choices: [{ value: 'ammunition', label: '弹药' }, { value: 'heavy', label: '重型' }, { value: 'light', label: '轻型' }], onPage: true }),
    leaf('damage.base.number', 'number', 1, { onPage: true }),
    leaf('hidden.path', 'text', 'old', { onPage: false }),
    leaf('type.fake', 'select', '', { choices: [], onPage: true }),
  ])
}
const freshInfo = (extra: string): Row => info([
  leaf('type.value', 'select', 'potion', { choices: [{ value: 'potion', label: '药水' }, { value: 'poison', label: '毒药' }], onPage: true }),
  leaf('type.subtype', 'select', 'inhaled', { choices: [{ value: 'contact', label: '接触' }], onPage: true }),
  leaf('properties', 'multi', ['heavy'], { choices: [{ value: 'heavy', label: '重型' }], onPage: true }),
  leaf('damage.base.number', 'number', 1, { onPage: true }),
  leaf('damage.base.denomination', 'text', extra, { onPage: true }),
  leaf('hidden.path', 'text', 'old', { onPage: false }),
])

const SECTIONS = [
  { title: '基本', paths: ['type.value', 'type.subtype', 'properties'], quick: ['type.subtype', 'properties'] },
  { title: '伤害', paths: ['damage.base.number', 'damage.base.denomination', 'hidden.path', 'type.fake'] },
]

let active: { stop: () => void } | null = null
const stopActive = (): void => { if (active) active.stop(); active = null }
afterEach(stopActive)

async function settle(): Promise<void> { for (let i = 0; i < 4; i++) { await Promise.resolve(); await nextTick() } }

function mountEditor(props: Record<string, unknown>, initial: Row, fields = vi.fn(async () => initial)): { state: Row; person: ReturnType<typeof usePersonStore>; fields: ReturnType<typeof vi.fn> } {
  const pinia = createPinia(); setActivePinia(pinia)
  const person = usePersonStore()
  vi.spyOn(person, 'fields').mockImplementation(fields as never)
  let state!: Row
  const app = createApp({ ...(FieldEditor as object), render(this: Row) { state = this.$.setupState; return h('i') } } as never, props)
  app.provide(ssrContextKey, {}); app.use(pinia); app.mount({})
  active = { stop: () => app.unmount() }
  return { state, person, fields: fields as ReturnType<typeof vi.fn> }
}

describe('FieldEditor 结构变化与 patch', () => {
  it('换细分类：已填的保留、失效选项清空、多选去掉新选项里没有的；藏起来的不计数也不进 patch', async () => {
    const calls: Row[] = []
    const restructure = vi.fn(async (system: Row) => { calls.push(system); return freshInfo('d8') })
    const { state } = mountEditor({ target: { itemId: 'item1', path: 'system' }, title: '物品', sections: SECTIONS, structural: ['type.value', 'properties', 'damage.base.custom.enabled', 'damage.versatile.custom.enabled'], restructure }, baseInfo())
    await settle()
    expect(state.draft['system.type.subtype']).toBe('inhaled')
    state.draft['system.damage.base.number'] = 2
    state.draft['system.hidden.path'] = 'hidden-change'
    await nextTick()
    expect(state.pending).toBe(1) // 只算数字；藏起来的那一格不算、失效下拉也不改
    state.draft['system.properties'] = ['heavy', 'ammunition']
    state.draft['system.type.value'] = 'potion'
    await settle()
    expect(restructure).toHaveBeenCalledOnce()
    expect(calls[0]).toEqual({ type: { value: 'potion' }, properties: ['heavy', 'ammunition'], damage: { base: { number: 2 } } })
    // 已填的保留
    expect(state.draft['system.damage.base.number']).toBe(2)
    // 失效选项清空；多选去掉新选项里没有的
    expect(state.draft['system.type.subtype']).toBe('')
    expect(state.draft['system.properties']).toEqual(['heavy'])
    // 新出现的字段按表里的值放进来，不计改动
    expect(state.draft['system.damage.base.denomination']).toBe('d8')
    const patch = state.patch()
    expect(patch).toEqual({ 'type.value': 'potion', 'type.subtype': '', 'damage.base.number': 2 })
    expect(patch).not.toHaveProperty('hidden.path')
    expect(patch).not.toHaveProperty('properties')
    expect(patch).not.toHaveProperty('damage.base.denomination')
    expect(state.pending).toBe(3)
  }, 30_000)

  it('连着变两次只认最后一次的结果，等待时旧字段还在', async () => {
    const resolvers: Array<(v: Row) => void> = []
    const restructure = vi.fn((_system: Row) => new Promise<Row>((resolve) => { resolvers.push(resolve) }))
    const { state } = mountEditor({ target: { itemId: 'item1', path: 'system' }, title: '物品', sections: SECTIONS, structural: ['type.value'], restructure }, baseInfo())
    await settle()
    state.draft['system.type.value'] = 'first'
    await nextTick()
    state.draft['system.type.value'] = 'second'
    await nextTick()
    expect(restructure).toHaveBeenCalledTimes(2)
    expect(restructure.mock.calls[1]![0]).toEqual({ 'type': { value: 'second' } })
    expect(state.kinds.has('system.damage.base.denomination')).toBe(false)
    expect(state.kinds.has('system.damage.base.number')).toBe(true)
    resolvers[0]!(freshInfo('first'))
    await settle()
    expect(state.kinds.has('system.damage.base.denomination')).toBe(false)
    resolvers[1]!(freshInfo('second'))
    await settle()
    expect(state.kinds.has('system.damage.base.denomination')).toBe(true)
    expect(state.draft['system.damage.base.denomination']).toBe('second')
  }, 30_000)

  it('草稿打开（没有真实物品，含新动作草稿）人物刷新时不重读，填了一半的表单不丢', async () => {
    for (const target of [{ path: 'system', draftInfo: baseInfo() }, { itemId: 'item1', path: 'system.activities.a1', draftInfo: baseInfo() }]) {
      active?.stop()
      const { state, person, fields } = mountEditor({ target, title: '草稿', sections: SECTIONS }, baseInfo())
      await settle()
      expect(fields).toHaveBeenCalledTimes(1)
      const key = target.path === 'system' ? 'system.damage.base.number' : 'system.damage.base.number'
      state.draft[key] = 5
      await nextTick()
      person.sheet = { name: '刷新后', items: [], view: { parts: {} } } as never
      await settle()
      expect(fields).toHaveBeenCalledTimes(1)
      expect(state.draft[key]).toBe(5)
    }
  }, 30_000)

  it('真实物品的人物刷新照旧重读', async () => {
    const { state, person, fields } = mountEditor({ target: { itemId: 'item1', path: 'system' }, title: '物品', sections: SECTIONS }, baseInfo())
    await settle()
    expect(fields).toHaveBeenCalledTimes(1)
    state.draft['system.damage.base.number'] = 5
    await nextTick()
    person.sheet = { name: '刷新后', items: [], view: { parts: {} } } as never
    await settle()
    expect(fields).toHaveBeenCalledTimes(2)
  }, 30_000)
})

describe('FieldEditor 同调 / 魔法加值要靠魔法（needs）', () => {
  const magicInfo = (): Row => info([
    leaf('type.value', 'select', 'ring', { choices: [{ value: 'ring', label: '戒指' }], onPage: true }),
    leaf('properties', 'multi', [], { choices: [{ value: 'mgc', label: '魔法' }, { value: 'foc', label: '法器' }], onPage: true }),
    leaf('attunement', 'select', '', { choices: [{ value: '', label: '无需同调' }, { value: 'required', label: '需同调' }], onPage: true }),
    leaf('magicalBonus', 'formula', '', { onPage: true }),
    leaf('armor.magicalBonus', 'formula', '', { onPage: true }),
  ])
  const SECTIONS_NEEDS = [{ title: '魔法、同调与次数', paths: ['properties', 'attunement', 'magicalBonus', 'armor.magicalBonus'], quick: ['properties', 'attunement', 'magicalBonus', 'armor.magicalBonus'], needs: { attunement: 'mgc', magicalBonus: 'mgc', 'armor.magicalBonus': 'mgc' } }]
  const mountMagic = () => mountEditor({ target: { itemId: 'item1', path: 'system' }, title: '物品', sections: SECTIONS_NEEDS, structural: ['type.value', 'properties'], restructure: vi.fn(async () => magicInfo()) }, magicInfo())

  it('选需同调自动勾上魔法；填魔法加值也是；取消魔法后不清值，出现提示', async () => {
    const a = mountMagic(); await settle()
    expect(a.state.draft['system.properties']).toEqual([])
    a.state.draft['system.attunement'] = 'required'
    await settle()
    expect(a.state.draft['system.properties']).toContain('mgc')
    expect(a.state.needIssues['system.attunement']).toBeUndefined()
    a.state.draft['system.properties'] = []
    await settle()
    expect(a.state.draft['system.attunement']).toBe('required')
    expect(a.state.needIssues['system.attunement']).toBe('没勾「魔法」，这一项不起作用')
    stopActive()

    const b = mountMagic(); await settle()
    b.state.draft['system.magicalBonus'] = '2'
    await settle()
    expect(b.state.draft['system.properties']).toContain('mgc')
    b.state.draft['system.properties'] = []
    await settle()
    expect(b.state.draft['system.magicalBonus']).toBe('2')
    expect(b.state.needIssues['system.magicalBonus']).toBe('没勾「魔法」，这一项不起作用')
    stopActive()

    const c = mountMagic(); await settle()
    c.state.draft['system.armor.magicalBonus'] = '1'
    await settle()
    expect(c.state.draft['system.properties']).toContain('mgc')
    expect(c.state.needIssues['system.armor.magicalBonus']).toBeUndefined()
  }, 30_000)
})
