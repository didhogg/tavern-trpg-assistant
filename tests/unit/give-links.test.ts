/* eslint-disable @typescript-eslint/no-explicit-any -- 测试里搭小段 Pinia / 战役 / 地图原样数据 */
import { createPinia, setActivePinia } from 'pinia'
import { nextTick } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { itemLinkCounts, useRelPeopleStore } from '../../src/stores/rel-people'
import { useAppStore } from '../../src/stores/app'
import { useCampaignStore } from '../../src/stores/campaign'
import { usePersonStore } from '../../src/stores/person'
import { readNoteLinks, readRelLinks } from '../../src/core/map/note-links'

const FROM = 'alice', TO = 'bonnie'
const OLD = 'olditem000000001', OTHER = 'otheritem0000002', NEW = 'newitem000000001', NEW2 = 'newitem000000002'
const itemRef = (actor: string, item: string) => ({ kind: 'item' as const, actor, item })
const relLink = () => ({ holder: itemRef(FROM, OLD), type: 'entity', to: { kind: 'actor', actor: TO }, say: '原来记在这件上' })
const backLink = () => ({ holder: { kind: 'actor', actor: 'carol' }, type: 'entity', to: itemRef(FROM, OLD) })
const urlLink = () => ({ holder: itemRef(FROM, OLD), type: 'url', url: 'https://example.test/notes' })
const otherLink = () => ({ holder: itemRef(FROM, OTHER), type: 'entity', to: { kind: 'actor', actor: TO } })
const page = () => ({
  _id: 'page0000000000001', name: '一页',
  flags: { 'trpg-assistant': { entries: [
    `这把是{@link 旧剑|trpg:item/${FROM}/${OLD}}，别丢了`,
    { type: 'trpgCard', ref: `trpg:item/${FROM}/${OLD}`, name: '旧剑' },
    `另一件{@link 别的|trpg:item/${FROM}/${OTHER}}`,
  ] } },
})
const fixture = () => ({
  noteLinks: [
    { holder: itemRef(FROM, OLD), note: 'note000000000001' },
    { holder: itemRef(FROM, OLD), note: 'note000000000002', page: 'page0000000000001' },
    { holder: itemRef(FROM, OTHER), note: 'note000000000001' },
  ],
  relLinks: [relLink(), backLink(), urlLink(), otherLink()],
  journal: [{ _id: 'note000000000001', name: '剑的来历', pages: [page()] }],
  scenes: [], layers: [], sources: [],
})
const kernelAfter = (targetItem: string) => ({
  actors: [
    { id: FROM, doc: { items: [] } },
    { id: TO, doc: { items: [{ _id: targetItem }] } },
  ],
})
const kernelBefore = () => ({
  actors: [
    { id: FROM, doc: { items: [{ _id: OLD }] } },
    { id: TO, doc: { items: [] } },
  ],
})

function setup(map = fixture(), kernel: any = kernelAfter(NEW)) {
  setActivePinia(createPinia())
  const campaign = useCampaignStore(), rel = useRelPeopleStore(), person = usePersonStore(), app = useAppStore()
  campaign.owner = { ownerKey: 'test' } as NonNullable<typeof campaign.owner>
  campaign.workspace = { currentSaveId: 'save', data: { kernel, map } } as any
  vi.spyOn(campaign, 'updateData').mockImplementation((updater: any) => { campaign.workspace = { ...campaign.workspace!, data: updater(campaign.workspace!.data) } as any })
  return { campaign, rel, person, app }
}

afterEach(() => { vi.restoreAllMocks() })

