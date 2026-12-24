// 图块、图钉、底图里的图形在右栏里是什么样（稿 §5.1、§5.6）。用真的 store 走，改完看存档。
import { createPinia, setActivePinia } from 'pinia'
import { effectScope, type ComputedRef } from 'vue'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { pinnedNote } from '../../src/core/map/note-pane'
import { useAppStore } from '../../src/stores/app'
import { useCampaignStore } from '../../src/stores/campaign'
import { useMapStore } from '../../src/stores/map'
import { useModalStore } from '../../src/stores/modal'
import { countNotes } from '../../src/ui/map-next/object/count-notes'
import type { DetailRow, ObjectModel } from '../../src/ui/map-next/object/object-model'
import { usePinModel } from '../../src/ui/map-next/object/pin'
import { useSvgModel } from '../../src/ui/map-next/object/svg'
import { useTileModel } from '../../src/ui/map-next/object/tile'
import { useAddNote } from '../../src/ui/map-next/object/add-note'

vi.mock('../../src/ui/map-next/notes/NoteWindow.vue', () => ({ default: { render: () => null } }))
const later = (): unknown => new Proxy(() => new Promise(() => undefined), { get: (_t, k) => (k === 'then' || typeof k === 'symbol' ? undefined : k === 'generation' ? 1 : later()) })
const F = 'trpg-assistant', page = (id: string, name: string) => ({ _id: id, name, type: 'text', flags: { [F]: { entries: [`${name}的正文`] } } }), note = (id: string, name: string, pages = [page(`${id}p`, name)]) => ({ _id: id, name, pages, flags: { [F]: { manual: true } } })
const pin = (id: string, entryId: string, pageId: string | null, more = {}) => ({ _id: id, entryId, pageId, x: 100, y: 80, flags: { [F]: { pin: true } }, ...more })
/** 官方整理场景那一步在单测里原样放行；别的服务一直等着。 */
const official = new Proxy({}, { get: (_t, k) => (k === 'then' ? undefined : async (r: { data?: unknown }) => r?.data ?? r) })
function start() {
  setActivePinia(createPinia())
  vi.spyOn(useAppStore(), 'svc').mockReturnValue(new Proxy({}, { get: (_t, k) => (k === 'rules' ? { get: () => null } : k === 'backend' ? { kernel: { session: async () => official } } : later()) }) as never)
  const c = useCampaignStore(); c.owner = { ownerKey: `k${Math.random()}` } as never
  c.workspace = { ruleId: 'dnd5e2014', data: { kernel: { actors: [] }, map: {
    folders: [], journal: [note('N1', '门口的血迹'), note('B', '一层', [page('b1', '白班'), page('b2', '夜班'), page('b3', '换岗')]), note('N3', '暗号')], relLinks: [], positions: [], groups: [], sources: [],
    noteLinks: [{ holder: { kind: 'embedded', scene: 'S1', field: 'notes', id: 'P1' }, note: 'N3' }],
    scenes: [{ _id: 'S1', name: '白石镇', width: 400, height: 300, padding: 0, levels: [{ _id: 'L1', name: '一层', background: { src: 'a.webp' } }], flags: {}, notes: [pin('P1', 'N1', null), pin('P2', 'B', null), pin('P3', '删了', null), pin('P4', 'B', 'b2', { text: '后门' })], tiles: [{ _id: 'T1', x: 40, y: 30, width: 20, height: 10, rotation: 0, alpha: 1, texture: { src: 'art/door.webp' } }, { _id: 'T2', x: 200, y: 150, width: 30, height: 30, rotation: 10, alpha: 1, texture: { src: 'art/bed.webp' } }] }],
    layers: [{ id: 'areas', scene: 'S1', name: '区域', kind: 'region', space: 'px', fields: { name: 'name' }, style: {}, data: { type: 'FeatureCollection', features: [{ type: 'Feature', id: 'big', geometry: { type: 'Polygon', coordinates: [[[0, 0], [200, 0], [200, 200], [0, 200], [0, 0]]] }, properties: { name: '北境公国' } }, { type: 'Feature', id: 'small', geometry: { type: 'Polygon', coordinates: [[[300, 200], [340, 200], [340, 240], [300, 240], [300, 200]]] }, properties: { name: '孤岛' } }] } }],
  } } } as never
  const map = useMapStore(); map.open('S1'); map.setSight('full'); return map
}
const use = <T,>(f: () => T): T => effectScope().run(f)!
const rowsOf = (m: ComputedRef<ObjectModel | null>): DetailRow[] => m.value!.groups().flatMap((g) => g.rows), row = (m: ComputedRef<ObjectModel | null>, key: string): DetailRow => rowsOf(m).find((r) => r.key === key)!
const saved = (map: ReturnType<typeof useMapStore>, field: 'notes' | 'tiles', id: string): Record<string, unknown> | undefined => (map.scenes[0] as unknown as Record<string, Array<Record<string, unknown>>>)[field]!.find((x) => x._id === id)
beforeEach(() => { (globalThis as { window?: unknown }).window ??= globalThis })

