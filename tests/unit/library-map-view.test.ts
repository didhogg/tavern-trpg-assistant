// P8-3 2B：库地图的列表行（library/map-view.ts）与体系登记（rules/system-modules.ts 的资料库来源）。
import { describe, expect, it } from 'vitest'
import { chapterCell, listingOf, listingState, matchRows, nameOfMap, playerCell, regionsCell, rowsOfCorpus, sortRows, stateText, statusLabel, type CorpusOutcome } from '../../src/library/map-view'
import type { CorpusMapsState, LibraryMap } from '../../src/library/maps'
import { libraryHasMaps, mapLibraryTab } from '../../src/rules/system-modules'

const mk = (map: string, o: Partial<LibraryMap> = {}): LibraryMap => ({
  ref: { set: 'cn', prop: 'adventure', corpus: 'HBTD', map }, key: `cn|adventure|HBTD|${map}`, id: map.startsWith('href:') ? null : map, imageType: 'map', title: null,
  chapters: [{ ix: 1, name: '第一章' }], href: { type: 'internal', path: `adventure/HBTD/${map.replace('href:', '')}.webp` }, urls: [], thumbnail: [], width: 100, height: 100,
  grid: null, regions: [], parent: null, parentKey: null, credit: null, page: null, hash: null, raw: {}, ...o,
})
const ok = (maps: LibraryMap[], name = '凡德尔与下方'): CorpusMapsState => ({ state: 'ok', head: { id: 'HBTD', name, source: 'HBTD', parentSource: null }, maps })

describe('显示名（不拿序号冒充）', () => {
  it('作者标题优先；没有 = 图片文件名；再没有 = 章节名 · 地图', () => {
    expect(nameOfMap(mk('a', { title: '波涛回声洞穴' }))).toBe('波涛回声洞穴')
    expect(nameOfMap(mk('04-wave-echo'))).toBe('04-wave-echo')
    expect(nameOfMap(mk('x', { href: null as never, chapters: [{ ix: 3, name: '碎石镇' }] }))).toBe('碎石镇 · 地图')
  })
})

describe('列表行', () => {
  it('玩家版并入指向它的主图（合算 1 行）；找不到主图的玩家版单独成行', () => {
    const rows = rowsOfCorpus(ok([
      mk('m1', { title: '洞穴' }),
      mk('p1', { imageType: 'mapPlayer', parentKey: 'm1' }),
      mk('p9', { imageType: 'mapPlayer', parentKey: 'ghost', title: '孤儿' }),
      mk('m2'),
    ]))
    expect(rows.map((r) => r.map.ref.map)).toEqual(['m1', 'p9', 'm2'])
    expect(rows[0]!.players.map((p) => p.ref.map)).toEqual(['p1'])
    expect(playerCell(rows[0]!)).toBe('有')
    expect(rows[1]!.orphanPlayer).toBe(true)
    expect(playerCell(rows[1]!)).toBe('独立')
    expect(playerCell(rows[2]!)).toBe('—')
  })
  it('同一张图出现在多个章节：章节列写第一处并附 +N，悬停给全部', () => {
    const r = rowsOfCorpus(ok([mk('m', { chapters: [{ ix: 1, name: '哥布林箭头' }, { ix: 2, name: '凡达林' }] })]))[0]!
    expect(chapterCell(r)).toBe('哥布林箭头 +1')
    expect(r.chapterAll).toBe('哥布林箭头、凡达林')
    expect(regionsCell(r)).toBe('—')
    expect(regionsCell({ ...r, regions: 5 })).toBe('5 区块')
  })
  it('没装 / 没解析 / 读取失败 / 确无地图的本没有行', () => {
    for (const state of ['not-installed', 'not-parsed', 'failed', 'set-missing'] as const) expect(rowsOfCorpus({ state, message: 'x', maps: [] })).toEqual([])
    expect(rowsOfCorpus({ state: 'no-maps', head: { id: 'a', name: 'a', source: 'a', parentSource: null }, maps: [] })).toEqual([])
  })
})

describe('排序与搜索', () => {
  const rows = rowsOfCorpus(ok([mk('b', { title: '乙', chapters: [{ ix: 4, name: '四' }] }), mk('a', { title: '甲', chapters: [{ ix: 2, name: '二' }] }), mk('c', { title: '丙', chapters: [{ ix: 2, name: '二' }] })]))
  it('默认章节升序、同章按目录先后', () => { expect(sortRows(rows, null, 'asc').map((r) => r.name)).toEqual(['甲', '丙', '乙']) })
  it('章节降序 / 名称排序', () => {
    expect(sortRows(rows, 'chapter', 'desc').map((r) => r.name)).toEqual(['乙', '丙', '甲'])
    expect(sortRows(rows, 'name', 'asc').map((r) => r.name)).toEqual([...rows.map((r) => r.name)].sort((x, y) => x.localeCompare(y, 'zh-Hans-CN')))
  })
  it('搜索看名字、章节、书名；空词 = 全部', () => {
    expect(matchRows(rows, '').length).toBe(3)
    expect(matchRows(rows, ' 甲 ').map((r) => r.name)).toEqual(['甲'])
    expect(matchRows(rows, '凡德尔').length).toBe(3)
    expect(matchRows(rows, '没有这个').length).toBe(0)
  })
})

describe('状态列', () => {
  it('使用维度 + 已缓存次标；本战役已用优先', () => {
    expect(statusLabel([], false)).toBe('未导入')
    expect(statusLabel([], true)).toBe('未导入 · 已缓存')
    expect(statusLabel([{ where: 'shelf' }], false)).toBe('地图库已存')
    expect(statusLabel([{ where: 'shelf' }, { where: 'campaign' }], true)).toBe('本战役已用 · 已缓存')
  })
})