describe('整件交给别人：笔记、关联、正文链接跟着走，撤销 / 重做都对', () => {
  it('moveLinks / applyLinkPatch：笔记挂接和关联两头改到新主人那件，别的行不动；正文只换编号不动字', async () => {
    const before = fixture(), { campaign, rel } = setup()
    expect(itemLinkCounts(before, FROM, [OLD])).toEqual({ notes: 2, links: 3 })
    rel.moved([[itemRef(FROM, OLD), itemRef(TO, NEW)]])
    const map = campaign.workspace!.data.map as any
    const notes = readNoteLinks(map.noteLinks)
    expect(notes.filter((l) => l.holder.kind === 'item' && l.holder.actor === FROM && l.holder.item === OLD)).toEqual([])
    expect(notes.filter((l) => l.holder.kind === 'item' && l.holder.actor === TO && l.holder.item === NEW).map((l) => [l.note, l.page ?? null])).toEqual([
      ['note000000000001', null], ['note000000000002', 'page0000000000001'],
    ])
    expect(notes.filter((l) => l.holder.kind === 'item' && l.holder.item === OTHER)).toHaveLength(1)
    const rels = readRelLinks(map.relLinks)
    expect(rels.map((l) => l.holder)).toEqual([
      itemRef(FROM, OTHER), itemRef(TO, NEW), { kind: 'actor', actor: 'carol' }, itemRef(TO, NEW),
    ])
    expect(rels[1]).toMatchObject({ to: { kind: 'actor', actor: TO }, say: '原来记在这件上' })
    expect(rels[2]).toMatchObject({ type: 'entity', to: itemRef(TO, NEW) })
    expect(rels[3]).toMatchObject({ url: 'https://example.test/notes' })
    const entries = map.journal[0].pages[0].flags['trpg-assistant'].entries
    expect(entries[0]).toBe(`这把是{@link 旧剑|trpg:item/${TO}/${NEW}}，别丢了`)
    expect(entries[1]).toEqual({ type: 'trpgCard', ref: `trpg:item/${TO}/${NEW}`, name: '旧剑' })
    expect(entries[2]).toBe(`另一件{@link 别的|trpg:item/${FROM}/${OTHER}}`)
    // 撤销：原物品回来 → 整份地图逐项回到写之前（包括正文）
    campaign.workspace = { ...campaign.workspace!, data: { ...campaign.workspace!.data, kernel: kernelBefore() } } as any
    await nextTick(); await nextTick()
    expect(campaign.workspace!.data.map).toEqual(before)
    // 重做：又换成新主人那件（新编号）
    campaign.workspace = { ...campaign.workspace!, data: { ...campaign.workspace!.data, kernel: kernelAfter(NEW) } } as any
    await nextTick()
    rel.moved([[itemRef(FROM, OLD), itemRef(TO, NEW2)]])
    await nextTick()
    const again = campaign.workspace!.data.map as any
    expect(readNoteLinks(again.noteLinks).filter((l) => l.holder.kind === 'item' && l.holder.actor === TO && l.holder.item === NEW2)).toHaveLength(2)
    expect(readRelLinks(again.relLinks).map((l) => l.holder)).toEqual([
      itemRef(FROM, OTHER), itemRef(TO, NEW2), { kind: 'actor', actor: 'carol' }, itemRef(TO, NEW2),
    ])
    expect(again.journal[0].pages[0].flags['trpg-assistant'].entries[0]).toBe(`这把是{@link 旧剑|trpg:item/${TO}/${NEW2}}，别丢了`)
    // 再撤销也完全回去
    campaign.workspace = { ...campaign.workspace!, data: { ...campaign.workspace!.data, kernel: kernelBefore() } } as any
    await nextTick(); await nextTick()
    expect(campaign.workspace!.data.map).toEqual(before)
  })

  it('交出之后又在别处、在新主人那件上加了笔记关联：撤销时一条都不丢', async () => {
    const { campaign, rel } = setup()
    rel.moved([[itemRef(FROM, OLD), itemRef(TO, NEW)]])
    const later = { holder: { kind: 'actor', actor: 'carol' }, note: 'note000000000003' }, onNew = { holder: itemRef(TO, NEW), note: 'note000000000004' }
    campaign.updateData((d: any) => ({ ...d, map: { ...d.map, noteLinks: [...d.map.noteLinks, later, onNew] } }))
    campaign.workspace = { ...campaign.workspace!, data: { ...campaign.workspace!.data, kernel: kernelBefore() } } as any
    await nextTick(); await nextTick()
    const map = campaign.workspace!.data.map as any
    const got = readNoteLinks(map.noteLinks).map((l) => JSON.stringify([l.holder, l.note])).sort()
    expect(got).toEqual([...readNoteLinks(fixture().noteLinks), later, { ...onNew, holder: itemRef(FROM, OLD) }].map((l: any) => JSON.stringify([l.holder, l.note])).sort())
    expect(readRelLinks(map.relLinks)).toHaveLength(4)
  })

  it('交出时没有笔记，之后加在新主人那件上：撤销后回到原物品上', async () => {
    const { campaign, rel } = setup({ ...fixture(), noteLinks: [], relLinks: [], journal: [] } as any)
    rel.moved([[itemRef(FROM, OLD), itemRef(TO, NEW)]])
    campaign.updateData((d: any) => ({ ...d, map: { ...d.map, noteLinks: [{ holder: itemRef(TO, NEW), note: 'note000000000004' }] } }))
    campaign.workspace = { ...campaign.workspace!, data: { ...campaign.workspace!.data, kernel: kernelBefore() } } as any
    await nextTick(); await nextTick()
    expect(readNoteLinks((campaign.workspace!.data.map as any).noteLinks).map((l) => l.holder)).toEqual([itemRef(FROM, OLD)])
  })

  it('只给一部分：不留笔记、关联、正文不动；整件的才跟着走', async () => {
    const before = fixture(), { campaign, rel } = setup()
    rel.moved([]) // 一部分：person.giveItems 只把 wholeIds 交给 moved
    expect(campaign.workspace!.data.map).toEqual(before)
    expect(itemLinkCounts(before, FROM, [])).toEqual({ notes: 0, links: 0 })
  })

  it('人物页 giveItems：写成了才改地图；失败不动；撤销接回去；重做按新编号再挂上', async () => {
    const before = fixture()
    setActivePinia(createPinia())
    const campaign = useCampaignStore(), person = usePersonStore(), rel = useRelPeopleStore(), app = useAppStore()
    campaign.owner = { ownerKey: 'test' } as NonNullable<typeof campaign.owner>
    campaign.workspace = { currentSaveId: 'save', data: { kernel: kernelAfter(NEW), map: before } } as any
    vi.spyOn(campaign, 'updateData').mockImplementation((updater: any) => { campaign.workspace = { ...campaign.workspace!, data: updater(campaign.workspace!.data) } as any })
    person.id = FROM
    let calls = 0
    const kernel = (state: any) => { campaign.workspace = { ...campaign.workspace!, data: { ...campaign.workspace!.data, kernel: state } } as any }
    const backend = {
      giveItems: vi.fn(async (_key: string, request: any) => {
        calls++
        if (request.items[0]?.quantity === 0) return { outcome: { status: 'error', error: '删不掉' }, kernel: null }
        const whole = request.items[0]?.quantity == null
        const mapping = whole ? { [OLD]: calls === 1 ? NEW : NEW2 } : { [OLD]: 'partial0000000001' }
        const wholeIds = whole ? [OLD] : []
        kernel(kernelAfter(whole ? (calls === 1 ? NEW : NEW2) : NEW))
        return { outcome: { status: 'complete', result: { mapping, wholeIds, partialIds: whole ? [] : [OLD] } }, kernel: {} }
      }),
      previewGive: vi.fn(async () => ({ from: { id: FROM, name: '爱丽丝' }, to: { id: TO, name: '邦妮' }, rows: [], wholeIds: [OLD], partialIds: [] })),
      undo: vi.fn(async () => { kernel(kernelBefore()); return { actors: [] } }),
      rosterSnapshot: vi.fn(async () => [{ id: FROM }, { id: TO }]),
    }
    vi.spyOn(app, 'svc').mockReturnValue({ backend: { people: backend } } as never)
    vi.spyOn(campaign, 'backendWrite').mockImplementation((run: any) => run('test'))
    vi.spyOn(person, 'reload').mockResolvedValue(undefined)
    // 预览带回笔记 / 关联数
    const preview = await person.previewGive({ from: FROM, to: TO, items: [{ itemId: OLD }] })
    expect(preview).toMatchObject({ notes: 2, links: 3 })
    // 失败：地图不动，原因留在 store
    const failed = await person.giveItems({ from: FROM, to: TO, items: [{ itemId: OLD, quantity: 0 }] }, '交给邦妮')
    expect(failed).toBe(false)
    expect(person.giveWriteError).toContain('删不掉')
    expect(campaign.workspace!.data.map).toEqual(before)
    // 只给一部分：wholeIds 空，地图不动
    expect(await person.giveItems({ from: FROM, to: TO, items: [{ itemId: OLD, quantity: 1 }] }, '交给邦妮')).toBe(true)
    expect(campaign.workspace!.data.map).toEqual(before)
    // 整件：笔记 / 关联跟到 NEW
    calls = 0
    expect(await person.giveItems({ from: FROM, to: TO, items: [{ itemId: OLD }] }, '已把旧剑交给邦妮')).toBe(true)
    let map = campaign.workspace!.data.map as any
    expect(readNoteLinks(map.noteLinks).some((l) => l.holder.kind === 'item' && l.holder.item === NEW)).toBe(true)
    // 撤销：原物品回来，地图恢复
    await person.undo(); await nextTick(); await nextTick()
    expect(campaign.workspace!.data.map).toEqual(before)
    // 重做：同一份请求再写，新编号 NEW2，笔记 / 关联跟着 NEW2
    await person.redo(); await nextTick(); await nextTick()
    map = campaign.workspace!.data.map as any
    expect(readNoteLinks(map.noteLinks).filter((l) => l.holder.kind === 'item' && l.holder.actor === TO && l.holder.item === NEW2)).toHaveLength(2)
    expect(readRelLinks(map.relLinks).map((l) => l.holder)).toEqual([
      itemRef(FROM, OTHER), itemRef(TO, NEW2), { kind: 'actor', actor: 'carol' }, itemRef(TO, NEW2),
    ])
    expect(map.journal[0].pages[0].flags['trpg-assistant'].entries[0]).toBe(`这把是{@link 旧剑|trpg:item/${TO}/${NEW2}}，别丢了`)
    void rel
  })
})