describe('图钉', () => {
  it('名字跟着那篇的标题走，起过名字的用自己的；所在写到区域', () => {
    start(); const a = use(() => usePinModel('P1')), b = use(() => usePinModel('P4')); expect([a.value!.name, a.value!.type, b.value!.name]).toEqual(['门口的血迹', '图钉', '后门']); expect(row(a, 'where').parts!.map((p) => p.text)).toEqual(['白石镇', '北境公国']); expect(row(b, 'note').value).toBe('夜班')
  })
  it('只写了哪一本：显示第一篇，写整本几篇；写明那一篇的不写；笔记没了照实说', () => {
    const map = start(), at = (id: string) => { const p = map.pinsOf('S1').find((x) => x.id === id)!; const r = pinnedNote(p, map.noteById, map.visibleById); return [r.own.name, !!r.own.gone, r.whole] }
    expect(at('P1')).toEqual(['门口的血迹', false, 0]); expect(at('P2')).toEqual(['白班', false, 3]); expect(at('P4')).toEqual(['夜班', false, 0]); expect(at('P3').slice(1)).toEqual([true, 0])
  })
  it('页签上的数：插着的一篇，加上以前挂在图钉上的', () => { const map = start(), n = (id: string): number => { const m = use(() => usePinModel(id)).value!; return countNotes(map, m.holder, m.pin) }; expect([n('P1'), n('P2'), n('P3')]).toEqual([2, 1, 0]) })
  it('⋯ 里只有换和拿掉；没有删笔记，也没有秘密', () => { start(); expect(use(() => usePinModel('P1')).value!.menu().map((x) => x.label)).toEqual(['换成别的笔记…', '从地图上拿掉']) })
  it('改名、清空名字、改位置，都写进存档', async () => {
    const map = start(), m = use(() => usePinModel('P4')); await m.value!.rename!('侧门'); expect(saved(map, 'notes', 'P4')!.text).toBe('侧门'); await m.value!.rename!(''); expect(m.value!.name).toBe('夜班')
    expect(await row(m, 'at').save!('150, 90')).toBeUndefined(); expect(saved(map, 'notes', 'P4')).toMatchObject({ x: 150, y: 90 }); expect(await row(m, 'at').save!('随便')).toBe('写两个数，中间用逗号隔开'); expect(await row(m, 'at').save!('900, 90')).toContain('超出这张图了')
  })
})

