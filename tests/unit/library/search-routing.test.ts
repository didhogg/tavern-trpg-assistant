import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { DocumentStore, documentsOfFile } from '../../../src/library/documents'
import { EntryLinks, parseDocumentHash, type CorpusIndex } from '../../../src/library/entry-links'
import { LibraryDatabase } from '../../../src/library/db'
import type { LibraryService } from '../../../src/library/service'
import { routeHit, scopedSearch, type SearchDeps } from '../../../src/library/scoped-search'
import { commitOf, getSource } from '../../../src/library/sources'
import type { LibraryView } from '../../../src/library/revision'

const quickFile = JSON.stringify({
  reference: { 'bookref-quick': { name: 'Quick Reference', id: 'bookref-quick', contents: [{ name: '第一章' }] } },
  data: { 'bookref-quick': [{ type: 'section', name: '第一章', entries: ['x'] }] },
})
// 城主屏文件里也带了速查（作者的真实情况）：同编号只取第一份
const dmFile = JSON.stringify({
  reference: { 'bookref-quick': { name: '重复的速查', id: 'bookref-quick', contents: [] }, 'bookref-dmscreen': { name: 'DM Reference', id: 'bookref-dmscreen', contents: [] } },
  data: { 'bookref-quick': [], 'bookref-dmscreen': [{ type: 'section', name: '城主', entries: [] }] },
})

const corpus: CorpusIndex = new Map([['book', new Map([['phb', [{ id: 'PHB', source: 'PHB' }]]])], ['adventure', new Map([['lmop', [{ id: 'LMoP', source: 'LMoP' }]]])]])
const hit = (prop: string | null, u: string, s = 'PHB') => ({ prop: prop as string, doc: { u, s } })

describe('routeHit：按命中种类分流', () => {
  it('普通条目走条目', () => {
    expect(routeHit(hit('spell', 'fireball_phb'), corpus, ['bookref-quick'])).toEqual({ target: { kind: 'entry' }, hash: 'fireball_phb' })
  })
  it('书与冒险走全文，带本的编号与来源（编号不分大小写对）', () => {
    expect(routeHit(hit('book', 'phb'), corpus, [])?.target).toEqual({ kind: 'corpus', prop: 'book', id: 'PHB', source: 'PHB', set: null })
    expect(routeHit(hit('adventure', 'LMoP', 'LMoP'), corpus, [])?.target).toMatchObject({ kind: 'corpus', id: 'LMoP' })
  })
  it('书目里找不到的书 / 冒险（例如自制里的）不交给界面', () => {
    expect(routeHit(hit('book', 'homebrew-book'), corpus, [])).toBeNull()
  })
  it('文档按文档编号认，拆出章节序号与小节名；类别为空也能认', () => {
    const r = routeHit(hit(null, 'bookref-quick,4,%e8%b7%b3%e8%b7%83'), corpus, ['bookref-quick'])
    expect(r?.target).toEqual({ kind: 'document', id: 'bookref-quick', chapter: 4, header: '跳跃' })
  })
  it('同名的第二节：第几个单独拆出来，不拼进节名；节名里自己的逗号还在', () => {
    expect(parseDocumentHash('bookref-quick,2,%e8%ba%b2%e8%97%8f,1', ['bookref-quick'])).toEqual({ id: 'bookref-quick', chapter: 2, header: '躲藏', index: 1 })
    expect(parseDocumentHash('bookref-quick,3,cover', ['bookref-quick'])).toEqual({ id: 'bookref-quick', chapter: 3, header: 'cover' })
    expect(parseDocumentHash('bookref-quick,3,arms%2C%20armor', ['bookref-quick'])).toEqual({ id: 'bookref-quick', chapter: 3, header: 'arms, armor' })
  })
  it('既不是文档也没有类别的命中（作者的页面类）不交给界面', () => {
    expect(routeHit(hit(null, 'pages-something'), corpus, ['bookref-quick'])).toBeNull()
  })
  it('文档编号只认整段（bookref-quickly 不是 bookref-quick）', () => {
    expect(parseDocumentHash('bookref-quickly,1,x', ['bookref-quick'])).toBeNull()
  })
})

