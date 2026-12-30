// 装得起来：组件一上来就要跑的（立刻执行的监视、算第一屏），不能用到写在后面的东西。类型检查和别的单测都看不出这种错，界面上是整块打不开。
//   不开浏览器：用 Vue 自带的服务端渲染把组件真装一遍，战役是空的。
import { createPinia, setActivePinia } from 'pinia'
import { createSSRApp, defineComponent, h, type Component, type VNode } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import MapFeatureList from '../../src/ui/map-next/MapFeatureList.vue'
import MapRightPanel from '../../src/ui/map-next/MapRightPanel.vue'
import MapShell from '../../src/ui/map-next/MapShell.vue'
import ToolDrawBody from '../../src/ui/map-next/ToolDrawBody.vue'
import NoteWindow from '../../src/ui/map-next/notes/NoteWindow.vue'
import RelatedView from '../../src/ui/map-next/related/RelatedView.vue'
import { useLinks } from '../../src/ui/map-next/related/use-links'
import PickSubject from '../../src/ui/map-next/PickSubject.vue'
import AnyPane from '../../src/ui/map-next/object/AnyPane.vue'
import FeatureDetail from '../../src/ui/map-next/object/FeatureDetail.vue'
import CardPage from '../../src/ui/map-next/notes/CardPage.vue'
import SearchPage from '../../src/ui/libview/SearchPage.vue'
import { useLibViewStore } from '../../src/stores/libview'
import EntryPage from '../../src/ui/libview/EntryPage.vue'
import ItemCard from '../../src/ui/person/ItemCard.vue'
import { usePersonStore } from '../../src/stores/person'
import MapSettingsPage from '../../src/ui/map-next/MapSettingsPage.vue'
import ShelfMapPage from '../../src/ui/map-next/ShelfMapPage.vue'
import OverlapCard from '../../src/ui/map-next/OverlapCard.vue'
import NotesPane from '../../src/ui/map-next/object/NotesPane.vue'
import { useAppStore } from '../../src/stores/app'
import { useMapStore } from '../../src/stores/map'
import { useCampaignStore } from '../../src/stores/campaign'
import MapLocalNotes from '../../src/ui/map-next/notes/MapLocalNotes.vue'
import PickNotesPage from '../../src/ui/map-next/notes/PickNotesPage.vue'

vi.mock('../../src/ui/map-next/notes/NoteBody.vue', () => ({ default: { render: () => null } }))

