/* eslint-disable @typescript-eslint/no-explicit-any -- 界面组件的内部状态原样看 */
// 单元 3A §5.9 第七节 4：覆盖的计划没算完、或不能覆盖时，点不了确认。真的添加页组件、真的 store；单测没有浏览器，只看组件自己算出来的「能不能点」。
import { afterEach, describe, expect, it, vi } from 'vitest'
import { getActivePinia } from 'pinia'
import { createRenderer, h, nextTick, ssrContextKey, type Component } from 'vue'
import { bench } from '../helpers/map-bench'
import ImportFilesTab from '../../src/ui/map-next/ImportFilesTab.vue'

type Row = Record<string, any>
const hall = (x: number): Row => ({ _id: 'sceneHall0000001', name: '大厅', width: 1000, height: 1000, padding: 0, grid: { type: 1, size: 100 }, levels: [{ _id: 'a', name: '一层' }], walls: [{ _id: 'wallAAAAAAAAAAA1', c: [x, 0, 100, 0], levels: ['a'] }], lights: [], sounds: [], tiles: [], tokens: [], drawings: [], regions: [], notes: [] })
const json = (x: number): File => new File([JSON.stringify(hall(x))], 'hall.json', { type: 'application/json' })
const until = async (ok: () => boolean): Promise<void> => { for (let i = 0; i < 300 && !ok(); i++) await new Promise((r) => setTimeout(r, 10)); await nextTick(); expect(ok()).toBe(true) }

/** 组件照常装起来（setup、监视、装好以后的动作都跑），只是不画。 */
function mount(pinia: any, props: Row): { state: Row; stop: () => void } {
  const node = (): Row => ({}), none = (): void => undefined
  const { createApp } = createRenderer<Row, Row>({ createElement: node, createText: node, createComment: node, insert: none, remove: none, setText: none, setElementText: none, patchProp: none, parentNode: () => null, nextSibling: () => null })
  let state!: Row
  const app = createApp({ ...(ImportFilesTab as object), render(this: Row) { state = this.$.setupState; return h('i') } } as Component, props)
  app.provide(ssrContextKey, {}); app.use(pinia); app.mount({})
  return { state, stop: () => app.unmount() }
}
let stop: (() => void) | null = null
afterEach(() => { stop?.(); stop = null })

describe('添加页：覆盖要核对完才能确认', () => {
  it('算完前显示正在核对、选不了覆盖也点不了确认；算完能点；图又变了重新核对；不能覆盖时点不了', async () => {
    const b = await bench({}), pinia = getActivePinia()
    const a = (await b.map.analyzeBatch([{ path: 'hall.json', file: json(0) }] as never)).analysis!
    await b.map.placePlan(a, b.map.buildPlan(a, { mode: 'new', atlas: { name: '测' }, parent: null, name: '' } as never), { open: false })
    // 核对的结果先扣住不给
    const real = b.map.overwritePlans, held: Array<() => void> = []
    vi.spyOn(b.map, 'overwritePlans').mockImplementation(async (...x) => { const got = await real(...x); await new Promise<void>((r) => held.push(r)); return got })
    const { state, stop: off } = mount(pinia, { intent: { files: [json(5)] } }); stop = off
    await until(() => state.repeatRows.length === 1 && held.length > 0)
    const free = async (): Promise<void> => { await until(() => { for (const r of held.splice(0)) r(); return !state.repeatRows[0].checking }) }
    expect(state.repeatRows[0]).toMatchObject({ name: '大厅', action: 'skip', checking: true })
    state.onChoose(null, 'overwrite'); await nextTick()
    expect(state.repeatRows[0].action, '没核对完选不上覆盖').toBe('skip')
    await free()
    state.onChoose(null, 'overwrite'); await nextTick()
    expect([state.repeatRows[0].action, state.canConfirm]).toEqual(['overwrite', true])
    // 选好以后那张图又变了：重新核对，没算完点不了
    b.touch((m) => { m.scenes[0].walls.push({ _id: 'wallMINE00000001', c: [1, 1, 2, 2], levels: ['a'] }) }); await nextTick()
    expect([state.repeatRows[0].checking, state.canConfirm]).toEqual([true, false])
    await free()
    expect(state.canConfirm).toBe(true)
    // 变成不能覆盖的：点不了，写明原因
    b.touch((m) => { for (const s of m.sources) for (const u of s.uses) { delete u.origin; delete u.instance } }); await nextTick()
    await free()
    expect([state.repeatRows[0].blocked, state.canConfirm]).toEqual([expect.stringContaining('早先版本'), false])
    state.onChoose(null, 'skip'); await nextTick()
  }, 30_000)
})