let db: LibraryDatabase
const official = getSource('cn-official')
const view = {
  id: 'test-view',
  officialState: async () => ({ status: 'installed', commit: 'c', sources: null, books: null, adventures: null }),
  brewState: async (id: string) => id === 'cn-brew' ? { packs: [] } : null,
  derivedGet: async (key: string) => db.derived.get(key),
  derivedPut: async (key: string, fingerprint: string, value: unknown) => { await db.derived.put({ key, fingerprint, value, savedAt: Date.now() }) },
  filePaths: async (source: { id: string }) => (await db.files.where('source').equals(source.id).primaryKeys()).map(([, path]) => path),
  fileGet: async (source: { id: string }, path: string) => { const rec = await db.files.get([source.id, path]); return rec && rec.commit === commitOf(official) ? { text: rec.text, gitSha: rec.gitSha, size: rec.size, commit: rec.commit } : null },
  commitOf: async () => commitOf(official), installedAdventures: async () => null,
} as unknown as LibraryView
async function seedFile(path: string, text: string, commit = commitOf(official)): Promise<void> {
  await db.files.put({ source: official.id, path, commit, text, gitSha: 'x', size: text.length, savedAt: 0 })
}
beforeEach(async () => { db = new LibraryDatabase(`test-docs-${Math.random()}`) })
afterEach(async () => { await db.delete() })

describe('DocumentStore：文档类数据原样读下载好的文件', () => {
  it('文件格式不对不报错，只是没有文档', () => {
    expect(documentsOfFile('x.json', 'not json')).toEqual([])
    expect(documentsOfFile('x.json', '{"reference":{"a":{"name":"A"}},"data":{}}')).toEqual([])
  })

  it('按文件名规则找（不手抄名单）；-index 目录文件不算；同编号取文件名排在前的那份', async () => {
    await seedFile('data/generated/bookref-quick.json', quickFile)
    await seedFile('data/generated/bookref-dmscreen.json', dmFile)
    await seedFile('data/generated/bookref-dmscreen-index.json', '{"reference":{"bad":{"name":"不该出现"}},"data":{"bad":[]}}')
    await seedFile('data/spells/spells-phb.json', '{}')
    const heads = await new DocumentStore(db).list(official)
    expect(heads.map((h) => h.id).sort()).toEqual(['bookref-dmscreen', 'bookref-quick'])
    // bookref-dmscreen.json 排在 bookref-quick.json 前面，所以重复的速查取它那份
    expect(heads.find((h) => h.id === 'bookref-quick')?.file).toBe('data/generated/bookref-dmscreen.json')
  })

  it('旧安装（没存过文档、文件已下载）第一次读就现建；全文原样', async () => {
    await seedFile('data/generated/bookref-quick.json', quickFile)
    const store = new DocumentStore(db)
    const body = await store.get(official, 'bookref-quick')
    expect(body.head.name).toBe('Quick Reference')
    expect(body.data).toEqual([{ type: 'section', name: '第一章', entries: ['x'] }])
    expect(await db.derived.get(`docs:${official.id}`)).toBeTruthy()
  })

  it('别的版本的文件不算（提交号对不上）', async () => {
    await seedFile('data/generated/bookref-quick.json', quickFile, 'oldcommit')
    expect(await new DocumentStore(db).list(official)).toEqual([])
  })

  it('没有这份文档就说明是哪份', async () => {
    await expect(new DocumentStore(db).get(official, 'nope')).rejects.toThrow(/nope/)
  })

  it('没指明版本：读当前这一版下面存的，不去旧位置找', async () => {
    const kept = new Map<string, { fingerprint: string; value: unknown }>(), text = quickFile
    const view = { id: 'rev-1', commitOf: async () => 'c1', filePaths: async () => ['data/generated/bookref-quick.json'], fileGet: async () => ({ text }), derivedGet: async (k: string) => kept.get(k), derivedPut: async (k: string, fingerprint: string, value: unknown) => { kept.set(k, { fingerprint, value }) } } as unknown as LibraryView
    expect((await new DocumentStore(db, async () => view).get(official, 'bookref-quick')).head.name).toBe('Quick Reference')
    await expect(new DocumentStore(db).get(official, 'bookref-quick')).rejects.toThrow(/没有这份文档/)
  })

  it('clear 之后缓存清空', async () => {
    await seedFile('data/generated/bookref-quick.json', quickFile)
    const store = new DocumentStore(db)
    await store.list(official)
    await store.clear(official)
    expect(await db.derived.get(`docs:${official.id}`)).toBeUndefined()
  })
})

