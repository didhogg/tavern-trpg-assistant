// 点正文里作者的 {@book}、{@quickref}：打开阅读器，停在写着的那一章、那一节。编号照作者 URL_TO_HASH_BUILDER 的写法手写。
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { EntryLinks } from '../../src/library/entry-links'

const opened = vi.fn(), told = vi.fn()
vi.mock('../../src/ui/libview/open', () => ({ openReader: opened, openEntry: vi.fn() }))
vi.mock('../../src/stores/toast', () => ({ useToastStore: () => ({ push: (_k: string, m: string) => told(m) }) }))
vi.mock('../../src/stores/map', () => ({ useMapStore: () => ({}) }))
vi.mock('../../src/stores/libview', () => ({ useLibViewStore: () => ({ campaignLib: { codeSet: 'cn' } }) }))
vi.mock('../../src/stores/library-dice', () => ({ useLibraryDiceStore: () => ({}) }))
vi.mock('../../src/ui/map-next/notes/open', () => ({ openNote: vi.fn() }))
vi.mock('../../src/ui/map-next/notes/open-target', () => ({ infoOfPill: () => null, openTarget: vi.fn(), parseAreaKey: () => null }))
// 作者的程序交回来的：速查 = bookref-quick,章,节名,同名第几个
const META: Record<string, object> = {
  '困难地形||3': { tag: '@quickref', name: '困难地形', displayText: '困难地形', source: 'PHB', page: 'quickreference.html', hash: `bookref-quick,3,${encodeURIComponent('困难地形')}`, props: [] },
  '躲藏||2|1|藏起来': { tag: '@quickref', name: '躲藏', displayText: '藏起来', source: 'PHB', page: 'quickreference.html', hash: `bookref-quick,2,${encodeURIComponent('躲藏')},1`, props: [] },
}
const lib = { currentView: async () => ({ revision: 1 }), frameOf: async () => ({ call: async (_f: string, _t: string, text: string) => META[text] ?? null }) }
const links = new EntryLinks(lib as never, { list: async () => [{ id: 'bookref-quick', name: '规则速查' }, { id: 'bookref-dmscreen', name: '城主帷幕' }] } as never)
vi.mock('../../src/stores/app', () => ({ useAppStore: () => ({ svc: () => ({ backend: { library: { links, service: { generation: 1, frameOf: lib.frameOf } } } }) }) }))
const { useOpenLink } = await import('../../src/ui/map-next/notes/open-link')

describe('点规则速查的链接', () => {
  beforeEach(() => { opened.mockClear(); told.mockClear() })
  it('停在那一章那一节', async () => { await useOpenLink(() => undefined)('{@quickref 困难地形||3}'); expect(told).not.toHaveBeenCalled(); expect(opened).toHaveBeenCalledWith({ set: 'cn-official', prop: 'document', id: 'bookref-quick', name: '困难地形', part: { chapter: 3, section: '困难地形' } }) })
  it('同名的第二节停在第二个，不把号码当成节名', async () => { await useOpenLink(() => undefined)('{@quickref 躲藏||2|1|藏起来}'); expect(opened).toHaveBeenCalledWith({ set: 'cn-official', prop: 'document', id: 'bookref-quick', name: '藏起来', part: { chapter: 2, section: '躲藏', ixNamedSection: 1 } }) })
})
