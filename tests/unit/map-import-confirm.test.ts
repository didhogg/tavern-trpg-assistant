/* eslint-disable @typescript-eslint/no-explicit-any -- 界面组件的内部状态原样看 */
// 单元 3A §5.9 第七节 4：覆盖的计划没算完、或不能覆盖时，点不了确认。真的添加页组件、真的 store；单测没有浏览器，只看组件自己算出来的「能不能点」。
import { afterEach, describe, expect, it, vi } from 'vitest'
import { getActivePinia } from 'pinia'
import { createRenderer, h, nextTick, ssrContextKey, type Component } from 'vue'
import { bench } from '../helpers/map-bench'
import ImportFilesTab from '../../src/ui/map-next/ImportFilesTab.vue'

type Row = Record<string, any>
const hall = (x: number): Row => ({ _id: 'sceneHall0000001', name: '大厅', width: 1000, height: 1000, padding: 0, grid: { type: 1, size: 100 }, levels: [{ _id: 'a', name: '一层' }], walls: [{ _id: 'wallAAAAAAAAAAA1', c: [x, 0, 100, 0], levels: ['a'] }], lights: [], sounds: [], tiles: [], tokens: [], drawings: [], regions: [], notes: [] })
const json = (x: number, name = 'hall.json'): File => new File([JSON.stringify(hall(x))], name, { type: 'application/json' })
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
  /** 战役里已有大厅；核对的真实结果先扣在 held 里，放行才给。 */
  async function stand(files: File[]): Promise<{ b: Awaited<ReturnType<typeof bench>>; state: Row; held: Array<() => void>; free: () => Promise<void>; fail: { on: boolean } }> {
    const b = await bench({}), pinia = getActivePinia()
    const a = (await b.map.analyzeBatch([{ path: 'hall.json', file: json(0) }] as never)).analysis!
    await b.map.placePlan(a, b.map.buildPlan(a, { mode: 'new', atlas: { name: '测' }, parent: null, name: '' } as never), { open: false })
    const real = b.map.vttBatch, held: Array<() => void> = [], fail = { on: false }
    vi.spyOn(b.map, 'vttBatch').mockImplementation(async (...x) => { const got = await real(...x); await new Promise<void>((r) => held.push(r)); if (fail.on) throw new Error('原件读到一半断了'); return got })
    const { state, stop: off } = mount(pinia, { intent: { files } }); stop = off
    await until(() => state.repeatRows.length === files.length && held.length > 0)
    return { b, state, held, fail, free: async () => { await until(() => { for (const r of held.splice(0)) r(); return !state.repeatRows[0].checking }) } }
  }
  const pin = (m: Row): void => { m.scenes[0].notes = [{ _id: 'pinAAAAAAAAAAAA1', x: 1, y: 1, text: '钉', levels: ['a'] }] }
  it('算完前选不了覆盖也点不了确认；算完能点；图又变了重新核对；不能覆盖时点不了', async () => {
    const { b, state, free } = await stand([json(5)])
    expect(state.repeatRows[0]).toMatchObject({ name: '大厅', action: 'skip', checking: true })
    state.onChoose(null, 'overwrite'); await nextTick()
    expect(state.repeatRows[0].action, '没核对完选不上覆盖').toBe('skip')
    await free()
    state.onChoose(null, 'overwrite'); await nextTick()
    expect([state.repeatRows[0].action, state.canConfirm], '改了选择要重算').toEqual(['overwrite', false])
    await free(); expect(state.canConfirm).toBe(true)
    b.touch((m) => { m.scenes[0].walls.push({ _id: 'wallMINE00000001', c: [1, 1, 2, 2], levels: ['a'] }) }); await nextTick()
    expect([state.repeatRows[0].checking, state.canConfirm]).toEqual([true, false])
    await free(); expect([state.canConfirm, state.changed]).toEqual([true, true])
    b.touch((m) => { for (const s of m.sources) for (const u of s.uses) { delete u.origin; delete u.instance } }); await nextTick()
    await free()
    expect([state.repeatRows[0].blocked, state.canConfirm]).toEqual([expect.stringContaining('早先版本'), false])
  }, 30_000)
  it('核对没成功：点不了确认，原因写出来；晚到的旧结果不算数', async () => {
    const { b, state, held, free, fail } = await stand([json(5)])
    await free(); fail.on = true
    state.onChoose(null, 'overwrite'); await nextTick()
    await until(() => { for (const r of held.splice(0)) r(); return !!state.failure })
    expect([state.failure, state.canConfirm]).toEqual([expect.stringContaining('读到一半'), false])
    fail.on = false; state.onChoose(null, 'skip'); await nextTick(); await free()
    state.onChoose(null, 'overwrite'); await nextTick(); await until(() => held.length === 1)
    const late = held.splice(0)
    b.touch((m) => { m.scenes[0].walls.push({ _id: 'wallMINE00000001', c: [1, 1, 2, 2], levels: ['a'] }) }); await nextTick(); await until(() => held.length === 1)
    late[0]!(); await new Promise((r) => setTimeout(r, 30))
    expect([state.repeatRows[0].checking, state.canConfirm], '旧结果晚到，仍在核对').toEqual([true, false])
    await free(); expect(state.canConfirm).toBe(true)
  }, 30_000)
  it('两份都要覆盖同一张：两行一起标出来、点不了；改掉一行就能点', async () => {
    const { state, free } = await stand([json(5), json(9, 'hall2.json')])
    await free(); state.onChoose(null, 'overwrite'); await nextTick(); await free()
    expect([state.repeatRows.map((r: Row) => r.clash), state.canConfirm]).toEqual([['这几份文件都要覆盖「大厅」，请只留一份覆盖', '这几份文件都要覆盖「大厅」，请只留一份覆盖'], false])
    state.onChoose(state.repeatRows[0].map, 'copy'); await nextTick(); await free()
    expect([state.repeatRows.map((r: Row) => r.clash), state.canConfirm]).toEqual([[undefined, undefined], true])
  }, 30_000)
  it('勾了也删笔记，笔记又改了：勾去掉、提示重新核对；自己勾、自己去勾不算内容变了；重新勾上确认才删', async () => {
    // 新文件里没有原来那段墙，墙上挂着一篇独占的笔记；图钉是自己放的，不动
    const { b, state: st, free } = await stand([new File([JSON.stringify({ ...hall(5), walls: [] })], 'hall.json', { type: 'application/json' })])
    b.touch((m) => { pin(m); m.journal = [{ _id: 'noteAAAAAAAAAAA1', name: '守夜记', pages: [], sort: 0 }]; m.noteLinks = [{ holder: { kind: 'embedded', scene: m.scenes[0]._id, field: 'walls', id: 'wallAAAAAAAAAAA1' }, note: 'noteAAAAAAAAAAA1' }] })
    await nextTick(); await free(); st.onChoose(null, 'overwrite'); await nextTick(); await free()
    expect(st.loss.notes.map((n: Row) => n.name)).toEqual(['守夜记'])
    st.withNotes = true; await nextTick()
    expect([st.withNotes, st.changed, st.canConfirm]).toEqual([true, false, true])
    b.touch((m) => { m.journal[0].name = '改了名' }); await nextTick(); await free()
    expect([st.withNotes, st.changed, st.canConfirm]).toEqual([false, true, true])
    st.withNotes = true; await nextTick()
    await st.confirm(); expect(st.failure).toBe('')
    expect(b.raw().journal).toEqual([])
    expect(b.raw().scenes[0].notes.map((n: Row) => n._id)).toEqual(['pinAAAAAAAAAAAA1'])
  }, 30_000)
})