// 假的库服务：只回答 locate / 搜索路由要用的这几件事
function fakeLib(stored: Record<string, { item: unknown; source: string | null }>, search: Array<{ prop: string; doc: Record<string, unknown>; score: number }>, brewCorpora: Record<string, unknown> = {}): LibraryService {
  const frame = {
    call: async (fn: string) => (fn === 'loaders'
      ? [{ props: ['book', 'bookData'], page: 'book.html', kind: 'corpus', index: 'books.json' }, { props: ['adventure', 'adventureData'], page: 'adventure.html', kind: 'corpus', index: 'adventures.json' }]
      : fn === 'corpusList' ? [{ id: 'PHB', source: 'PHB', hash: 'phb' }] : []),
  }
  return {
    currentView: async () => view,
    frameOf: async () => frame,
    storedItem: async (set: string, prop: string, hash: string) => stored[`${set}|${prop}|${hash}`] ?? null,
    // 和 storedItem 同一份数据的整类解析结果（locateMany 按类别一次查）
    parsed: async (set: string, prop: string) => {
      const rows = Object.entries(stored).filter(([k]) => k.startsWith(`${set}|${prop}|`))
      return { items: rows.map(([, v]) => v.item), hashes: rows.map(([k]) => k.split('|')[2]), sources: rows.map(([, v]) => v.source) }
    },
    search: async () => search,
    brewCorpora: async (set: string) => brewCorpora[set] ?? {},
  } as unknown as LibraryService
}

describe('EntryLinks.locate：按（类别、编号）找所在包', () => {
  it('官方优先；官方没有再找自制；书 / 文档走各自的路', async () => {
    await seedFile('data/generated/bookref-quick.json', quickFile)
    const lib = fakeLib({ 'cn-brew|spell|mine_x': { item: {}, source: 'MyBrew' }, 'cn-official|spell|a_phb': { item: {}, source: 'PHB' } }, [])
    const links = new EntryLinks(lib, new DocumentStore(db))
    expect(await links.locate('cn', 'spell', 'a_phb')).toMatchObject({ kind: 'entry', set: 'cn-official', source: 'PHB' })
    expect(await links.locate('cn', 'spell', 'mine_x')).toMatchObject({ kind: 'entry', set: 'cn-brew', source: 'MyBrew' })
    expect(await links.locate('cn', 'spell', 'nope')).toBeNull()
    expect(await links.locate('cn', 'book', 'PHB')).toMatchObject({ kind: 'corpus', set: 'cn-official', id: 'PHB' })
    expect(await links.locate('cn', 'document', 'bookref-quick,4,x')).toMatchObject({ kind: 'document', set: 'cn-official', id: 'bookref-quick' })
  })
})

describe('EntryLinks.locateMany：一批一起定位（P7-6）', () => {
  it('和逐条 locate 结果完全相同（官方、自制、找不到、书、文档）', async () => {
    await seedFile('data/generated/bookref-quick.json', quickFile)
    const lib = fakeLib({ 'cn-brew|spell|mine_x': { item: {}, source: 'MyBrew' }, 'cn-official|spell|a_phb': { item: {}, source: 'PHB' } }, [])
    const links = new EntryLinks(lib, new DocumentStore(db))
    const items = [['spell', 'a_phb'], ['spell', 'mine_x'], ['spell', 'nope'], ['book', 'PHB'], ['document', 'bookref-quick,4,x']].map(([prop, hash]) => ({ prop, hash }))
    const one = []
    for (const it of items) one.push(await links.locate('cn', it.prop, it.hash))
    expect(await links.locateMany('cn', items)).toEqual(one)
  })
})

describe('scopedSearch：命中的包不再靠猜（B-01）', () => {
  it('书的命中指向官方包（不是自制包）；文档带 target；点不开的页面类被丢掉', async () => {
    await seedFile('data/generated/bookref-quick.json', quickFile)
    const lib = fakeLib({ 'cn-official|spell|fireball_phb': { item: {}, source: 'PHB' } }, [
      { score: 3, prop: 'spell', doc: { u: 'fireball_phb', s: 'PHB' } },
      { score: 2, prop: 'book', doc: { u: 'phb', s: 'PHB' } },
      { score: 1, prop: null as unknown as string, doc: { u: 'bookref-quick,4,%e8%b7%b3%e8%b7%83', s: 'PHB' } },
      { score: 1, prop: null as unknown as string, doc: { u: 'some-tool-page', s: 'PHB' } },
    ])
    const deps: SearchDeps = {
      lib, links: new EntryLinks(lib, new DocumentStore(db)), sets: [official, getSource('cn-brew')], view,
      installed: async (s) => s.kind === 'official', readable: async (s) => s.kind === 'official', assignments: async () => new Map(), houseUnits: async () => new Set(),
      viewFor: async () => ({ visible: true, reason: 'scope', membership: { assignment: null, basis: 'author' } as never }),
    }
    const out = await scopedSearch(deps, { rule: 'dnd5e2014', codeSet: 'cn', scopes: [], include: [], exclude: [], choices: {} }, '玩家')
    expect(out.map((r) => [r.ref.set, r.ref.prop, r.target.kind])).toEqual([['cn-official', 'spell', 'entry'], ['cn-official', 'book', 'corpus'], ['cn-official', 'document', 'document']])
    expect(out[2].target).toMatchObject({ id: 'bookref-quick', chapter: 4, header: '跳跃' })
  })
})

