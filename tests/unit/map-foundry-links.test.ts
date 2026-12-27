// @vitest-environment node
/* eslint-disable @typescript-eslint/no-explicit-any -- 原件原样读，不套类型 */
// 单元 3 · A：两棵树、引用、去重、选图三态。
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { analyzeFoundry, selectDocuments, selectedOriginals, type FoundryPackage, type TreeNode } from '../../src/core/map/content/foundry-package'
import { fvttFileRefs } from '../../src/core/map/sources/readers/json'
import { files, folder, id, lines, SAMPLES } from '../helpers/foundry-fixtures'

type Row = Record<string, any>
const one = async (list: Parameters<typeof analyzeFoundry>[0]): Promise<FoundryPackage> => (await analyzeFoundry(list)).packages[0]!
const module = (packs: Record<string, { type: string; docs: Row[] }>, extra: Row = {}, more: Record<string, unknown> = {}) => files({ 'm/module.json': { id: 'mod', title: '模组', packs: Object.entries(packs).map(([name, p]) => ({ name, label: name, type: p.type, path: `packs/${name}.db` })), ...extra }, ...Object.fromEntries(Object.entries(packs).map(([n, p]) => [`m/packs/${n}.db`, lines(...p.docs)])), ...more })
/** 树写成一行：上级(下级 下级)。 */
const show = (l: readonly TreeNode[]): string => l.map((n) => (n.children.length ? `${n.name}(${show(n.children)})` : n.name)).join(' ')
const F = (k: string, name: string, type: string, x: Row = {}): Row => ({ _id: id(k), name, type, ...x })
const S = (k: string, name: string, x: Row = {}): Row => ({ _id: id(k), name, walls: [], ...x })
const J = (k: string, name: string, x: Row = {}): Row => ({ _id: id(k), name, pages: [], ...x })
const names = (p: FoundryPackage, set: Iterable<string>): string[] => [...set].map((u) => String(p.records.get(u)!.value.name)).sort()
const book = (k: string, name: string, x: Row): Row => ({ _id: id(k), name, description: '自述', custom: { keep: null }, ...x })

describe('作者的树', () => {
  it('合集分组、冒险、文件夹上下级、先后、日志页都照作者写的；写了按字母的按字母', async () => {
    const p = await one(module({ maps: { type: 'Scene', docs: [S('b', '乙', { sort: 2 }), S('a', '甲', { sort: 1 })] }, book: { type: 'Adventure', docs: [book('ad', '冒险', { folders: [F('in', '内', 'Scene', { folder: id('out') }), F('out', '外', 'Scene', { sorting: 'a' }), F('jf', '日志夹', 'JournalEntry')], scenes: [S('z', 'zeta', { folder: id('out'), sort: 1 }), S('y', 'alpha', { folder: id('out'), sort: 9 }), S('x', '里层', { folder: id('in') })],
      journal: [J('j', '守则', { folder: id('jf'), pages: [{ _id: id('p2'), name: '第二页', sort: 2 }, { _id: id('p1'), name: '第一页', sort: 1 }] })] })] } }, { packFolders: [{ name: '总夹', packs: ['book'], folders: [{ name: '小夹', packs: ['maps'] }] }] }))
    expect(show(p.mapTree)).toBe('总夹(小夹(maps(甲 乙)) book(冒险(外(内(里层) alpha zeta))))')
    expect(show(p.noteTree)).toBe('总夹(book(冒险(日志夹(守则(第一页 第二页)))))')
  })
  it('缺上级的挂在本处并写明；绕圈的只断一处，一个都不丢，原编号还在', async () => {
    const p = await one(module({ book: { type: 'Adventure', docs: [book('ad', '冒险', { folders: [F('a', '圈一', 'Scene', { folder: id('b') }), F('b', '圈二', 'Scene', { folder: id('a') })], scenes: [S('s', '圈里的', { folder: id('b') }), S('t', '没上级', { folder: id('gone') })] })] } }))
    expect(show(p.mapTree)).toBe('book(冒险(圈一(圈二(圈里的)) 没上级))')
    expect(p.issues.map((x) => x.code)).toEqual(expect.arrayContaining(['folder-loop', 'no-parent'])); expect([...p.records.values()].find((r) => r.id === id('a'))!.value.folder).toBe(id('b'))
  })
})

