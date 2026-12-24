// 点到地图上的东西（稿 §5.1.10）：眼前这张图上的右栏直接换，别的图上的弹卡片、画布不动；[在地图上看] 过去，[回到 …] 原样回来。用真的 store 走。
import { createPinia, setActivePinia } from 'pinia'
import { effectScope, nextTick } from 'vue'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { layerPrefix } from '../../src/core/map/layer-scene'
import { useAppStore } from '../../src/stores/app'
import { useCampaignStore } from '../../src/stores/campaign'
import { useMapStore } from '../../src/stores/map'
import { useModalStore } from '../../src/stores/modal'
import { useToastStore } from '../../src/stores/toast'
import { useUiStore } from '../../src/stores/ui'
import { NeedsBuild } from '../../src/core/map/content/service'
import { useNotePlaces } from '../../src/ui/map-next/notes/use-places'
import { useLinks } from '../../src/ui/map-next/related/use-links'
import type { RelNode } from '../../src/ui/map-next/related/rel-tree'
import { useMapNav } from '../../src/ui/map-next/nav'
import { usePlaceCard, type CardPlace } from '../../src/ui/map-next/notes/use-place-card'
import { openPlace, openTarget } from '../../src/ui/map-next/notes/open-target'

vi.mock('../../src/ui/map-next/notes/NoteWindow.vue', () => ({ default: { render: () => null } }))
const later = (): unknown => new Proxy(() => new Promise(() => undefined), { get: (_t, k) => (k === 'then' || typeof k === 'symbol' ? undefined : k === 'generation' ? 1 : later()) })
const at = (id: string, name: string, x: number) => ({ type: 'Feature', id, geometry: { type: 'Point', coordinates: [x, 50] }, properties: { name } }), box = (id: string, name: string, a: number, w: number) => ({ type: 'Feature', id, geometry: { type: 'Polygon', coordinates: [[[a, a], [a + w, a], [a + w, a + w], [a, a + w], [a, a]]] }, properties: { name } })
const layer = (id: string, scene: string, features: unknown[], more = {}) => ({ id, scene, name: id, kind: 'place', space: 'px', fields: { name: 'name' }, style: {}, data: { type: 'FeatureCollection', features }, ...more })
const USE = { as: 'data', scene: 'S2', view: {} }, SOURCED = { kind: 'feature', layer: `${layerPrefix('X', USE as never)}k`, feature: '1' } as const
const f = (l: string, id: string) => ({ kind: 'feature' as const, layer: l, feature: id }), FROM = { holder: f('here', 'a'), name: 'C6. 餐厅' }
/** 来源文件怎么打开，由单测定；别的服务一直等着。 */
function start(open = 'S1', content?: Record<string, unknown>) {
  setActivePinia(createPinia())
  vi.spyOn(useAppStore(), 'svc').mockReturnValue(new Proxy({}, { get: (_t, k) => (k === 'rules' ? { get: () => null } : k === 'mapContent' && content ? content : later()) }) as never)
  const c = useCampaignStore(), scene = (id: string, name: string, more = {}) => ({ _id: id, name, width: 400, height: 300, padding: 0, levels: ['一', '二'].map((n) => ({ _id: `${id}${n}`, name: `${n}层`, background: { src: 'a.webp' } })), flags: {}, ...more })
  c.owner = { ownerKey: `t${Math.random()}` } as never
  c.workspace = { ruleId: 'dnd5e2014', data: { kernel: { actors: [] }, map: {
    folders: [], journal: [{ _id: 'N', name: '塔里的灯', pages: [{ _id: 'Np', name: '塔里的灯', type: 'text', flags: { 'trpg-assistant': { entries: ['亮着'] } } }], flags: { 'trpg-assistant': { manual: true } } }], noteLinks: [{ holder: SOURCED, note: 'N' }], relLinks: [{ holder: f('here', 'a'), type: 'entity', to: SOURCED }], positions: [], groups: [], sources: [{ id: 'X', name: 'x', batch: 'b', reader: 'geojson', entry: 'x', deps: [], open: {}, view: {}, files: [{ hash: 'h', name: 'x', path: 'x', size: 1, mime: 'application/json', asset: 'trpg-asset/h' }], uses: [{ as: 'data', scene: 'S2', view: {} }] }],
    scenes: [scene('S1', '庄园'), scene('S2', '剑湾北地', { tiles: [{ _id: 'T2', x: 5, y: 5, width: 9, height: 9, texture: { src: 'a.webp' } }], notes: [] })],
    layers: [layer('here', 'S1', [at('a', 'C6. 餐厅', 50), at('b', '后院', 60)]), layer('up', 'S1', [at('u', '阁楼', 50)], { level: 'S1二' }), layer('pins', 'S1', [{ ...at('two', '只在二层', 70), levels: ['S1二'] }, { ...at('both', '两层都有', 80), levels: ['S1一', 'S1二'] }]), layer('far', 'S2', [at('t', '旧塔', 10)]), layer('regions', 'S1', [box('r1', '北境公国', 0, 300), box('r2', '白石领 · 西', 10, 200), box('r3', '白石村', 20, 100)], { kind: 'region' })],
  } } } as never
  const map = useMapStore(); map.open(open); map.setSight('full'); useUiStore().page = 'map' as never; return { map, modal: useModalStore(), nav: useMapNav() }
}
const card = (m: ReturnType<typeof useModalStore>) => (m.stack.at(-1) as unknown as { key: string; props: Record<string, unknown> } | undefined)

