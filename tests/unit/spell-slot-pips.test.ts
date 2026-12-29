/* eslint-disable @typescript-eslint/no-explicit-any -- 自建挂载看组件 setup 状态与写入 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { createRenderer, h, ssrContextKey } from 'vue'
import SpellSlotPips from '../../src/ui/person/SpellSlotPips.vue'
import PoolPips from '../../src/ui/person/PoolPips.vue'
import { usePersonStore } from '../../src/stores/person'

type Row = Record<string, any>
const node = (): Row => ({}), none = (): void => undefined
const { createApp } = createRenderer<Row, Row>({ createElement: node, createText: node, createComment: node, insert: none, remove: none, setText: none, setElementText: none, patchProp: none, parentNode: () => null, nextSibling: () => null })
const stops: Array<() => void> = []
afterEach(() => { while (stops.length) stops.pop()!(); vi.restoreAllMocks() })

function mount(component: any, props: Record<string, unknown>) {
  const pinia = createPinia(); setActivePinia(pinia)
  let state!: Row
  const app = createApp({ ...(component as object), render(this: Row) { state = this.$.setupState; return h('i') } } as never, props)
  app.provide(ssrContextKey, {}); app.use(pinia); app.mount({})
  stops.push(() => app.unmount())
  return { state, pinia }
}

describe('SpellSlotPips 原来的行为没变（走 PoolPips）', () => {
  it('点数、提示句、名称、写入照旧（点第 n 颗 = 剩 n，最后一颗亮 = n − 1）', async () => {
    const { state } = mount(SpellSlotPips, { pool: { key: 'spell1', label: '1 环', level: 1, pact: false, max: 4, value: 2 } })
    const person = usePersonStore()
    const edit = vi.spyOn(person, 'edit').mockResolvedValue(true)
    expect(state.name).toBe('1 环')
    expect(state.setSlot).toBeTypeOf('function')
    // 模板里传给 PoolPips 的提示 / 点法由 PoolPips 自己的测覆盖；这里验写入标签和路径照旧
    await state.setSlot(3)
    expect(edit).toHaveBeenLastCalledWith('1 环法术位剩 3', [{ kind: 'set', path: 'system.spells.spell1.value', value: 3 }])
    await state.setSlot(1)
    expect(edit).toHaveBeenLastCalledWith('1 环法术位剩 1', [{ kind: 'set', path: 'system.spells.spell1.value', value: 1 }])
  })
  it('契约魔法名称照旧', () => {
    const { state } = mount(SpellSlotPips, { pool: { key: 'pact', label: '契约魔法', level: 3, pact: true, max: 2, value: 1 } })
    expect(state.name).toBe('契约魔法 · 3 环')
  })
})

describe('PoolPips：通用圆点', () => {
  it('法术位提示一句不改：临时法术位 / 可用 / 已用 · 点后剩 n', () => {
    const { state } = mount(PoolPips, { value: 2, max: 4, name: '1 环', limit: 10, hintMode: 'slot' })
    expect(state.count).toBe(4)
    expect(state.summary).toBe('1 环：剩 2 / 4')
    expect(state.hint(3)).toBe('1 环：剩 2 / 4 · 已用 · 点后剩 3')
    expect(state.hint(2)).toBe('1 环：剩 2 / 4 · 可用 · 点后剩 1')
    expect(state.hint(9)).toBe('1 环：剩 2 / 4 · 临时法术位 · 点后剩 9')
  })
  it('次数提示只写数字：火焰法杖：剩 3 / 10 · 点后剩 2；点第 n 颗 = n，最后一颗亮 = n − 1', () => {
    const sent: number[] = []
    const { state } = mount(PoolPips, { value: 3, max: 10, name: '火焰法杖', limit: 10, onSet: (v: number) => sent.push(v) })
    expect(state.hint(5)).toBe('火焰法杖：剩 3 / 10 · 点后剩 5')
    expect(state.hint(3)).toBe('火焰法杖：剩 3 / 10 · 点后剩 2')
    state.pick(5); expect(sent.at(-1)).toBe(5)
    state.pick(3); expect(sent.at(-1)).toBe(2)
    expect(state.count).toBe(10)
  })
  it('超过上限不画点，数字框能改；读只读不改', () => {
    const sent: number[] = []
    const { state } = mount(PoolPips, { value: 5, max: 20, name: '大池', limit: 10, onSet: (v: number) => sent.push(v) })
    state.inputSet(7); expect(sent.at(-1)).toBe(7)
    const ro = mount(PoolPips, { value: 5, max: 20, name: '大池', limit: 10, readonly: true, onSet: (v: number) => sent.push(v) })
    ro.state.inputSet(8); expect(sent.at(-1)).toBe(7)
  })
})