describe('引用', () => {
  it('图钉到页、棋子、音乐、宏、传送、正文链接、插件动作都接上；外包、缺件、脚本里的不乱接', async () => {
    const u = (t: string, k: string): string => `${t}.${id(k)}`
    const scene = S('s', '厅', { journal: id('j'), playlist: id('pl'), playlistSound: id('so'), notes: [{ entryId: id('j'), pageId: id('p') }, { entryId: id('j'), pageId: id('nopage') }, { entryId: id('none') }], tokens: [{ actorId: id('ac') }], regions: [{ _id: id('r'), behaviors: [{ type: 'executeMacro', system: { uuid: u('Macro', 'm') } }, { type: 'teleportToken', system: { destinations: [`...${id('s2')}.Region.${id('r2')}`, `..${id('r')}`] } }, { type: 'executeScript', system: { source: `@UUID[${u('Actor', 'ghost')}]` } }] }],
      tiles: [{ flags: { 'monks-active-tiles': { actions: [{ data: { entity: { id: u('Macro', 'm') } } }] } } }], _stats: { compendiumSource: u('Scene', 'old') }, effects: [{ origin: u('Item', 'made') }] })
    const p = await one(module({ maps: { type: 'Scene', docs: [scene, S('s2', '廊', { regions: [{ _id: id('r2') }] })] }, notes: { type: 'JournalEntry', docs: [J('j', '守则', { pages: [{ _id: id('p'), text: { content: `<p>@UUID[Compendium.mod.maps.Scene.${id('s2')}#x]{廊} @Compendium[mod.notes.${id('j')}]{自己} @UUID[Compendium.other.pack.Item.${id('i')}]{外}</p><img src="modules/mod/a.webp">` } }] })] },
      actors: { type: 'Actor', docs: [{ _id: id('ac'), name: '守卫' }] }, macros: { type: 'Macro', docs: [{ _id: id('m'), name: '机关', command: `fromUuid("${u('Actor', 'ghost')}")` }] }, music: { type: 'Playlist', docs: [{ _id: id('pl'), name: '曲', sounds: [{ _id: id('so'), path: 'modules/mod/s.ogg' }] }] } }, {}, { 'm/a.webp': 'x', 'm/s.ogg': 'x' }))
    const at = p.links.filter((l) => l.to).map((l) => [l.field, p.records.get(l.to!)!.value.name, l.part ?? '', !!l.why])
    expect(at).toEqual(expect.arrayContaining([['journal', '守则', '', false], ['playlist', '曲', `PlaylistSound.${id('so')}`, false], ['notes.0.entryId', '守则', `JournalEntryPage.${id('p')}`, false], ['notes.1.entryId', '守则', `JournalEntryPage.${id('nopage')}`, true], ['tokens.0.actorId', '守卫', '', false], ['regions.0.behaviors.0.system.uuid', '机关', '', false], ['regions.0.behaviors.1.system.destinations.0', '廊', `Region.${id('r2')}`, false], ['regions.0.behaviors.1.system.destinations.1', '厅', `Region.${id('r')}`, false], ['tiles.0.flags.monks-active-tiles.actions.0.data.entity.id', '机关', '', false], ['pages.0.text.content', '廊', '', false], ['pages.0.text.content', '守则', '', false]])); expect(at).toHaveLength(11)
    expect(p.links.filter((l) => !l.to).map((l) => [l.field, l.why])).toEqual([['notes.2.entryId', '这个包里没有它指的那条'], ['pages.0.text.content', '在另一个包「other」里']])
    expect(p.assets.map((a) => a.path)).toEqual(['a.webp', 's.ogg'])
  })
  it('同号几条：同一本冒险里的优先；别处不一样的分不清就不接；图钉指着导出前的编号，凭记录自己写的原编号接', async () => {
    const adv = (k: string, text: string): Row => book(k, k, { scenes: [S(`s${k}`, `图${k}`, { notes: [{ entryId: id('j') }] })], journal: [J('j', text)] })
    const p = await one(module({ book: { type: 'Adventure', docs: [adv('A', '甲说'), adv('B', '乙说')] }, maps: { type: 'Scene', docs: [S('lone', '单图', { notes: [{ entryId: id('j') }, { entryId: id('was') }, { entryId: id('two') }] })] }, notes: { type: 'JournalEntry', docs: [J('n', '改过号的', { flags: { core: { sourceId: `JournalEntry.${id('was')}` } } }), J('n1', '一', { flags: { core: { sourceId: `JournalEntry.${id('two')}` } } }), J('n2', '二', { flags: { core: { sourceId: `JournalEntry.${id('two')}` } } })] } }))
    const go = (n: string): unknown[] => p.links.filter((l) => p.records.get(l.from)!.value.name === n).map((l) => (l.to ? p.records.get(l.to)!.value.name : l.why))
    expect([go('图A'), go('图B')]).toEqual([['甲说'], ['乙说']]); expect(go('单图')).toEqual([expect.stringContaining('分不清'), '改过号的', expect.stringContaining('分不清')])
    expect(p.links.filter((l) => l.by).map((l) => [l.field, l.raw, l.by]), '写明是按原编号接的，原来的目标值留着').toEqual([['notes.1.entryId', id('was'), 'original-id']])
  })
  it('文件：本包路径、大小写、整段后半截、唯一文件名认得；别的包的同名文件不顶替；同名几份不猜', async () => {
    const src = (...l: string[]): Row[] => l.map((x) => ({ texture: { src: x } }))
    const p = await one(module({ maps: { type: 'Scene', docs: [S('s', '厅', { img: 'modules/mod/A/%E5%9B%BE.webp', tiles: src('modules/other/a/1.png', 'worlds/w/a/1.png', 'somewhere/only.png', 'x/dup.png', 'modules/mod/none.png', 'icons/svg/a.svg', 'https://a.test/1.png'), flags: { plugin: { effect: 'TB: _A.webm|_B.webp' } } })] } }, {}, { 'm/a/图.webp': 'x', 'm/a/1.png': 'x', 'm/z/only.png': 'x', 'm/b/dup.png': 'x', 'm/c/dup.png': 'x' }))
    expect(p.assets.map((a) => a.path ?? a.state)).toEqual(['a/图.webp', 'external', 'a/1.png', 'z/only.png', 'ambiguous', 'missing', 'core', 'url'])
  })
})