describe('EntryLinks.resolveTag：标签 → 条目（B-04）', () => {
  function libWithTag(meta: unknown, stored: Record<string, { item: unknown; source: string | null }> = {}): LibraryService {
    const base = fakeLib(stored, [])
    const frame = { call: async (fn: string) => (fn === 'tagMeta' ? meta : fn === 'loaders' ? [] : []) }
    return { ...base, frameOf: async () => frame } as unknown as LibraryService
  }

  it('作者给的每个类别候选都试，找到就交；找不到 located 为 null', async () => {
    // 职业页对应职业与子职业两个类别：编号是子职业的写法，所以第二个候选才找到
    const lib = libWithTag({ tag: '@subclass', name: '炼金师', displayText: '炼金师', source: 'TCE', page: 'classes.html', hash: 'a_tce,state:sub_b_tce=b1', props: ['class', 'subclass'] }, { 'cn-official|subclass|a_tce,state:sub_b_tce=b1': { item: {}, source: 'TCE' } })
    const links = new EntryLinks(lib, new DocumentStore(db))
    expect((await links.resolveTag('cn', '@subclass', 'x'))?.located).toMatchObject({ prop: 'subclass', set: 'cn-official' })
    const none = await new EntryLinks(libWithTag({ tag: '@spell', name: 'x', displayText: 'x', source: 'PHB', page: 'spells.html', hash: 'x_phb', props: ['spell'] }), new DocumentStore(db)).resolveTag('cn', '@spell', 'x|PHB')
    expect(none).toMatchObject({ name: 'x', located: null })
  })

  it('速查标签的编号是文档编号：不用类别，按文档认', async () => {
    await seedFile('data/generated/bookref-quick.json', quickFile)
    const lib = libWithTag({ tag: '@quickref', name: '跳跃', displayText: '跳跃', source: 'PHB', page: 'quickreference.html', hash: 'bookref-quick,4,%e8%b7%b3%e8%b7%83', props: ['reference', 'referenceData'] })
    const r = await new EntryLinks(lib, new DocumentStore(db)).resolveTag('cn', '@quickref', '跳跃|PHB|4')
    expect(r?.located).toMatchObject({ kind: 'document', id: 'bookref-quick' })
  })

  it('作者不认识的标签（骰子标签等）返回 null', async () => {
    expect(await new EntryLinks(libWithTag(null), new DocumentStore(db)).resolveTag('cn', '@dice', '1d6')).toBeNull()
  })
})

describe('B-29 自制里的书和冒险并进同一张目录', () => {
  it('locate / 搜索路由认得自制的书：set 是自制数据集，读全文用它', async () => {
    const lib = fakeLib({}, [{ score: 2, prop: 'book', doc: { u: 'mybook_x', s: 'X' } }], { 'cn-brew': { book: [{ id: 'MyBook', name: '我的书', source: 'X', hash: 'mybook_x' }] } })
    const links = new EntryLinks(lib, new DocumentStore(db))
    expect(await links.locate('cn', 'book', 'mybook_x')).toMatchObject({ kind: 'corpus', set: 'cn-brew', id: 'MyBook', source: 'X' })
    expect(await links.locate('cn', 'book', 'PHB')).toMatchObject({ set: 'cn-official' }) // 官方的照旧
    const corpus = await links.corpusIndex('cn')
    expect(routeHit({ prop: 'book', doc: { u: 'mybook_x' } }, corpus, [])?.target).toEqual({ kind: 'corpus', prop: 'book', id: 'MyBook', source: 'X', set: 'cn-brew' })
  })
})
