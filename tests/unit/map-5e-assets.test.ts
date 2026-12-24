// P8-5E R2：素材库接入（reference / attachment）——正文图片与附件、对象的参考图与附件、动态汇总（标来源）、随包导出、引用保护。
import { describe, expect, it } from 'vitest'
import { collectAssetHashes } from '../../src/core/files/assets'
import { linkTag } from '../../src/core/map/note-tags'
import { readRelLinks } from '../../src/core/map/note-links'
import { docsOfMap } from '../../src/core/map/library/docs'
import { imageEntry } from '../../src/core/map/ref-images'
import { activeUses } from '../../src/core/assets/registry/uses'

type Row = Record<string, unknown>
const F = 'trpg-assistant'
const H1 = 'a'.repeat(64), H2 = 'b'.repeat(64)
const png = (h: string): string => `trpg-asset/${h}.png`
const page = (id: string, entries: unknown[], flags: Row = {}): Row => ({ _id: id, name: id, type: 'text', sort: 0, flags: { [F]: { entries, ...flags } } })
const note = (id: string, pages: Row[], flags: Row = {}): Row => ({ _id: id, name: `笔记${id}`, pages, flags: { [F]: { manual: true, ...flags } } })
const actor = { kind: 'actor', actor: 'kernel0000000001' } as const

describe('参考图与附件已在素材库登记里开放', () => {
  it('reference、attachment 是正式用途（选择器、存入页、素材页签都读登记）', () => {
    expect(activeUses().map((u) => u.id)).toEqual(expect.arrayContaining(['reference', 'attachment']))
  })
})

describe('正文里的图片和附件', () => {
  const entries = (): unknown[] => ['见图', imageEntry({ src: png(H1), title: '酒馆外景' }), `合同 ${linkTag('地契.pdf', { kind: 'file', file: `${H2}.pdf` })} 在此`]
  it('引用保护 / 随包导出：行内的附件药丸（地址不是整串）也算引用到那个文件', () => {
    const hashes = [...collectAssetHashes({ journal: [note('N', [page('p', entries())])] })].sort()
    expect(hashes).toEqual([H1, H2].sort())
  })
})

it('对象的参考图、附件那一行：读不合格的跳过；参考图可以是网上的图', () => {
  expect(readRelLinks([{ holder: actor, type: 'asset', src: 'http://x/a.pdf', use: 'attachment' }, { holder: actor, type: 'asset', src: png(H1), use: 'bogus' }])).toEqual([])
  expect(readRelLinks([{ holder: actor, type: 'asset', src: 'https://x/a.png', use: 'reference' }])).toHaveLength(1)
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