describe('照官方写法认全', () => {
  it('官方能上传的格式、样式里的 url()、正文里的 PDF 都认；缺的照样报；声音的名字里带扩展名不当文件', async () => {
    const html = '<a href="modules/mod/h.pdf">讲义</a><div style="background: url(&quot;modules/mod/bg.apng&quot;)"></div><p style="background:url(modules/mod/gone.tiff)"></p>'
    const p = await one(module({ notes: { type: 'JournalEntry', docs: [J('j', '页', { pages: [{ type: 'pdf', src: 'modules/mod/a.pdf' }, { text: { content: html } }, { src: 'modules/mod/m.glb' }, { src: 'modules/mod/t.TIFF' }] })] }, music: { type: 'Playlist', docs: [{ _id: id('p'), name: '曲', sounds: [{ name: 'intro.mid', path: 'modules/mod/intro.mid' }] }] } }, {}, { 'm/a.pdf': 'x', 'm/h.pdf': 'x', 'm/bg.apng': 'x', 'm/m.glb': 'x', 'm/t.TIFF': 'x', 'm/intro.mid': 'x' }))
    expect(p.assets.map((a) => [a.raw.split('/').pop(), a.state])).toEqual([['a.pdf', 'found'], ['h.pdf', 'found'], ['bg.apng', 'found'], ['gone.tiff', 'missing'], ['m.glb', 'found'], ['t.TIFF', 'found'], ['intro.mid', 'found']])
  })
  it('同类的别种写法：Markdown、不带引号、srcset、单引号、&amp;、文件名带 # 号；地址后面多出半截的不算接上', async () => {
    const p = await one(module({ notes: { type: 'JournalEntry', docs: [J('j', '页', { pages: [{ text: { markdown: '![图](modules/mod/md.png) [册](<modules/mod/a b.pdf>)' } }, { text: { content: `<img src=modules/mod/u.png><img srcset="modules/mod/s1.png 1x, modules/mod/s2.png 2x"><img src='modules/mod/q&amp;a.png'>` } }, { src: 'modules/mod/map#1.webp' }, { src: 'modules/mod/u.png?v=2' }, { text: { content: `<a data-uuid='JournalEntry.${id('j')}'>a</a> @UUID[JournalEntry.${id('j')}.JournalEntryPage]{b}` } }] })] } }, {}, Object.fromEntries(['md.png', 'a b.pdf', 'u.png', 's1.png', 's2.png', 'q&a.png', 'map#1.webp'].map((f) => [`m/${f}`, 'x']))))
    expect(p.assets.map((a) => a.path ?? `${a.state} ${a.raw}`)).toEqual(['md.png', 'a b.pdf', 'u.png', 's1.png', 's2.png', 'q&a.png', 'map#1.webp', 'u.png'])
    expect(p.links.map((l) => [!!l.to, !!l.why])).toEqual([[true, false], [true, true]])
  })
  it('随机棋子图的星号：在写明的目录里配上的全带，不跑到别的目录；一个都没有才报缺；按文件名认的标出来', async () => {
    const tok = (src: string): Row => ({ actorId: id('a'), texture: { src } })
    const p = await one(module({ maps: { type: 'Scene', docs: [S('s', '厅', { tokens: [tok('modules/mod/tok/gob*.webp'), tok('worlds/w/tok/*'), tok('modules/mod/tok/orc*'), tok('modules/other/tok/gob*.webp'), tok('worlds/w/x/door.png')] }), S('t', '廊')] } }, {}, { 'm/tok/gob1.webp': 'x', 'm/tok/Gob2.webp': 'x', 'm/tok/elf.png': 'x', 'm/tok/deep/gob3.webp': 'x', 'm/gob4.webp': 'x', 'm/other/door.png': 'x' }))
    expect(p.assets.map((a) => [a.state, a.path ?? a.paths, a.by])).toEqual([['found', ['tok/gob1.webp', 'tok/Gob2.webp'], undefined], ['found', ['tok/gob1.webp', 'tok/Gob2.webp', 'tok/elf.png'], 'path-tail'], ['missing', undefined, undefined], ['external', undefined, undefined], ['found', 'other/door.png', 'file-name']])
    expect([...selectDocuments(p, { maps: [p.maps[0]!.record] })!.files].sort()).toEqual(['other/door.png', 'tok/Gob2.webp', 'tok/elf.png', 'tok/gob1.webp'])
  })
  it('相对写法从写它的那一件算起：同篇的另一页、场景里另一个区域、另一张图的区域；指的不在就写断', async () => {
    const links = (...l: string[]): Row => ({ text: { content: l.map((x) => `@UUID[${x}]{x}`).join(' ') } })
    const go = (...d: string[]): Row => ({ behaviors: [{ _id: id('b'), system: { destinations: d } }] })
    const p = await one(module({ notes: { type: 'JournalEntry', docs: [J('j', '页', { pages: [{ _id: id('p1'), ...links(`.${id('p2')}`, `.${id('gone')}`, `..JournalEntryPage.${id('p2')}`, `..${id('k')}`) }, { _id: id('p2') }] }), J('k', '另一篇')] }, maps: { type: 'Scene', docs: [S('s', '厅', { regions: [{ _id: id('r1'), ...go(`..${id('r2')}`, `..${id('no')}`, `...${id('t')}.Region.${id('r9')}`, `...${id('t')}.Region.${id('no')}`) }, { _id: id('r2') }] }), S('t', '廊', { regions: [{ _id: id('r9') }] })] } }))
    const got = p.links.map((l) => [l.to && p.records.get(l.to)!.value.name, l.part, !!l.why])
    expect(got).toEqual([['页', `JournalEntryPage.${id('p2')}`, false], ['页', `JournalEntryPage.${id('gone')}`, true], ['页', `JournalEntryPage.${id('p2')}`, false], ['另一篇', undefined, false], ['厅', `Region.${id('r2')}`, false], ['厅', `Region.${id('no')}`, true], ['廊', `Region.${id('r9')}`, false], ['廊', `Region.${id('no')}`, true]])
  })
})