describe('同一张地图直接换，别的地图弹卡片', () => {
  beforeEach(() => { (globalThis as { window?: unknown }).window ??= globalThis })
  it('同一张图：右栏换成它，‹ 退回；画布还是这张图', () => { const { map, modal } = start(); map.select('place', 'here/a'); openPlace(f('here', 'b'), FROM); expect([map.selected?.id, modal.isOpen]).toEqual(['here/b', false]); map.previousDetail(); expect(map.selected?.id).toBe('here/a') })
  it('同一张图另一层楼：先换到那一层，‹ 回原来那层', () => { const { map, modal } = start(); map.openLevel('S1一'); map.select('place', 'here/a'); openPlace(f('up', 'u'), FROM); expect([map.selected?.id, map.level?._id, modal.isOpen]).toEqual(['up/u', 'S1二', false]); map.previousDetail(); expect([map.selected?.id, map.level?._id]).toEqual(['here/a', 'S1一']) })
  it('另一张图的地点、图块，没读进来的、认不出是哪张图的：弹卡片，画布和右栏都不动', () => {
    for (const h of [f('far', 't'), { kind: 'embedded' as const, scene: 'S2', field: 'tiles' as const, id: 'T2' }, f('src.X.data.k', '1'), f('谁也不认识', '1')]) { const { map, modal } = start(); map.select('place', 'here/a'); openPlace(h, FROM); expect(card(modal)?.props).toEqual({ to: h, from: FROM }); expect([map.current?._id, map.selected?.id]).toEqual(['S1', 'here/a']) }
  })
  it('没读进来的图层也认得在哪张图上', () => { const { map } = start(), l = `${layerPrefix('X', { as: 'data', scene: 'S2', view: {} } as never)}k`; expect(map.allLayers.some((x) => x.id === l && x.features.length)).toBe(false); expect([map.sceneOfLayer(l), map.sceneOfLayer('far'), map.sceneOfLayer('谁也不认识')]).toEqual(['S2', 'S2', null]) })
  it('图块、图钉从弹窗里点也是卡片，不直接跳走', () => { const { map, modal } = start(); openTarget({ kind: 'embedded', scene: 'S2', field: 'tiles', id: 'T2' }); expect(modal.isOpen).toBe(true); expect(map.current?._id).toBe('S1') })
  it('所在从大到小，名字里带 · 的不拆', () => { const { map } = start(); expect(map.featureAreas('here/a').map((x) => x.name)).toEqual(['北境公国', '白石领 · 西', '白石村']); expect(map.featureAreas('regions/r3').map((x) => x.name)).toEqual(['北境公国', '白石领 · 西']) })
})

