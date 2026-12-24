// P8-5E R2：素材库接入（reference / attachment）——正文图片与附件、对象的参考图与附件、动态汇总（标来源）、随包导出、引用保护。
import { computed, shallowRef } from 'vue'
import { describe, expect, it } from 'vitest'
import { useMapNotes } from '../../src/stores/map-notes'
import { assetsInEntries } from '../../src/core/map/note-assets'
import { collectAssetHashes } from '../../src/core/files/assets'
import { linkTag } from '../../src/core/map/note-tags'
import { readRelLinks } from '../../src/core/map/note-links'
import { docsOfMap } from '../../src/core/map/library/docs'
import { imageEntry } from '../../src/core/map/ref-images'
import { activeUses } from '../../src/core/assets/registry/uses'

type Row = Record<string, unknown>
const F = 'trpg-assistant'
const H1 = 'a'.repeat(64), H2 = 'b'.repeat(64), H3 = 'c'.repeat(64)
const png = (h: string): string => `trpg-asset/${h}.png`
const pdf = (h: string): string => `trpg-asset/${h}.pdf`
const page = (id: string, entries: unknown[], flags: Row = {}): Row => ({ _id: id, name: id, type: 'text', sort: 0, flags: { [F]: { entries, ...flags } } })
const note = (id: string, pages: Row[], flags: Row = {}): Row => ({ _id: id, name: `笔记${id}`, pages, flags: { [F]: { manual: true, ...flags } } })
const actor = { kind: 'actor', actor: 'kernel0000000001' } as const

function store(block: Row, sight: 'full' | 'limited' = 'full') {
  const b = shallowRef<Row>(block)
  const deps = { raw: computed(() => b.value), readOnly: computed(() => false), allLayers: computed(() => []), scenes: computed(() => (b.value.scenes ?? []) as never[]), write: (fn: (m: unknown) => Row) => { b.value = fn(b.value) }, edit: async () => undefined, kernelFolder: async (o: unknown) => o, kernelJournal: async (d: Row) => d, storeBytes: async () => null, sight: () => sight }
  return { api: useMapNotes(deps as never), b }
}

describe('参考图与附件已在素材库登记里开放', () => {
  it('reference、attachment 是正式用途（选择器、存入页、素材页签都读登记）', () => {
    expect(activeUses().map((u) => u.id)).toEqual(expect.arrayContaining(['reference', 'attachment']))
  })
})

describe('正文里的图片和附件', () => {
  const entries = (): unknown[] => ['见图', imageEntry({ src: png(H1), title: '酒馆外景' }), `合同 ${linkTag('地契.pdf', { kind: 'file', file: `${H2}.pdf` })} 在此`]
  it('图片块和附件药丸都认出来，附件的文件地址是 trpg-asset/…', () => {
    const got = assetsInEntries(entries())
    expect(got).toEqual([
      { src: png(H1), kind: 'image', name: '酒馆外景' },
      { src: pdf(H2), kind: 'attachment', name: '地契.pdf' },
    ])
  })
  it('引用保护 / 随包导出：行内的附件药丸（地址不是整串）也算引用到那个文件', () => {
    const hashes = [...collectAssetHashes({ journal: [note('N', [page('p', entries())])] })].sort()
    expect(hashes).toEqual([H1, H2].sort())
  })
})