describe('去重', () => {
  it('几本冒险里同号同内容只列一张、出处全留；键的先后不算；差一个字段、数组先后不同、指的日志不同，都分开', async () => {
    const s = S('s', '厅', { walls: [{ c: [0, 1] }], notes: [{ entryId: id('j') }] }), { name, ...rest } = s, turned = { ...rest, name }
    const adv = (k: string, scene: Row, text = '同'): Row => book(k, k, { scenes: [scene], journal: [J('j', text)] })
    const p = await one(module({ book: { type: 'Adventure', docs: [adv('A', s), adv('B', turned), adv('C', { ...s, unknown: 0 }), adv('D', { ...s, walls: [{ c: [1, 0] }] }), adv('E', s, '不同的日志')] } }))
    expect(p.maps.map((m) => m.also.length)).toEqual([1, 0, 0, 0]); expect(p.issues.filter((x) => x.code === 'same-id').length).toBe(4)
    expect(p.notes.map((m) => m.also.length)).toEqual([3, 0])
    const seen = (l: readonly TreeNode[]): string[] => l.flatMap((n) => (n.kind === 'doc' ? [n.key] : seen(n.children))); expect(seen(p.mapTree).sort()).toEqual(p.maps.map((m) => m.record).sort())
  })
})

describe('同一张图几处都有，挂在哪', () => {
  const adv = (k: string, name: string, maps: string[], x: Row = {}): Row => book(k, name, { folders: [F('f', '夹', 'Scene'), F('e', '本来就空', 'Scene'), F('up', '外夹', 'Scene'), F('in', '里夹', 'Scene', { folder: id('up') })], scenes: maps.map((m, i) => S(m, `图${m}`, { folder: id(i % 2 ? 'in' : 'f') })), ...x })
  it('挂到装着最多张不同地图的那一处，不看先后；因此变空的文件夹和冒险不列，本来就空的照留；副本一步查得到列出的那条', async () => {
    const p = await one(module({ book: { type: 'Adventure', docs: [adv('A', '分册一', ['1', '2'], { folders: [F('f', '夹', 'Scene'), F('up', '外夹', 'Scene'), F('in', '里夹', 'Scene', { folder: id('up') })] }), adv('B', '全本', ['1', '2', '3']), adv('C', '分册二', ['3'])] } }))
    expect(show(p.mapTree)).toBe('book(全本(夹(图1 图3) 本来就空 外夹(里夹(图2))) 分册二(本来就空 外夹(里夹)))')
    const copies = p.maps.flatMap((m) => m.also.map((u) => [u, m.record])); expect(copies).toHaveLength(3); expect([...p.copies].sort()).toEqual(copies.sort())
  })
  it('一样多才按读到的先后；日志按日志数算，和地图各算各的；合集顶层也算一处', async () => {
    const p = await one(module({ book: { type: 'Adventure', docs: [book('A', '甲册', { scenes: [S('1', '图'), S('2', '图二')], journal: [J('j', '守则')] }), book('B', '乙册', { scenes: [S('1', '图'), S('9', '图九')], journal: [J('j', '守则'), J('k', '附录')] })] }, loose: { type: 'JournalEntry', docs: [J('j', '守则'), J('k', '附录'), J('m', '补遗')] } }))
    expect([show(p.mapTree), show(p.noteTree)]).toEqual(['book(甲册(图 图二) 乙册(图九))', 'loose(守则 附录 补遗)'])
  })
})