const show = (p: Record<string, unknown>) => effectScope().run(() => usePlaceCard(() => (p.to ?? p.place) as CardPlace, () => p.from as typeof FROM))!, tick = async (): Promise<void> => { await nextTick(); await nextTick() }

describe('写明只在哪几层的', () => {
  it('只在二层的，从一层点过去换到二层，‹ 回一层；两层都有的不换', () => {
    const { map } = start(); const pins = map.allLayers.find((l) => l.id === 'pins')!; for (const x of pins.features) x.levels = x.id === 'two' ? ['S1二'] : ['S1一', 'S1二'] // 旧图层读进来不带这一格，来源里的带
    map.openLevel('S1一'); map.select('place', 'here/a'); openPlace(f('pins', 'both'), FROM); expect([map.selected?.id, map.level?._id]).toEqual(['pins/both', 'S1一'])
    openPlace(f('pins', 'two'), FROM); expect([map.selected?.id, map.level?._id]).toEqual(['pins/two', 'S1二']); map.previousDetail(); expect([map.selected?.id, map.level?._id]).toEqual(['pins/both', 'S1一'])
  })
  it('右栏里走过两步，再换到别的图：‹ 直接回附近', async () => { const { map } = start(); map.select('place', 'here/a'); openPlace(f('here', 'b'), FROM); expect(map.detailHistory).toHaveLength(1); map.open('S2'); await nextTick(); expect(map.selected).toBeNull(); map.select('place', 'far/t'); map.previousDetail(); expect([map.current?._id, map.selected]).toEqual(['S2', null]) })
})

describe('来源文件打不开', () => {
  const loaded = { key: 'c', problems: [], items: [{ key: 'k', name: '塔', kind: 'FeatureCollection', what: 'thing', count: 1, detail: { naming: { field: 'name', by: 'format' } } }], objects: new Map([['k', [{ item: 'k', id: '1', value: at('1', '灯塔', 30) }]]]) }
  /** 只在最底下“打开文件”那里做假；中间读取、记错误、抛出来都是真的。 */
  const files = (fail: { why: Error | null }) => ({ open: vi.fn(async (_s: unknown, _a: unknown, o?: { build?: boolean }) => { if (fail.why && !(fail.why instanceof NeedsBuild && o?.build)) throw fail.why; return loaded }), withItem: async (l: unknown) => l, withObjects: async (l: unknown) => l })
  const settle = async (): Promise<void> => { for (let i = 0; i < 30; i++) await new Promise((r) => setTimeout(r, 0)) }
  it('卡片写原因，不说不在了；文件好了，再试就出名字', async () => {
    const fail = { why: new Error('文件坏了') as Error | null }; start('S1', files(fail)); const c = show({ place: SOURCED }); await settle(); expect([c.state.value, c.why.value]).toEqual(['failed', '文件坏了'])
    fail.why = null; void c.load(true); expect(c.state.value).toBe('wait'); await settle(); expect(c.state.value).toBe('ok'); expect(c.info.value).toEqual({ name: '灯塔', path: '剑湾北地 › 塔' })
  })
  it('读取缓存不在了的：再试会从原件重建', async () => { const x = files({ why: new NeedsBuild('要重新读取') }); start('S1', x); const c = show({ place: SOURCED }); await settle(); expect(c.state.value).toBe('failed'); void c.load(true); await settle(); expect(x.open.mock.calls.some((a) => a[2]?.build)).toBe(true); expect(c.info.value?.name).toBe('灯塔') })
  it('左栏：笔记还在原来的地点底下，写没读出来；别处点再试读好了，跟着变', async () => {
    const fail = { why: new Error('文件坏了') as Error | null }, { map } = start('S1', files(fail)), p = effectScope().run(() => useNotePlaces())!; void p.groups.value; await settle(); const all = JSON.stringify(p.groups.value); expect(all).toContain('没读出来的地点'); expect(all).toContain('"note":"N"'); expect(p.placed.value.has('N')).toBe(true)
    fail.why = null; await map.retryFeature(`${SOURCED.layer}/1`); await settle(); expect(JSON.stringify(p.groups.value)).toContain('灯塔')
  })
  it('【关联】：写没读出来，不算还没查完；再试能好', async () => {
    const fail = { why: new Error('文件坏了') as Error | null }; start('S1', files(fail))
    const l = effectScope().run(() => useLinks(() => FROM.holder))!, states = (n: readonly RelNode[]): string[] => n.flatMap((x) => [...(x.item ? [`${x.name}:${x.state ?? '好'}`] : []), ...states(x.kids)]); void l.trees.value; await settle()
    expect(states(l.trees.value.map)).toEqual(['地点:failed']); expect(l.waiting.value).toBe(0); fail.why = null; l.retry(l.items.value[0]!.key); await settle(); expect(states(l.trees.value.map)).toEqual(['灯塔:好'])
  })
})