describe('图块', () => {
  it('贴图是写在存档里的数据：不把一长串字当名字', () => { const map = start(); (map.current as unknown as { tiles: Array<{ texture: { src: string } }> }).tiles[0]!.texture.src = 'data:image/png;base64,iVBOR/w0KGgo'; expect(use(() => useTileModel('T1')).value!.name).toBe('内嵌的图片') })
  it('旧页面上看得到的都还在', () => { start(); expect(rowsOf(use(() => useTileModel('T1'))).map((r) => r.label)).toEqual(['贴图', '大小', '旋转', '位置', '叠放', '透明度', '所在']) })
  it('不在画图时也能点一格改一格，写进存档；中心不动；填错不写', async () => {
    const map = start(); map.select('tile', 'T1'); const m = use(() => useTileModel('T1')), was = row(m, 'at').value
    expect(await row(m, 'size').save!('40 × 20')).toBeUndefined(); expect(saved(map, 'tiles', 'T1')).toMatchObject({ width: 40, height: 20 }); expect(row(m, 'at').value).toBe(was)
    await row(m, 'rot').save!('90°'); await row(m, 'alpha').save!('50%'); expect(saved(map, 'tiles', 'T1')).toMatchObject({ rotation: 90, alpha: 0.5 })
    await row(m, 'at').save!('100, 100'); expect(row(m, 'at').value).toBe('100, 100'); expect([await row(m, 'size').save!('0 × 3'), await row(m, 'alpha').save!('200'), await row(m, 'rot').save!('斜')]).toEqual(['写宽和高两个大于 0 的数', '写 0 到 100 的数', '写一个数，单位是度'])
  })
  it('填到一半点了另一件：写进原来那一件，另一件一个字不动；⋯ 里的动作也认自己那件', async () => {
    const map = start(); map.select('tile', 'T1'); const m = use(() => useTileModel('T1')), cells = ['size', 'rot', 'alpha', 'at'].map((k) => row(m, k)), other = JSON.stringify(saved(map, 'tiles', 'T2')); map.select('tile', 'T2')
    for (const [i, v] of ['40 × 20', '90', '50', '120, 90'].entries()) expect(await cells[i]!.save!(v)).toBeUndefined()
    expect(saved(map, 'tiles', 'T1')).toMatchObject({ width: 40, height: 20, rotation: 90, alpha: 0.5 }); expect(row(m, 'at').value).toBe('120, 90'); expect(JSON.stringify(saved(map, 'tiles', 'T2'))).toBe(other)
    m.value!.act('delete'); await new Promise((r) => setTimeout(r, 0)); expect([!!saved(map, 'tiles', 'T1'), !!saved(map, 'tiles', 'T2'), map.selected?.id]).toEqual([false, true, 'T2']); expect(await cells[0]!.save!('9 × 9')).toContain('已经不在图上了')
  })
  it('设成秘密、取消秘密；⋯ 里原来的动作都在', async () => {
    const map = start(); map.select('tile', 'T1'); const m = use(() => useTileModel('T1')); expect(m.value!.menu().map((x) => x.key)).toEqual(['reuse', 'save', 'usage', 'copy', 'secret', 'delete']); m.value!.act('secret'); await new Promise((r) => setTimeout(r, 0)); expect(saved(map, 'tiles', 'T1')!.hidden).toBe(true); expect(row(m, 'hidden')).toBeTruthy()
  })
})

describe('底图里的图形', () => {
  const put = (map: ReturnType<typeof useMapStore>): void => { map.svgIndex = { entities: [{ id: 'city-7', tag: 'path', label: '石桥', group: ['城镇', '桥'], box: { x: 100, y: 60, w: 20, h: 10 }, attrs: { class: 'bridge', 'data-type': 'stone' } }] } as never }
  it('改不了，没有 ⋯；分组、编号、外框、自己的属性都列出来', () => { const map = start(); put(map); const m = use(() => useSvgModel('city-7')); expect([m.value!.type, m.value!.holder, m.value!.menu(), m.value!.edit]).toEqual(['底图里的图形', null, [], undefined]); expect(rowsOf(m).map((r) => [r.label, r.value])).toEqual([['分组', '城镇 › 桥'], ['编号', 'city-7'], ['外框', '20 × 10 像素'], ['class', 'bridge'], ['data-type', 'stone']]); expect(rowsOf(m).every((r) => r.locked && !r.save)).toBe(true) })
  it('写第一篇：开窗口时图钉还没插；窗口拿到的是它的中心', () => { const map = start(); put(map); const m = use(() => useSvgModel('city-7')).value!, before = map.pinsOf('S1').length; use(() => useAddNote(() => ({ scene: 'S1', ...m.at! }), () => m.name))('new'); expect(useModalStore().stack.at(-1)!.props).toMatchObject({ draft: { pin: { scene: 'S1', x: 110, y: 65 } } }); expect(map.pinsOf('S1')).toHaveLength(before) })
})

it('移到这里：图块、图钉、图形都是队伍站到它的中心', () => {
  const map = start(), at = (): unknown => (map.partyMarker as { x: number; y: number } | null) && [map.partyMarker!.x, map.partyMarker!.y]; use(() => useTileModel('T1')).value!.move(); const a = at(); use(() => usePinModel('P1')).value!.move(); expect(at()).toEqual([100, 80]); expect(a).not.toEqual(at())
})

describe('在图上编辑：工作台的颜色认编号', () => {
  it('取色器开着时点了别的：颜色给原来那一个', async () => {
    const { useMapTools } = await import('../../src/ui/map-next/tools'), map = start(), tools = useMapTools(), color = (k: string): unknown => (map.featureAt(k)!.feature.properties._style as { color?: string } | undefined)?.color
    map.select('region', 'areas/small'); tools.setSelStyle('areas/big', { color: '#123456' }); expect([color('areas/big'), color('areas/small')]).toEqual(['#123456', undefined])
  })
})