describe('旧写法按名字写的链接', () => {
  it('写明合集的在那个合集里、没写合集的在本包同类型里，一字不差恰好一条才接并标明；带点号、空格的名字也认；几条、没有、外包的写断；原文存全', async () => {
    const text = '@Compendium[mod.items.Der Abhang]{a} @Compendium[mod.items.St. Goar v1.2]{b} @Compendium[mod.items.两把]{c} @Compendium[mod.items.der abhang]{d} @Compendium[other.items.Der Abhang]{e} @Item[Der Abhang]{f} @Actor[Der Abhang]{g} @Item[只在乙]{h} @UUID[Item.' + id('i1') + '#一 节]{i}'
    const p = await one(module({ notes: { type: 'JournalEntry', docs: [J('j', '页', { pages: [{ text: { content: text } }] })] }, items: { type: 'Item', docs: [{ _id: id('i1'), name: 'Der Abhang' }, { _id: id('i2'), name: 'St. Goar v1.2' }, { _id: id('i3'), name: '两把' }, { _id: id('i4'), name: '两把' }] }, more: { type: 'Item', docs: [{ _id: id('i5'), name: '只在乙' }] } }))
    expect(p.links.map((l) => [l.raw, l.to ? p.records.get(l.to)!.id : l.why, l.by])).toEqual([['@Compendium[mod.items.Der Abhang]', id('i1'), 'name'], ['@Compendium[mod.items.St. Goar v1.2]', id('i2'), 'name'], ['@Compendium[mod.items.两把]', expect.stringContaining('2 条'), undefined], ['@Compendium[mod.items.der abhang]', expect.stringContaining('没有'), undefined], ['@Compendium[other.items.Der Abhang]', expect.stringContaining('other'), undefined], ['@Item[Der Abhang]', id('i1'), 'name'], ['@Actor[Der Abhang]', expect.stringContaining('没有'), undefined], ['@Item[只在乙]', id('i5'), 'name'], [`Item.${id('i1')}#一 节`, id('i1'), undefined]])
  })
})

