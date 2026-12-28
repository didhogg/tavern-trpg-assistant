/* eslint-disable @typescript-eslint/no-explicit-any -- 界面组件的内部状态原样看 */
// 指令 §3 第 11 条：改过勾选或地图集再按导入一定重新问；只有「重试失败项」接着上次的选择。真的资料库页组件、真的 store；单测没有浏览器，只看组件自己的状态。
import { afterEach, describe, expect, it } from 'vitest'
import { getActivePinia } from 'pinia'
import { createRenderer, h, nextTick, ssrContextKey, type Component } from 'vue'
import { bench, type Shelf } from '../helpers/map-bench'
import ImportLibraryTab from '../../src/ui/map-next/ImportLibraryTab.vue'

type Row = Record<string, any>
const img = (id: string): Row => ({ type: 'image', imageType: 'map', id, title: `图${id}`, href: { type: 'internal', path: `adventure/X/${id}.webp` }, width: 800, height: 600 })
const shelf = (): Shelf => ({ 'cn-official|adventure|X': { head: { id: 'X', name: '小书', source: 'X', contents: [{ name: '第一章' }] }, data: [{ type: 'section', id: '000', name: '第一章', entries: [img('甲'), img('乙')] }] } })
const until = async (ok: () => boolean): Promise<void> => { for (let i = 0; i < 300 && !ok(); i++) await new Promise((r) => setTimeout(r, 10)); await nextTick(); expect(ok()).toBe(true) }

/** 组件照常装起来（setup、监视、装好以后的动作都跑），只是不画。 */
function mount(pinia: any): { state: Row; stop: () => void } {
  const node = (): Row => ({}), none = (): void => undefined
  const { createApp } = createRenderer<Row, Row>({ createElement: node, createText: node, createComment: node, insert: none, remove: none, setText: none, setElementText: none, patchProp: none, parentNode: () => null, nextSibling: () => null })
  let state!: Row
  const app = createApp({ ...(ImportLibraryTab as object), render(this: Row) { state = this.$.setupState; return h('i') } } as Component, { intent: { library: { picks: [{ set: 'cn-official', prop: 'adventure', corpus: 'X', corpusName: '小书', maps: ['甲', '乙'] }], atlasName: '小书', from: 'map' } } })
  app.provide(ssrContextKey, {}); app.use(pinia); app.mount({})
  return { state, stop: () => app.unmount() }
}
let stop: (() => void) | null = null
afterEach(() => { stop?.(); stop = null })

describe('资料库页：上次的选择只给「重试失败项」', () => {
  async function stand(): Promise<{ b: Awaited<ReturnType<typeof bench>>; state: Row }> {
    const b = await bench(shelf()), pinia = getActivePinia()
    await b.map.placeBook({ set: 'cn-official', prop: 'adventure', corpus: 'X', maps: [], whole: true }, { atlas: { name: '小书' }, parent: null })
    const mounted = mount(pinia); stop = mounted.stop
    const state = mounted.state
    await until(() => state.allRows.length === 2)
    await until(() => state.picked.size === 2)
    return { b, state }
  }
  const once = (b: Awaited<ReturnType<typeof bench>>, act: { before?: () => void; after?: (got: Row) => void }): void => {
    let first = true
    b.map.$onAction(({ name, after }) => { if (name !== 'placeBook' || !first) return; first = false; act.before?.(); if (act.after) after((got) => act.after!(got as Row)) })
  }
  it('整次失败后改了勾选再导入：重新问，什么都没覆盖', async () => {
    const { b, state } = await stand()
    await state.confirm()
    expect(state.asking).toBeTruthy()
    once(b, { before: () => { throw new Error('故意失败') } })
    state.answer('overwrite')
    await until(() => !!state.failure && state.phase === 'idle')
    const was = JSON.stringify(b.raw())
    state.toggle(state.allRows[1], false); await nextTick()
    await state.confirm()
    expect([!!state.asking, JSON.stringify(b.raw())]).toEqual([true, was])
  }, 30_000)
  it('部分失败后点重试：不再问', async () => {
    const { b, state } = await stand()
    await state.confirm()
    once(b, { after: (got) => { got.missing.push(got.landed[0]) } })
    state.answer('overwrite')
    await until(() => state.phase === 'done' && state.result.failed.length === 1)
    state.retryFailed()
    await until(() => state.phase !== 'placing')
    expect(state.asking).toBeNull()
  }, 30_000)
})
