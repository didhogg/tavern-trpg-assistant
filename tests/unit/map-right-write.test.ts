// 在地图上右键就写（稿 §3.2.1）：能写在谁身上、长按和右键什么时候出、笔记和图钉同一次写入、撤销逐字回去、没写不留东西。
import { computed, shallowRef } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { writeOn, type Hit } from '../../src/ui/map-next/canvas/hits'
import { HOLD, writePress } from '../../src/ui/map-next/map-write'
import { useMapNotes } from '../../src/stores/map-notes'

type Row = Record<string, unknown>
const F = 'trpg-assistant', spot = (id: string): Hit => ({ kind: 'feature', id: `L/${id}`, holder: { kind: 'feature', layer: 'L', feature: id }, level: 'point' }), baked: Hit = { kind: 'svg', id: 'x', level: 'area' }, tile: Hit = { kind: 'thing', id: 'tiles:t', holder: { kind: 'embedded', scene: 'S', field: 'tiles', id: 't' }, level: 'area' }

describe('点到谁', () => {
  it('单击会选中的那一个；叠着的一个一行；图里画着的、空地没有', () => {
    expect(writeOn([spot('a'), spot('region'), tile], null)).toEqual([spot('a').holder]); expect(writeOn([tile], null)).toEqual([tile.holder])
    expect(writeOn([spot('a'), spot('b'), spot('region')], ['L/a', 'L/b'])).toEqual([spot('a').holder, spot('b').holder])
    expect(writeOn([baked, tile], null)).toEqual([]); expect(writeOn([], null)).toEqual([])
  })
})

describe('右键和长按', () => {
  beforeEach(() => { vi.useFakeTimers(); vi.stubGlobal('window', new EventTarget()) })
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals() })
  const rig = (free = true) => {
    const el = new EventTarget(), ask = vi.fn(), can = { free }, press = writePress(el as HTMLElement, { free: () => can.free, ask })
    const fire = (type: string, o: Row = {}): Event => { const e = Object.assign(new Event(type, { cancelable: true }), { pointerType: 'touch', pointerId: 1, clientX: 10, clientY: 10, buttons: 0, ...o }); el.dispatchEvent(e); return e }
    return { ask, can, press, fire }
  }
  it('鼠标右键就出，浏览器自己的菜单不出；工具开着、正在挑的时候不出', () => { const r = rig(); expect(r.fire('contextmenu').defaultPrevented).toBe(true); expect(r.ask).toHaveBeenCalledOnce(); r.can.free = false; r.fire('contextmenu'); expect(r.ask).toHaveBeenCalledOnce() })
  it('苹果电脑按住 Ctrl 点一下也是右键：出一次，松手那一下单击不算；左键按着拖的时候不出', () => {
    const r = rig(); r.fire('pointerdown', { pointerType: 'mouse', buttons: 1, ctrlKey: true }); r.fire('contextmenu', { buttons: 1, ctrlKey: true }); expect(r.ask).toHaveBeenCalledOnce(); expect(r.press.eat()).toBe(true); expect(r.press.eat()).toBe(false)
    const d = rig(); d.fire('contextmenu', { buttons: 1 }); expect(d.ask).not.toHaveBeenCalled(); expect(d.press.eat()).toBe(false)
  })
  it('按住半秒出一次；松手那一下单击不算，下一次单击算；系统自己再报一次右键也不重复', () => { const r = rig(); r.fire('pointerdown'); vi.advanceTimersByTime(HOLD); r.fire('contextmenu'); r.fire('pointerup'); expect(r.ask).toHaveBeenCalledOnce(); expect(r.press.eat()).toBe(true); expect(r.press.eat()).toBe(false) })
  it('拖地图、两根手指缩放、提前松手，都不出；手抖一点还算', () => {
    const a = rig(); a.fire('pointerdown'); a.fire('pointermove', { clientX: 30 }); vi.advanceTimersByTime(HOLD); expect(a.ask).not.toHaveBeenCalled()
    const b = rig(); b.fire('pointerdown'); b.fire('pointerdown', { pointerId: 2 }); vi.advanceTimersByTime(HOLD); expect(b.ask).not.toHaveBeenCalled()
    const c = rig(); c.fire('pointerdown'); vi.advanceTimersByTime(HOLD - 100); c.fire('pointerup'); vi.advanceTimersByTime(HOLD); expect(c.ask).not.toHaveBeenCalled()
    const d = rig(); d.fire('pointerdown'); d.fire('pointermove', { clientX: 14 }); vi.advanceTimersByTime(HOLD); expect(d.ask).toHaveBeenCalledOnce()
  })
  it('鼠标按住不动不算长按', () => { const r = rig(); r.fire('pointerdown', { pointerType: 'mouse' }); vi.advanceTimersByTime(HOLD * 2); expect(r.ask).not.toHaveBeenCalled() })
})