describe('包里的文件一个不落', () => {
  const scene = { ...S('b', '乙图', { img: 'modules/mod/b.webp' }) }
  const input = (packs: Record<string, { type: string; docs: Row[] }>, more: Record<string, unknown> = {}): ReturnType<typeof module> => module(packs, { esmodules: ['scripts/main.js'], styles: ['look.css'], languages: [{ lang: 'en', path: 'lang/en.json' }] },
    { 'm/scripts/main.js': 'x', 'm/scripts/more.mjs': 'x', 'm/look.css': 'x', 'm/lang/en.json': '{}', 'm/a.webp': 'x', 'm/b.webp': 'x', 'm/a-night.webp': 'xyz', 'm/m.dd2vtt': '{}', 'm/s.ogg': 'x', 'm/README.md': 'x', 'm/raw/b.json': scene, 'm/raw/other.json': { any: 1 }, ...more })
  const two = { maps: { type: 'Scene', docs: [S('a', '甲图', { img: 'modules/mod/a.webp' }), scene] } }
  const rest = ['README.md', 'a-night.webp', 'm.dd2vtt', 'module.json', 'raw/b.json', 'raw/other.json', 's.ogg']
  it('全选 = 整包减去程序和读完的数据库，散放的 JSON、UVTT 不另建图；去掉了什么查得到；没被引用的带字节数', async () => {
    const p = await one(input(two)), all = selectDocuments(p, { maps: 'all' })!
    expect(p.maps).toHaveLength(2); expect([...p.files.program].sort()).toEqual(['lang/en.json', 'look.css', 'scripts/main.js', 'scripts/more.mjs']); expect(p.files.database).toEqual(['packs/maps.db'])
    expect([...all.files].sort()).toEqual([...rest, 'a.webp', 'b.webp'].sort()); expect(p.files.unused.map((x) => x.path).sort()).toEqual(rest); expect(p.files.unused.find((x) => x.path === 'a-night.webp')!.bytes).toBe(3)
  })
  it('只选一张不带没被引用的；勾了余料带上别的，场景 JSON（套在别的文件里的也算）、写明是另一张图的、UVTT、没读成的数据库不带，逐份写原因；全选照收', async () => {
    const held = ['m.dd2vtt', 'packs/old.db', 'raw/all.json', 'raw/ancient.json', 'raw/b.json', 'raw/traps-b.json'], more1 = { 'm/packs/old.db': lines(scene), 'm/raw/all.json': { from: 'x', scenes: [scene], macros: [] }, 'm/raw/traps-b.json': { traps: [{ scene: scene._id }] }, 'm/raw/traps-a.json': { traps: [{ scene: id('a') }] }, 'm/raw/note.json': { name: '日志', text: `见 @UUID[Scene.${id('b')}]` }, 'm/raw/broken.json': '{', 'm/raw/ancient.json': { name: '乙图', img: 'x.jpg', grid: 100, walls: [{ c: [0, 0, 1, 1], sense: 1 }], lights: [] } }
    const p = await one(input(two, more1)), rest = ['README.md', 'a-night.webp', 'module.json', 'raw/broken.json', 'raw/note.json', 'raw/other.json', 'raw/traps-a.json', 's.ogg'], a = p.maps.find((m) => m.name === '甲图')!.record, few = selectDocuments(p, { maps: [a] })!, more = selectDocuments(p, { maps: [a], extras: true })!
    expect([...few.files]).toEqual(['a.webp']); expect(few.leftoverFiles).toBe(rest.length); expect([...more.files].sort()).toEqual([...rest, 'a.webp'].sort()); expect(more.leftoverFiles).toBe(0)
    for (const s of [few, more]) { expect(s.withheld.map((x) => x.path).sort()).toEqual(held); expect(s.withheld.every((x) => x.reason && x.bytes > 0)).toBe(true) }
    const all = selectDocuments(p, { maps: 'all' })!; expect(held.every((x) => all.files.has(x))).toBe(true); expect(all.withheld).toEqual([])
  })
  it('数据库没读成、只读出一部分、有没上级的记录：那份数据库文件自己留着', async () => {
    const bad = input({ maps: two.maps }).map((f) => (f.path.endsWith('maps.db') ? { ...f, file: new Blob([`${lines(two.maps.docs[0])}\nxx`]) } : f)), p = await one(bad)
    expect(p.files.database).toEqual([]); expect(selectDocuments(p, { maps: 'all' })!.files.has('packs/maps.db')).toBe(true)
    const none = await one(input(two, { 'm/packs/maps/CURRENT': 'MANIFEST-000001\n' })); expect([none.files.database, none.files.unused.map((x) => x.path).filter((x) => x.startsWith('packs/')).sort()]).toEqual([[], ['packs/maps.db', 'packs/maps/CURRENT']])
  })
  it('分不清是哪条、哪个文件：链接不接，只选部分时几个候选都带上并写明；是地图的不替用户选', async () => {
    const p = await one(module({ maps: { type: 'Scene', docs: [S('a', '甲图', { notes: [{ entryId: id('j') }], tiles: [{ texture: { src: 'x/dup.png' } }], flags: { x: `Scene.${id('z')}` } }), S('b', '乙图')] }, n1: { type: 'JournalEntry', docs: [J('j', '一'), J('u', '没人用')] }, n2: { type: 'JournalEntry', docs: [J('j', '二')] }, z1: { type: 'Scene', docs: [S('z', '图一')] }, z2: { type: 'Scene', docs: [S('z', '图二')] } }, {}, { 'm/b/dup.png': 'x', 'm/c/dup.png': 'xx' }))
    const s = selectDocuments(p, { maps: [p.maps[0]!.record] })!, l = p.links.find((x) => x.field === 'notes.0.entryId')!
    expect([l.to, l.maybe!.length, /都会带上/.test(l.why!)]).toEqual([undefined, 2, true]); expect(names(p, s.records)).toEqual(['一', '二', '甲图'].sort()); expect([...s.files].sort()).toEqual(['b/dup.png', 'c/dup.png'])
  })
})