async function mount(c: Component, props: Record<string, unknown> = {}, seed?: () => void): Promise<string> {
  const pinia = createPinia(); setActivePinia(pinia); seed?.()
  const app = createSSRApp(c, props), bad: unknown[] = []; app.use(pinia); app.config.errorHandler = (e) => { bad.push(e) }; app.config.warnHandler = () => undefined
  const html = await renderToString(app); if (bad.length) throw bad[0]; return html
}
/** 最少的一份：一张图、一个地点、放着两篇笔记（一篇是秘密）。正文组件要真页面，单测里只装到它外面。 */
const SPOT = { kind: 'feature', layer: 'spots', feature: 'p1' } as const
/** 后台服务：问什么都答“还没有”，异步的一直等着。 */
const later = (): unknown => new Proxy(() => new Promise(() => undefined), { get: (_t, k) => (k === 'then' || typeof k === 'symbol' ? undefined : k === 'generation' ? 1 : later()) })
function seed(): void {
  vi.spyOn(useAppStore(), 'svc').mockReturnValue(new Proxy({}, { get: (_t, k) => (k === 'rules' ? { get: () => null } : later()) }) as never)
  const c = useCampaignStore(), note = (id: string, name: string, more = {}) => ({ _id: id, name, pages: [{ _id: `${id}p`, name, type: 'text', flags: { 'trpg-assistant': { entries: [`${name}的正文`] } } }], flags: { 'trpg-assistant': { manual: true, ...more } } })
  c.owner = { ownerKey: 'test' } as never
  c.workspace = { ruleId: 'dnd5e2014', data: { kernel: { actors: [] }, map: {
    folders: [], journal: [note('N1', '仆人宿舍'), note('N2', '敲门暗号', { secret: true })], noteLinks: [], relLinks: [], positions: [], groups: [], sources: [],
    scenes: [{ _id: 'S1', name: '白石镇', width: 400, height: 300, padding: 0, levels: [{ _id: 'L1', name: '一层' }], flags: {}, notes: [{ _id: 'P1', entryId: 'N1', pageId: null, x: 9, y: 9, flags: { 'trpg-assistant': { pin: true } } }, { _id: 'P2', entryId: '删了', pageId: null, x: 9, y: 9, flags: { 'trpg-assistant': { pin: true } } }], tiles: [{ _id: 'T1', x: 5, y: 5, width: 9, height: 9, rotation: 0, texture: { src: 'art/door.webp' } }] }],
    layers: [{ id: 'spots', scene: 'S1', name: '地点', kind: 'place', space: 'px', fields: { name: 'name', category: 'kind' }, style: {}, data: { type: 'FeatureCollection', features: [{ type: 'Feature', id: 'p1', geometry: { type: 'Point', coordinates: [9, 9] }, properties: { name: '白石村', kind: '村镇', note: ['N1', 'N2'], 人口: 268, 特产: '', 开门: { 早: '六点' } } }] } }],
  } } } as never
  useMapStore().setSight('full')
}
describe('装得起来', () => {
  beforeEach(() => { (globalThis as { window?: unknown }).window ??= globalThis })
  it('左栏双态笔记边栏', async () => { expect(await mount(MapLocalNotes)).toContain('notes-panel') }, 60_000)
  it('挑笔记那一页', async () => { expect(await mount(PickNotesPage, { pageKey: 'x' })).toContain('笔记') }, 60_000)
  it('整个地图页、左栏要素、右栏', async () => { await mount(MapShell); await mount(MapFeatureList); await mount(ToolDrawBody); expect(await mount(MapRightPanel, { mode: 'none' })).toContain('队伍') }, 60_000)
  it('右栏：选没选东西，队伍都是完整的一张（以前记过收着的也一样）；没选时有整图说明就显示说明块，没有就不出现', async () => {
    const at = async (more?: () => void): Promise<string> => await mount(MapRightPanel, { mode: 'base' }, () => { seed(); useMapStore().open('S1'); more?.() }), noted = (): void => { const c = useCampaignStore(), w = c.workspace as unknown as { data: { map: object } }; c.workspace = { ...w, data: { ...w.data, map: { ...w.data.map, noteLinks: [{ holder: { kind: 'scene', scene: 'S1' }, note: 'N1' }] } } } as never }
    const none = await at(); expect(none).toContain('map-party-place'); expect(none).not.toContain('map-intro-notes')
    const intro = await at(noted); expect(intro).toContain('map-intro-notes'); expect(intro).toContain('仆人宿舍'); expect(intro).toContain('本图笔记与关联'); expect(intro).toContain('tab-related'); expect(intro).toContain('notes-add')
    const picked = (): void => { noted(); useMapStore().select('place', 'spots/p1') }, one = await at(picked); expect(one).toContain('队伍（0人）'); expect(one).toContain('map-party-place'); expect(one).toContain('object-back'); expect(one).toContain('object-close'); expect(one).not.toContain('map-intro-notes')
    expect(await at(() => { picked(); useMapStore().ui!.detailTab.party = 'shut' })).toContain('map-party-place')
  }, 60_000)
  it('笔记窗口、关联', async () => {
    await mount(NoteWindow, { pageKey: 'x' })
    const holder = { kind: 'actor', actor: 'a' } as const
    expect(await mount(defineComponent(() => { const links = useLinks(() => holder); return () => h(RelatedView, { holder, links }) }))).toContain('资料')
  }, 60_000)
  it('有内容的：一个地点的右栏、【笔记】、挑东西时的右栏、挑笔记页', async () => {
    const pane = await mount(AnyPane, { kind: 'feature', id: 'spots/p1' }, seed); expect(pane).toContain('白石村'); expect(pane).toMatch(/笔记<em>2/); expect(pane).toContain('仆人宿舍')
    const kinds = async (kind: string, id: string): Promise<string> => await mount(AnyPane, { kind, id }, () => { seed(); useMapStore().open('S1'); useMapStore().svgIndex = { entities: [{ id: 'g7', tag: 'path', label: '石桥', group: [], box: { x: 1, y: 1, w: 2, h: 2 }, attrs: {} }] } as never })
    expect(await kinds('pin', 'P1')).toContain('仆人宿舍'); expect(await kinds('pin', 'P2')).toContain('图钉'); expect(await kinds('tile', 'T1')).toContain('door'); expect(await kinds('svg', 'g7')).toContain('石桥'); expect(await kinds('svg', 'g7')).not.toContain('关联')
    expect((await mount(AnyPane, { kind: 'feature', id: 'spots/p1' }, () => { seed(); useMapStore().setSight('limited') }))).toMatch(/笔记<em>1/) // 秘密的那篇不算
    const detail = await mount(FeatureDetail, { featureKey: 'spots/p1' }, seed); expect(detail).toMatch(/属性.*<em>3/); expect(detail).toContain('268'); expect(detail).toContain('六点'); expect(detail).toContain('另有 1 项空着'); expect(detail).not.toContain('村镇')
    expect(await mount(CardPage, { to: { kind: 'actor', actor: '没有' } }, seed)).toContain('已经不在了'); await mount(OverlapCard, {}, seed); expect(await mount(CardPage, { to: SPOT }, seed)).toContain('白石镇 › 地点'); expect(await mount(CardPage, { to: { ...SPOT, layer: 'src.x.y.z' } }, () => { seed(); vi.spyOn(useMapStore(), 'ensureFeature').mockImplementation(() => new Promise(() => undefined)) })).toContain('正在读')
    expect(await mount(MapSettingsPage, { scene: 'S1', tab: 'notes' }, seed)).toContain('还没有笔记'); expect(await mount(MapSettingsPage, { scene: 'S1', tab: 'related' }, () => { seed(); useMapStore().setSight('limited') })).toContain('限知中'); await mount(ShelfMapPage, { scene: 'x', tab: 'related' }, seed)
    // 人物页、物品卡：给一个人物、一件武器；资料卡停在“正在读”
    const person = (): void => { seed(); const p = usePersonStore(); p.id = 'a'; p.sheet = { name: '林语', items: [{ id: 'i', name: '银钥匙', type: 'loot', system: { quantity: 1 } }], view: { base: { itemContext: {} }, parts: {} } } as never }
    const card = await mount(ItemCard, { itemId: 'i' }, person); expect([...card.matchAll(/role="tab"[^>]*>([^<]+)</g)].map((m) => m[1])).toEqual(['说明', '详情']); expect(card).toContain('ic-save'); await mount(EntryPage, { entryRef: { set: 'cn', prop: 'item', hash: 'x_dmg' } }, seed)
    const notes = await mount(NotesPane, { holder: SPOT, title: '白石村' }, seed); expect(notes).toContain('敲门暗号'); expect(notes).toContain('搜标题和正文')
    expect(await mount(NotesPane, { holder: { ...SPOT, feature: '别处' }, title: '别处' }, seed)).toContain('还没有笔记')
    expect(await mount(PickSubject, { holder: SPOT, name: '白石村' }, seed)).toContain('关联'); expect(await mount(PickNotesPage, { pageKey: 'x' }, seed)).toContain('地图上的笔记')
  }, 60_000)
  it('在地图上挑的时候右栏只给看，不写“另一个窗口已打开”；真被别的窗口占着才写', async () => {
    const at = { holder: SPOT, name: '白石村' }, picking = await mount(PickSubject, at, seed)
    expect(picking).toContain('rl-'); expect(picking).not.toContain('另一个窗口')
    expect(await mount(PickSubject, at, () => { seed(); useCampaignStore().readOnly = true })).toContain('另一个窗口')
  }, 60_000)
  it('资料卡的页签：已移除【笔记】，【关联】只读常驻', async () => {
    const tabs = async (more?: () => void): Promise<string[]> => { let n: VNode | null = null; await mount(defineComponent(() => () => (n = h(EntryPage, { entryRef: { set: 'cn', prop: 'item', hash: 'x_dmg' } }))), {}, () => { seed(); more?.() }); return ((n as unknown as { component: { setupState: { tabs: Array<{ label: string }> } } }).component.setupState.tabs).map((x) => x.label) }
    expect(await tabs()).toEqual(['正文', '背景', '图片', '关联', '版本']); expect(await tabs(() => { useCampaignStore().workspace = null as never })).toEqual(['正文', '背景', '图片', '关联', '版本'])
  }, 60_000)
  it('没去过【库】就来搜资料：自己让资料库读进来，读完以前写正在读，不写没找到', async () => {
    const load = vi.fn(async () => undefined); let n: VNode | null = null
    const html = await mount(defineComponent(() => () => (n = h(SearchPage, { picking: true }))), {}, () => { seed(); useLibViewStore().load = load as never }); (n as unknown as { component: { setupState: { needLib: () => void } } }).component.setupState.needLib(); expect(load).toHaveBeenCalledOnce()
    expect(html).toContain('aria-busy'); expect(html).not.toContain('没找到'); expect(html).not.toContain('还没有可显示的条目')
  }, 60_000)
})