describe('地点卡片', () => {
  const FAR = f('late', '9')
  /** 读取由单测放行；arrive = 这一层读进来了。 */
  function late(map: ReturnType<typeof useMapStore>) {
    const done: Array<{ ok: () => void; bad: (e: Error) => void }> = []
    vi.spyOn(map, 'ensureFeature').mockImplementation(() => new Promise<void>((ok, bad) => { done.push({ ok, bad }) }))
    return { done, arrive: () => { const c = useCampaignStore(), w = c.workspace as unknown as { data: { map: { layers: unknown[] } } }; c.workspace = { ...w, data: { ...w.data, map: { ...w.data.map, layers: [...w.data.map.layers, layer('late', 'S2', [at('9', '新塔', 20)])] } } } as never } }
  }
  it('那张图没打开过：先是正在读，读完出名字、在哪', async () => { const { map } = start(), l = late(map), c = show({ place: FAR }); expect(c.state.value).toBe('wait'); l.arrive(); l.done[0]!.ok(); await tick(); expect(c.state.value).toBe('ok'); expect(c.info.value).toEqual({ name: '新塔', path: '剑湾北地 › late' }) })
  it('没读出来有原因，再试能好；读完真没有才算不在了', async () => {
    const { map } = start(), l = late(map), c = show({ place: FAR }); l.done[0]!.bad(new Error('文件坏了')); await tick(); expect([c.state.value, c.why.value]).toEqual(['failed', '文件坏了'])
    void c.load(); expect(c.state.value).toBe('wait'); l.done[1]!.ok(); await tick(); expect([c.state.value, c.info.value]).toEqual(['ok', null])
  })
  it('再试了一次，头一次晚到的不算', async () => { const { map } = start(), l = late(map), c = show({ place: FAR }); void c.load(); l.done[0]!.bad(new Error('晚到')); await tick(); expect(c.state.value).toBe('wait') })
  it('在地图上看，再回到：图、层、位置、选中和原来一样', async () => {
    const { map, modal, nav } = start(); map.openLevel('S1二'); map.select('place', 'here/a'); nav.cameraGetter = (() => ({ lat: 1, lng: 2, zoom: 3 })) as never; openPlace(f('far', 't'), FROM); show(card(modal)!.props).go()
    expect([map.current?._id, map.selected?.id, modal.isOpen]).toEqual(['S2', 'far/t', false])
    const back = useToastStore().toasts.at(-1)!.actions![0]!; expect(back.label).toBe('回到 C6. 餐厅'); back.run(); await nextTick(); expect([map.current?._id, map.level?._id, map.selected?.id]).toEqual(['S1', 'S1二', 'here/a']); expect(map.local!.cameras.S1).toMatchObject({ zoom: 3 })
  })
})