describe('选图三态', () => {
  const pack = (): ReturnType<typeof module> => module({ book: { type: 'Adventure', docs: [book('ad', '冒险', { folders: [F('f', '甲夹', 'Scene'), F('g', '乙夹', 'Scene'), F('jf', '日志夹', 'JournalEntry')], combats: [{ _id: id('c'), name: '遭遇' }],
    scenes: [S('a', '甲图', { folder: id('f'), notes: [{ entryId: id('j'), pageId: id('p1') }], img: 'modules/mod/a.webp', regions: [{ behaviors: [{ system: { destinations: [`Scene.${id('b')}.Region.${id('r')}`] } }] }] }), S('b', '乙图', { folder: id('g'), notes: [{ entryId: id('j'), pageId: id('p2') }], img: 'modules/mod/b.webp', regions: [{ _id: id('r') }] })],
    journal: [J('j', '共用', { folder: id('jf'), pages: [{ _id: id('p1') }, { _id: id('p2'), text: { content: `@UUID[JournalEntry.${id('k')}]` } }] }), J('k', '连着的', { pages: [{ text: { content: `@UUID[JournalEntry.${id('j')}]` } }] }), J('x', '没用到')], items: [{ _id: id('i'), name: '剑', img: 'modules/mod/i.webp' }] })] } }, {}, { 'm/a.webp': 'a', 'm/b.webp': 'b', 'm/i.webp': 'i' })
  const written = (p: FoundryPackage, s: NonNullable<ReturnType<typeof selectDocuments>>): Row => [...selectedOriginals(p, s)][0]!.value
  it('全选：原件本身，一字不差；全部逐个勾上等于全选；一张不选没有可写的', async () => {
    const p = await one(pack()), all = selectDocuments(p, { maps: 'all' })!, ticked = selectDocuments(p, { maps: p.maps.map((m) => m.record), extras: true })!
    expect(all.records.size).toBe(p.records.size); expect(ticked).toEqual(all); expect(all.leftovers).toEqual({}); expect([...all.files].sort()).toEqual(['a.webp', 'b.webp', 'i.webp', 'module.json'])
    expect(JSON.stringify(written(p, all))).toBe(JSON.stringify(JSON.parse(await (await pack().find((f) => f.path.endsWith('.db'))!.file as Blob).text())))
    expect(selectDocuments(p, { maps: [] })).toBeNull(); expect(selectDocuments(p, { maps: [], extras: true })).toBeNull()
  })
  it('只选一张：带它的文件夹、日志（连着的一起）和图；另一张图、它的图和文件夹、没用到的都不在原文里；父冒险自己的字段还在', async () => {
    const p = await one(pack()), s = selectDocuments(p, { maps: [p.maps[0]!.record] })!, v = written(p, s)
    expect(names(p, s.records)).toEqual(['共用', '冒险', '日志夹', '甲夹', '甲图', '连着的'].sort()); expect([...s.files]).toEqual(['a.webp']); expect(s.leftovers).toEqual({ Combat: 1, JournalEntry: 1, Item: 1 })
    expect([v.scenes.map((x: Row) => x.name), v.combats, v.items, v.description, v.custom]).toEqual([['甲图'], [], [], '自述', { keep: null }]); expect(JSON.stringify(v)).not.toMatch(/乙图|乙夹|没用到|剑/)
    expect(p.links.find((l) => l.raw.startsWith('Scene.'))!.to, '指到没选的图：引用留着，不替用户选').toBeTruthy()
  })
  it('只选一张 + 余料：别的资料都带上，另一张图仍不在；取消余料、换选另一张都照新选择来，识别结果没被改动', async () => {
    const p = await one(pack()), was = JSON.stringify([...p.records]), first = p.maps[0]!.record, s = selectDocuments(p, { maps: [first], extras: true })!, v = written(p, s)
    expect([v.scenes.length, v.journal.length, v.items.length, v.combats.length, s.leftovers]).toEqual([1, 3, 1, 1, {}]); expect([...s.files].sort()).toEqual(['a.webp', 'i.webp', 'module.json']); expect(JSON.stringify(v)).not.toMatch(/乙图|乙夹/)
    expect(names(p, selectDocuments(p, { maps: [first] })!.records)).not.toContain('没用到'); expect(written(p, selectDocuments(p, { maps: [p.maps[1]!.record] })!).scenes[0].name).toBe('乙图')
    expect(JSON.stringify([...p.records])).toBe(was)
  })
})