describe('在这个位置写：笔记和图钉一起', () => {
  const pin = { scene: 'S', id: 'PIN', x: 120, y: 80 }
  function rig() {
    const block = shallowRef<Row>({ scenes: [{ _id: 'S', name: '海', width: 400, height: 300, notes: [] }, { _id: 'S2', name: '别的' }], layers: [], folders: [], journal: [{ _id: 'OLD', name: '旧的', pages: [{ _id: 'p' }] }] }), writes = vi.fn()
    const write = (fn: (m: unknown) => Row): void => { writes(); block.value = fn(block.value) }
    const edit = async (id: string, change: (s: Row) => Row, ensure?: () => void, also?: (m: Row) => Row): Promise<void> => { ensure?.(); write((m) => { const b = m as Row, next = { ...b, scenes: (b.scenes as Row[]).map((s) => (s._id === id ? change(s) : s)) }; return also ? also(next) : next }) }
    const api = useMapNotes({ raw: computed(() => block.value), readOnly: computed(() => false), allLayers: computed(() => []), scenes: computed(() => block.value.scenes), write, edit, kernelFolder: async (o: unknown) => o, kernelJournal: async (d: Row) => d, storeBytes: async () => null } as never)
    return { api, block, writes, now: () => JSON.stringify(block.value), pins: () => (block.value.scenes as Row[])[0]!.notes as Row[] }
  }
  for (const how of ['平时', '页面要关了'] as const) it(`${how}：一次写入两样都有，撤销一次逐字回去`, async () => {
    const r = rig(), was = r.now(), mark = r.api.markNotes(), input = { id: 'N', name: '沉船', entries: ['水下有光'], pin }
    const id = how === '平时' ? await r.api.createNote(input) : r.api.createNoteNow(input)
    expect(id).toBe('N'); expect(r.writes).toHaveBeenCalledOnce(); expect((r.block.value.journal as Row[]).map((j) => j._id)).toEqual(['OLD', 'N'])
    expect(r.pins()).toEqual([{ _id: 'PIN', entryId: 'N', pageId: null, x: 120, y: 80, flags: { [F]: { pin: true } } }]); expect(r.api.pinsOf('S')).toMatchObject([{ id: 'PIN', name: '沉船', x: 120, y: 80, gone: false }])
    mark()(); expect(r.now()).toBe(was)
  })
  it('写了又全删光再关：笔记和图钉都不留', async () => { const r = rig(); await r.api.createNote({ id: 'N', entries: ['x'], pin }); r.api.dropBorn('N', pin); expect((r.block.value.journal as Row[]).map((j) => j._id)).toEqual(['OLD']); expect(r.pins()).toEqual([]) })
  it('那张地图已经不在了：不写，也不留下孤零零的一篇', async () => { const r = rig(), was = r.now(); await expect(r.api.createNote({ id: 'N', pin: { ...pin, scene: '没有' } })).rejects.toThrow('不在了'); expect(r.now()).toBe(was) })
})
