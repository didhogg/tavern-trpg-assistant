/* eslint-disable @typescript-eslint/no-explicit-any -- 界面组件内部状态原样看 */
// 第 2 批第 4 步：物品卡详情接上 structural / restructure —— 改细分类只读重取字段表，不写存档。
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { createRenderer, h, ssrContextKey } from 'vue'
import ItemCard from '../../src/ui/person/ItemCard.vue'
import { usePersonStore } from '../../src/stores/person'

type Row = Record<string, any>
const node = (): Row => ({}), none = (): void => undefined
const { createApp } = createRenderer<Row, Row>({ createElement: node, createText: node, createComment: node, insert: none, remove: none, setText: none, setElementText: none, patchProp: none, parentNode: () => null, nextSibling: () => null })
let stop: (() => void) | null = null
afterEach(() => { stop?.(); stop = null; vi.restoreAllMocks() })

describe('物品卡详情重取字段表', () => {
  it('改类型调 person.itemDraftFields({ itemId }, system)，不调 person.edit', async () => {
    const pinia = createPinia(); setActivePinia(pinia)
    const person = usePersonStore()
    person.id = 'hero'
    person.sheet = { name: '艾琳', items: [{ id: 'item1', name: '赌具', type: 'tool', system: { quantity: 1, weight: { value: 0 }, price: { value: 0 }, uses: {}, type: { value: 'game' } } }], view: { base: { itemContext: {} }, parts: {} } } as never
    const draft = vi.spyOn(person, 'itemDraftFields').mockResolvedValue({ tree: { path: 'system', label: null, hint: null, children: [] }, effects: [], attribution: null, derived: null, modes: [] } as never)
    const edit = vi.spyOn(person, 'edit').mockResolvedValue(true)
    let state!: Row
    const app = createApp({ ...(ItemCard as object), render(this: Row) { state = this.$.setupState; return h('i') } } as never, { itemId: 'item1', startTab: 'detail' })
    app.provide(ssrContextKey, {}); app.use(pinia); app.mount({})
    stop = () => app.unmount()
    expect(state.sections.map((s: Row) => s.title)).toEqual(['工具', '魔法、同调与次数', '高级（内部编号，一般不用改）'])
    await state.restructure({ type: { value: 'artisan' }, properties: ['heavy'] })
    expect(draft).toHaveBeenCalledWith({ itemId: 'item1' }, { type: { value: 'artisan' }, properties: ['heavy'] })
    expect(edit).not.toHaveBeenCalled()
  })
})