describe.skipIf(!existsSync(SAMPLES))('真实旧库的引用', () => {
  const M = join(SAMPLES, 'v9写法-Murkwurst六边形和棋子/murkwurst-is-burning-HEAD')
  const rows = (f: string): Row[] => readFileSync(join(M, 'packs', f), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l) as Row)
  it('Murkwurst：图钉凭导出前编号接到日志，接不上的逐个写明；棋子的角色真不在包里；画面要用的文件一个不漏', async () => {
    const p = await one(await folder(M)), last = new Map(rows('journals-murkwurst-is-burning.db').map((j) => [j._id, j]))
    const scenes = new Map(rows('scenes-murkwurst-is-burning.db').map((s) => [s._id, s])), by = (o: string): Row[] => [...last.values()].filter((j) => j.flags?.core?.sourceId === `JournalEntry.${o}`)
    let hit = 0, miss = 0
    for (const s of scenes.values()) for (const [i, n] of (s.notes as Row[]).entries()) {
      const l = p.links.find((x) => p.records.get(x.from)!.id === s._id && x.field === `notes.${i}.entryId`)!, want = last.has(n.entryId) ? [last.get(n.entryId)!] : by(n.entryId)
      expect(l.to ? p.records.get(l.to)!.id : undefined).toBe(want.length === 1 ? want[0]!._id : undefined); expect(l.raw).toBe(n.entryId); if (l.to) { hit++; expect(l.by).toBe(last.has(n.entryId) ? undefined : 'original-id') } else { miss++; expect(l.why).toBeTruthy() }
    }
    expect(hit).toBeGreaterThan(0); expect(miss).toBeGreaterThan(0)
    const actors = p.links.filter((l) => l.field.endsWith('actorId')); expect(actors).toHaveLength(10); expect(actors.every((l) => !l.to && l.why)).toBe(true)
    // 正文里按名字写的那一条：@Compendium[包.合集.名字]，名字从原文件里自己找
    const named = p.links.filter((l) => l.by === 'name'); expect(named).toHaveLength(1)
    const [, pack, name] = /^@Compendium\[murkwurst-is-burning\.([^.]+)\.(.+)\]$/.exec(named[0]!.raw)!; expect([...last.values()].filter((j) => j.name === name).map((j) => j._id)).toEqual([p.records.get(named[0]!.to!)!.id]); expect(p.records.get(named[0]!.to!)!.pack).toBe(pack)
    for (const r of p.records.values()) if (r.type === 'Scene') for (const f of fvttFileRefs(r.value)) expect(p.assets.some((a) => a.from === r.uid && a.raw === f.src), f.src).toBe(true)
  }, 30_000)
})
