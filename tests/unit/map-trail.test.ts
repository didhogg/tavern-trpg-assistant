// ‹ 退到哪（稿 §5.1.10）和类型单子（稿 §5.1.3）。
import { computed, nextTick, ref } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import { useTrail, type Selected } from '../../src/stores/map-trail'
import { categoryRaw, typeList, type MapLayer } from '../../src/core/map/layers'

function rig() {
  const ui = ref<{ selected: Selected | null }>({ selected: null }), scene = ref<string | null>('A'), levels = ref<Record<string, string>>({ A: 'A1', B: 'B1' }), dead = new Set<string>(), let_ = { go: true }
  const t = useTrail({
    ui: computed(() => ui.value), scene: computed(() => scene.value), level: computed(() => levels.value[scene.value ?? ''] ?? null), exists: (s) => !dead.has(s),
    open: (s) => { scene.value = s }, openLevel: (l) => { levels.value[scene.value!] = l }, gated: () => let_.go, changed: vi.fn(),
  })
  return { t, ui, scene, levels, dead, let_, at: () => ui.value.selected && `${ui.value.selected.scene}:${ui.value.selected.id}` }
}
describe('‹ 只倒着走右栏里点过的路', () => {
  it('从画布连点五个，按一次就回附近', () => { const r = rig(); for (const x of ['1', '2', '3', '4', '5']) r.t.select('place', x); expect(r.t.detailHistory.value).toEqual([]); r.t.previousDetail(); expect(r.at()).toBeNull() })
  it('右栏里走三步，一步到别的图上：退三次回到第一个，图、楼层、滚到哪都回去', async () => {
    const r = rig(); r.t.select('place', '1'); r.t.paneTop.value = 40; r.t.select('place', '2', 'pane'); expect(r.t.paneTop.value).toBe(0); r.levels.value.A = 'A2'; r.t.paneTop.value = 90
    r.t.selectIn('B', 'pin', 'p', 'pane'); expect(r.at()).toBe('B:p'); r.levels.value.A = 'A1'; r.t.select('tile', 't', 'pane'); await nextTick()
    r.t.previousDetail(); expect(r.at()).toBe('B:p'); r.t.previousDetail(); expect([r.at(), r.levels.value.A, r.t.paneTop.value]).toEqual(['A:2', 'A2', 90])
    r.t.previousDetail(); expect([r.at(), r.levels.value.A, r.t.paneTop.value]).toEqual(['A:1', 'A1', 40]); r.t.previousDetail(); expect(r.at()).toBeNull()
  })
  it('走到一半又从画布点了别的：走过的路清掉', () => { const r = rig(); r.t.select('place', '1'); r.t.select('place', '2', 'pane'); r.t.select('place', '3'); r.t.previousDetail(); expect(r.at()).toBeNull() })
  it('再点一次自己不多记一步；路上那张图删了就跳过去', () => { const r = rig(); r.t.select('place', '1'); r.t.select('place', '1', 'pane'); expect(r.t.detailHistory.value).toHaveLength(0); r.t.selectIn('B', 'pin', 'p', 'pane'); r.t.selectIn('A', 'place', '2', 'pane'); r.dead.add('B'); r.t.previousDetail(); expect(r.at()).toBe('A:1') })
  it('画到一半还没收：不换图，也不把东西选到错的图上', () => { const r = rig(); r.t.select('place', '1'); r.let_.go = false; r.t.selectIn('B', 'pin', 'p', 'pane'); expect([r.scene.value, r.at()]).toEqual(['A', 'A:1']) })
  it('换了编号，走过的路跟着换', () => { const r = rig(); r.t.select('place', 'L/1'); r.t.select('place', 'L/2', 'pane'); r.t.refix((id) => id.replace('L/', 'M/')); r.t.previousDetail(); expect(r.at()).toBe('A:M/1') })
})

const layer = (values: unknown[], o: { cats?: Array<{ id: string; name: string; order?: number }>; col?: string | null } = {}): MapLayer => ({ id: 'l', name: 'l', fields: o.col === null ? {} : { category: o.col ?? 'kind' }, style: { categories: o.cats }, features: values.map((v, i) => ({ id: String(i), geometry: null, properties: { kind: v } })) }) as never
const FOUR = ['地点', '入口', '危险', '线索']
describe('类型单子', () => {
  it('这一层的一个不少、带数量，再接画图常用的，重名的不再列', () => {
    expect(typeList(layer(['Districts', 'Landmarks', 'Districts', null, '入口']), FOUR)).toEqual([{ value: 'Districts', name: 'Districts', count: 2 }, { value: 'Landmarks', name: 'Landmarks', count: 1 }, { value: '入口', name: '入口', count: 1 }, ...['地点', '危险', '线索'].map((n) => ({ value: n, name: n, count: 0, common: true }))])
  })
  it('用编号记类别的：列名字，写进去的是编号；数字编号写回去还是数字', () => {
    const l = layer([7, 7, 9], { cats: [{ id: '9', name: '神殿', order: 0 }, { id: '7', name: '街区', order: 1 }, { id: '8', name: '商店', order: 2 }] })
    expect(typeList(l).map((t) => [t.value, t.name, t.count])).toEqual([['9', '神殿', 1], ['7', '街区', 2], ['8', '商店', 0]])
    expect([categoryRaw(l, '9'), categoryRaw(l, '街区'), categoryRaw(l, '商店'), categoryRaw(l, '新的')]).toEqual([9, 7, '8', '新的'])
  })
  it('没有类别列：空', () => { expect(typeList(layer(['x'], { col: null }), FOUR)).toEqual([]) })
})