describe('多本汇总（一本坏了不吞别的）', () => {
  const good: CorpusOutcome = { prop: 'adventure', corpus: 'HBTD', name: '凡德尔', state: ok([mk('m')]) }
  const bad: CorpusOutcome = { prop: 'book', corpus: 'PHB', name: '玩家手册', state: { state: 'not-parsed', message: '没解析', maps: [] } }
  const none: CorpusOutcome = { prop: 'book', corpus: 'ABH', name: 'ABH', state: { state: 'no-maps', head: { id: 'ABH', name: 'ABH', source: 'ABH', parentSource: null }, maps: [] } }
  it('可读的照常列，坏的本记在 problems；确无地图不算问题', () => {
    const l = listingOf([good, bad, none])
    expect(l.rows.length).toBe(1)
    expect(l.problems.map((p) => p.corpus)).toEqual(['PHB'])
    expect(listingState(l)).toEqual({ kind: 'rows' })
  })
  it('全部确无地图 = none；全部读不出 = broken；没算完 = loading（不显假 0）', () => {
    expect(listingState(listingOf([none]))).toEqual({ kind: 'none' })
    expect(listingState(listingOf([bad])).kind).toBe('broken')
    expect(listingState(listingOf([], 3))).toEqual({ kind: 'loading' })
  })
})

describe('.lib-state 文案', () => {
  it('六类各有各的动作，failed 用后端原因', () => {
    expect(stateText('set-missing').action).toBe('download')
    expect(stateText('not-installed').action).toBe('download')
    expect(stateText('not-parsed').action).toBe('reinstall')
    expect(stateText('failed', '作者程序没有加载器').body).toBe('作者程序没有加载器')
    expect(stateText('failed', '').action).toBe('retry')
    expect(stateText('no-maps').action).toBeNull()
  })
})

describe('体系登记：资料库来源', () => {
  it('5etools 格式有地图来源；别的格式 / 没格式没有', () => {
    expect(libraryHasMaps('5etools')).toBe(true)
    expect(libraryHasMaps('other')).toBe(false)
    expect(libraryHasMaps(null)).toBe(false)
  })
  it('页签④：登记了体系且格式对 = 有；非适用体系完全没有', () => {
    expect(mapLibraryTab('dnd5e', '5etools')).toBe(true)
    expect(mapLibraryTab('dnd5e', 'other')).toBe(false)
    expect(mapLibraryTab('pf2e', '5etools')).toBe(false)
    expect(mapLibraryTab(null, '5etools')).toBe(false)
  })
})

describe('体系登记不许漏（DND 5e）', () => {
  it('读取器登记里标了体系的格式，都在这个体系自己的地图来源里列出；体系列出的读取器都真有', async () => {
    const { READERS } = await import('../../src/core/map/sources/registry')
    const { mapSystemFamilies, systemMapReaders } = await import('../../src/rules/system-modules')
    const tagged = READERS.filter((r) => r.system)
    for (const r of tagged) expect(systemMapReaders(r.system!), `${r.id} 没在 ${r.system} 的 mapSources.dataReaders 里登记`).toContain(r.id)
    for (const family of mapSystemFamilies()) for (const id of systemMapReaders(family)) expect(READERS.find((r) => r.id === id)?.system, `${family} 列的读取器 ${id} 没有标 system`).toBe(family)
    expect(tagged.map((r) => r.id)).toContain('5etools-maps')
  })
})

describe('页签④空态（设计 D16-E 六类分开）', async () => {
  const { emptyStateOf, listingOf } = await import('../../src/library/map-view')
  const { familyHasLibraryMaps } = await import('../../src/rules/system-modules')
  const head = { id: 'X', name: 'X', source: 'X', parentSource: null }
  const outcome = (state: Record<string, unknown>) => ({ prop: 'adventure' as const, corpus: 'X', name: 'X', state: state as never })
  it('整套资料没装 → set-missing（优先于别的）', () => { expect(emptyStateOf(listingOf([]), true)?.state).toBe('set-missing') })
  it('一本都没装 → not-installed；装了确无地图 → no-maps', () => {
    expect(emptyStateOf(listingOf([]), false)?.state).toBe('not-installed')
    expect(emptyStateOf(listingOf([outcome({ state: 'no-maps', head, maps: [] })]), false)?.state).toBe('no-maps')
  })
  it('未解析 / 未下载 / 读取失败各自分开，失败带原因', () => {
    expect(emptyStateOf(listingOf([outcome({ state: 'not-parsed', message: 'm', maps: [] })]), false)?.state).toBe('not-parsed')
    expect(emptyStateOf(listingOf([outcome({ state: 'not-installed', message: 'm', maps: [] })]), false)?.state).toBe('not-installed')
    expect(emptyStateOf(listingOf([outcome({ state: 'failed', message: '坏了', maps: [] })]), false)).toEqual({ state: 'failed', message: '坏了' })
  })
  it('有图 = 没有空态；页签④按体系登记：dnd5e 有、别的体系没有', () => {
    expect(emptyStateOf(listingOf([outcome({ state: 'ok', head, maps: [{ imageType: 'map', ref: {}, chapters: [], regions: [], key: 'k' }] })]), false)).toBeNull()
    expect(familyHasLibraryMaps('dnd5e')).toBe(true)
    expect(familyHasLibraryMaps('coc7')).toBe(false)
    expect(familyHasLibraryMaps(null)).toBe(false)
  })
})