describe('对象自己的参考图 / 附件', () => {
  it('人物（没有原生槽）记在 map.relLinks 的 asset 行：加、重复不加、移除只拿掉这一条；读不合格的行跳过', async () => {
    const { api, b } = store({ journal: [], scenes: [], layers: [] })
    await api.addOwnAsset(actor, { src: png(H1), use: 'reference', name: '立绘' })
    await api.addOwnAsset(actor, { src: png(H1), use: 'reference', name: '立绘' })
    await api.addOwnAsset(actor, { src: pdf(H2), use: 'attachment', name: '角色表.pdf', mime: 'application/pdf' })
    expect((b.value.relLinks as Row[]).length).toBe(2)
    expect(api.ownAssets(actor).map((c) => [c.kind, c.name, c.store])).toEqual([['image', '立绘', 'rel'], ['attachment', '角色表.pdf', 'rel']])
    await api.removeOwnAsset(actor, png(H1), 'reference')
    expect(api.ownAssets(actor).map((c) => c.name)).toEqual(['角色表.pdf'])
    expect(readRelLinks([{ holder: actor, type: 'asset', src: 'http://x/a.pdf', use: 'attachment' }, { holder: actor, type: 'asset', src: png(H1), use: 'bogus' }])).toEqual([])
    // 参考图可以是网上的图：地点、地图自己的格子里一直允许，写了说明搬过来也要认
    expect(readRelLinks([{ holder: actor, type: 'asset', src: 'https://x/a.png', use: 'reference' }])).toHaveLength(1)
  })
})

describe('「图片与附件」动态汇总：来源、挂接范围、限知、解除', () => {
  const block = (): Row => ({
    scenes: [], layers: [],
    journal: [
      note('N', [page('p1', [imageEntry({ src: png(H1), title: '甲页图' })]), page('p2', [imageEntry({ src: png(H2), title: '乙页图' })]), page('p3', [imageEntry({ src: png(H3), title: '秘密页图' })], { secret: true })]),
    ],
    noteLinks: [{ holder: actor, note: 'N', page: 'p1' }],
  })
  it('只汇总挂接范围里的页（📄），自己的参考图排在前面且同一文件只算一格（自己的优先）', async () => {
    const { api } = store(block())
    await api.addOwnAsset(actor, { src: png(H1), use: 'reference', name: '我加的' })
    const cells = api.assetSummary(actor)
    expect(cells.map((c) => [c.origin, c.name])).toEqual([['own', '我加的']])
    const { api: api2 } = store(block())
    expect(api2.assetSummary(actor).map((c) => [c.origin, c.name, c.at?.page])).toEqual([['note', '甲页图', 'p1']]) // 乙页没挂，不在
  })
  it('整篇挂接：全部可见页；限知时秘密页的图不出现', () => {
    const b = block(); b.noteLinks = [{ holder: actor, note: 'N' }]
    expect(store(b, 'full').api.assetSummary(actor).map((c) => c.name).sort()).toEqual(['乙页图', '甲页图', '秘密页图'].sort())
    expect(store(b, 'limited').api.assetSummary(actor).map((c) => c.name).sort()).toEqual(['乙页图', '甲页图'].sort())
  })
  it('解除挂接后 📄 的东西自动消失；「加入参考图」才留下自己的一条（文件按哈希共用，不复制）', async () => {
    const { api } = store(block())
    expect(api.assetSummary(actor)).toHaveLength(1)
    api.attachScope(actor, 'N', null)
    expect(api.assetSummary(actor)).toHaveLength(0)
    await api.addOwnAsset(actor, { src: png(H1), use: 'reference', name: '甲页图' })
    expect(api.assetSummary(actor).map((c) => [c.origin, c.src])).toEqual([['own', png(H1)]])
  })
})

describe('随包导出：对象的参考图 / 附件行跟着图走', () => {
  it('图块的 asset 行属于那张图，docsOfMap 带上；整行里的文件哈希被收集', () => {
    const holder = { kind: 'embedded', scene: 'S', field: 'tiles', id: 't1' }
    const b: Row = { scenes: [{ _id: 'S', name: '图', flags: { [F]: {} } }], layers: [], journal: [], sources: [], relLinks: [{ holder, type: 'asset', src: png(H1), use: 'reference' }, { holder: { kind: 'embedded', scene: 'OTHER', field: 'tiles', id: 'x' }, type: 'asset', src: png(H2), use: 'reference' }] }
    const d = docsOfMap(b, 'S')!
    expect(d.links?.rels).toHaveLength(1)
    expect([...collectAssetHashes(d)]).toEqual([H1])
  })
})
