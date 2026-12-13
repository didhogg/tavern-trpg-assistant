// 中文库里用英文名写的链接（tavern-map / FVTT / 英文冒险导入的正文、老笔记）：按编号找不到时经作者配对表换成中文那一条（驾驶员 12-14：笔记里「狗头人」点开说库里没有）。
import { describe, expect, it, vi } from 'vitest'
import { EntryLinks } from '../../../src/library/entry-links'
import type { LibraryService } from '../../../src/library/service'
import type { DocumentStore } from '../../../src/library/documents'
import type { TagMeta } from '../../../src/library/runtime/frame/tag-commands'

const meta = (hash: string) => ({ tag: '@race', name: 'Kobold', displayText: '狗头人', source: 'MPMM', page: 'races.html', hash, props: ['race'] }) as unknown as TagMeta
const view = {} as never

describe('英文名链接在中文库里经配对表找到', () => {
  it('本语言找不到 → 问配对语言（en-official）的同编号 → 换成中文编号再找', async () => {
    const otherLang = vi.fn(async (ref: { set: string; prop: string; hash: string }) => (ref.hash === 'kobold_mpmm' ? { status: 'found', refs: [{ set: 'cn-official', prop: 'race', hash: '%e7%8b%97%e5%a4%b4%e4%ba%ba_mpmm' }] } : { status: 'none', refs: [] }))
    const links = new EntryLinks({} as LibraryService, {} as DocumentStore, otherLang)
    vi.spyOn(links, 'locate').mockImplementation(async (_c, prop, hash) => (hash === '%e7%8b%97%e5%a4%b4%e4%ba%ba_mpmm' ? { kind: 'entry', set: 'cn-official', prop, hash, source: 'MPMM', id: null } : null))
    const r = await links.resolveMeta('cn', meta('kobold_mpmm'), view)
    expect(otherLang).toHaveBeenCalledWith({ set: 'en-official', prop: 'race', hash: 'kobold_mpmm' })
    expect(r.located).toMatchObject({ set: 'cn-official', hash: '%e7%8b%97%e5%a4%b4%e4%ba%ba_mpmm' })
  })

  it('本语言找得到就不问配对表；配对表也没有 = 照旧是缺的链接', async () => {
    const otherLang = vi.fn(async () => ({ status: 'none', refs: [] }))
    const links = new EntryLinks({} as LibraryService, {} as DocumentStore, otherLang)
    const spy = vi.spyOn(links, 'locate').mockImplementation(async (_c, prop, hash) => (hash === 'x_mm' ? { kind: 'entry', set: 'cn-official', prop, hash, source: 'MM', id: null } : null))
    expect((await links.resolveMeta('cn', meta('x_mm'), view)).located).toBeTruthy()
    expect(otherLang).not.toHaveBeenCalled()
    spy.mockResolvedValue(null)
    expect((await links.resolveMeta('cn', meta('nothing_mm'), view)).located).toBeNull()
  })
})
