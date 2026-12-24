// 单元 4 第 6 步：没保存就离开先问；名字格存到一半拆掉不存两遍；地图库里带着的关联写名字（稿 §5.1.3、§5.2）。
import { createPinia, setActivePinia } from 'pinia'
import { effectScope } from 'vue'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { extString } from '../../src/core/map/lineage'
import { useModalStore } from '../../src/stores/modal'
import { useToastStore } from '../../src/stores/toast'
import { useNameEdit } from '../../src/ui/map-next/object/name-edit'
import { goToPlace } from '../../src/ui/map-next/notes/open-target'
import { relRowsOf } from '../../src/core/map/rel-edit'
import { insideDocs, shelfRels } from '../../src/ui/map-next/related/shelf-rels'

describe('地图库里带着的关联', () => {
  const S = { kind: 'scene', scene: 'S1' }, rows = [
    { holder: S, type: 'entity', to: { kind: 'ext', ext: extString({ campaign: 'c', saves: [] } as never, 'actor', 'a1', '杜南') }, say: '店主' },
    { holder: S, type: 'entity', to: { kind: 'scene', scene: 'S2' } }, { holder: { kind: 'scene', scene: 'S2' }, type: 'entity', to: S }, { holder: S, type: 'url', url: 'https://a.b/c', title: '百科' },
    { holder: S, type: 'asset', src: `trpg-asset/${'a'.repeat(64)}.png`, use: 'attachment', name: '招牌' }, { holder: S, type: 'url', url: 'https://x.y', secret: true }, { holder: { kind: 'feature', layer: 'l', feature: '1' }, type: 'url', url: 'https://no.no' },
  ]
  const at = (full: boolean) => shelfRels(rows, 'S1', { full, scene: (id) => (id === 'S2' ? '矿洞' : null) }).map((r) => (r.say ? `${r.name}：${r.say}` : r.name))
  it('写名字和那句说明；别的东西身上的不算；限知时秘密的不列', () => { expect(at(true)).toEqual(['杜南：店主', '矿洞', '矿洞', '百科', '招牌', 'https://x.y']); expect(at(false)).toEqual(['杜南：店主', '矿洞', '矿洞', '百科', '招牌']) })
  it('以前存在地图自己格子里的（地点、网址、参考图），和后来统一存的一起列；同一条存了两份的只列一次，说明和秘密都留着', () => {
    const own = { relatedPlaces: ['l/1', 'scene:S2'], links: [{ url: 'https://a.b/c', title: '百科' }], images: [{ src: `trpg-asset/${'a'.repeat(64)}.png`, title: '参考图' }] }
    const got = relRowsOf({ scenes: [{ _id: 'S1', flags: { 'trpg-assistant': own } }], layers: [], sources: [], relLinks: [{ holder: S, type: 'entity', to: { kind: 'scene', scene: 'S2' }, say: '楼下', secret: true }, { holder: S, type: 'url', url: 'https://x.y' }] }, { kind: 'scene', scene: 'S1' })
    expect(shelfRels(got, 'S1', { full: true, scene: () => '矿洞', inside: () => '白石村' }).map((r) => [r.name, r.say ?? ''])).toEqual([['白石村', ''], ['矿洞', '楼下'], ['百科', ''], ['参考图', ''], ['https://x.y', '']])
    expect(got.filter((r) => r.secret)).toHaveLength(1)
  })
  it('地点、图块、图钉从同一份底本里查名字；查不到写种类', () => {
    const docs = { scene: { _id: 'S1', tiles: [{ _id: 't', texture: { src: 'a/双层床.webp' } }], notes: [{ _id: 'p', entryId: 'N1' }] }, layers: [{ id: 'l', fields: { name: '名' }, data: { features: [{ id: 7, properties: { 名: '白石村' } }] } }], notes: [{ _id: 'N1', name: '暗号' }], nfolders: [], sources: [] }
    const to = [{ kind: 'feature', layer: 'l', feature: '7' }, { kind: 'feature', layer: 'src.x', feature: '1' }, { kind: 'embedded', scene: 'S1', field: 'tiles', id: 't' }, { kind: 'embedded', scene: 'S1', field: 'notes', id: 'p' }, { kind: 'embedded', scene: 'S1', field: 'tiles', id: '没了' }]
    expect(shelfRels(to.map((x) => ({ holder: S, type: 'entity', to: x })), 'S1', { full: true, scene: () => null, inside: (t) => insideDocs(docs as never, t) }).map((r) => r.name)).toEqual(['白石村', '地点', expect.stringContaining('双层床'), expect.stringContaining('暗号'), '地图上的东西'])
  })
})

describe('窗口里有没保存的', () => {
  beforeEach(() => setActivePinia(createPinia()))
  it('从上面压着的卡片去地图：不走，窗口都还在；放行以后才走', () => {
    const modal = useModalStore(); let ok = false
    modal.open({ key: 'card', title: '物品', component: {} as never, canLeave: () => ok }); modal.push({ key: 'place', title: '地点', component: {} as never }); goToPlace('scene:S1'); expect(modal.stack.map((p) => p.key)).toEqual(['card', 'place'])
    ok = true; goToPlace('scene:S1'); expect(modal.isOpen).toBe(false)
  })
})

describe('名字格', () => {
  beforeEach(() => setActivePinia(createPinia()))
  const open = (save: (s: string) => void | Promise<void>) => { const scope = effectScope(), e = scope.run(() => useNameEdit({ name: () => '后门', save: () => save, blankOk: () => false }))!; e.begin(); return { scope, e } }
  it('存到一半被拆掉：只存一次', async () => { let done = (): void => {}; const save = vi.fn(() => new Promise<void>((r) => { done = r })), { scope, e } = open(save); e.draft.value = '侧门'; const p = e.commit(); scope.stop(); done(); await p; expect(save).toHaveBeenCalledTimes(1) })
  it('填到一半被拆掉：先存上；没存上弹原因；没改、按了 Esc 不存', async () => {
    const save = vi.fn(), a = open(save); a.e.draft.value = '侧门'; a.scope.stop(); expect(save).toHaveBeenCalledWith('侧门')
    const b = open(() => Promise.reject(new Error('只读'))); b.e.draft.value = '侧门'; b.scope.stop(); await new Promise((r) => setTimeout(r, 0)); expect(useToastStore().toasts.at(-1)?.message).toBe('没存上：只读')
    const none = vi.fn(), c = open(none); c.scope.stop(); const d = open(none); d.e.draft.value = '侧门'; d.e.cancel(); d.scope.stop(); expect(none).not.toHaveBeenCalled()
  })
})
