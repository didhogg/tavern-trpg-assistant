// 原件里的字 → 正文（P8-rendering 支线 2 返工，指令 §2）：五种排版、六种链接。原文都是自造的，预期照指令写。
import { describe, expect, it } from 'vitest'
import { detectWikiBase, linkListsIn, normalizeWikiBase, plainText, resolveWikiUrl, textToEntries } from '../../src/core/map/rich-text'

const places = { place: (url: string) => (url === 'https://a.example/m?at=7' ? 'src.s.data.p/7' : null), term: (t: string) => (t === '北门' ? 'src.s.data.p/9' : null) }
const said = (v: unknown): string => JSON.stringify(v)

describe('排版', () => {
  it('分段换行、两种列点、粗斜', () => {
    expect(textToEntries('第一段\n还是第一段\n\n**要紧** 的 *斜字*\n- 甲\n- 乙\n\n* 丙')).toEqual(['第一段\n还是第一段', '{@b 要紧} 的 {@i 斜字}', { type: 'list', items: ['甲', '乙'] }, { type: 'list', items: ['丙'] }])
  })
  it('wiki 写法和网页写法；模板有参数写参数、没参数写名字', () => {
    expect(textToEntries("'''粗''' 和 ''斜'' {{金币|12}} {{未知}}")).toEqual(['{@b 粗} 和 {@i 斜} 12 未知'])
    expect(textToEntries('<p>甲<br><b>乙</b></p><ul><li>丙</li></ul>')).toEqual(['甲\n{@b 乙}', { type: 'list', items: ['丙'] }])
  })
  it('不是记号的星号、尖括号照原样', () => { expect(textToEntries('2 * 3 < 7 & 8')).toEqual(['2 * 3 < 7 & 8']) })
})

describe('链接', () => {
  it('[字](网址)、[网址 字]、光写着的网址：普通网页链接；指向同图地点的写成图上的', () => {
    const out = said(textToEntries('看 [清单](https://b.example/x_(y)) 和 [https://c.example 旧站]，另见 https://d.example/z。去 [那里](https://a.example/m?at=7)', [], places))
    for (const want of ['{@link 清单|https://b.example/x_(y)}', '{@link 旧站|https://c.example}', '{@link https://d.example/z|https://d.example/z}。', '{@area 那里|src.s.data.p/7}']) expect(out).toContain(want)
  })
  it('[[词条]]：图上只对得上一个 = 图上链接；对不上又没网址的只显示字', () => {
    expect(textToEntries('从 [[北门]] 到 [[南_门|南口]] 和 [[别处]]', [], places)).toEqual(['从 {@area 北门|src.s.data.p/9} 到 南口 和 别处'])
  })
  it('<a href> 同样认去处', () => { expect(said(textToEntries('<p><a href="https://a.example/m?at=7">到那</a> <a href="https://e.example">外站</a></p>', [], places))).toContain('{@area 到那|src.s.data.p/7} {@link 外站|https://e.example}') })
  it('记录带着的链接清单：标题在说明里的把第一处变成链接，没出现的列在下面，一条不丢', () => {
    const record = { description: '拿到 铁剑 再拿 铁剑', links: [{ title: '铁剑', url: 'https://w.example/sword' }, { title: '皮甲', url: 'https://w.example/armor' }], other: { url: 'https://w.example/no-title' } }
    const list = linkListsIn(record, new Set(['description']))
    expect(list.map((l) => l.title)).toEqual(['铁剑', '皮甲'])
    expect(textToEntries(record.description, list)).toEqual(['拿到 {@link 铁剑|https://w.example/sword} 再拿 铁剑', { type: 'list', items: ['{@link 皮甲|https://w.example/armor}'] }])
  })
  it('搜索用的纯文字不带记号', () => { expect(plainText("**甲** [[乙|丙]] [丁](https://x.example) <b>戊</b> &amp; {{己|庚}}").replace(/\s+/g, ' ').trim()).toBe('甲 丙 丁 戊 & 庚') })
})

describe('只写着页面名的链接', () => {
  it('对得上别处的链过去；对不上只显示字；不编网址；支持带斜杠子页面名', () => {
    const list = linkListsIn({ popup: { link: { url: 'Old_Well', label: '老井' } }, article: 'Far_Land#A', link: 'The Wide', _page: "Baldur's Gate/The Wide", image: { url: 'a.png', title: '图' }, page: 3 })
    expect(list).toEqual([
      { title: '老井', url: '', term: 'Old_Well' },
      { title: 'Far Land#A', url: '', term: 'Far_Land#A' },
      { title: 'The Wide', url: '', term: "Baldur's Gate/The Wide" },
    ])
    const out = JSON.stringify(textToEntries('说明', list, { term: (t) => (t === 'Old_Well' ? 'L/2' : null) }))
    expect(out).toContain('{@area 老井|L/2}')
    expect(out).toContain('Far Land#A')
    expect(out).not.toContain('http')
  })
  it('Markdown 链接标题内嵌方括号时不截断', () => {
    const out = said(textToEntries('- [Archived Conversation: [UNKNOWN] and Fredrik](https://a.example/m?at=7)', [], places))
    expect(out).toContain('{@area Archived Conversation: [UNKNOWN] and Fredrik|src.s.data.p/7}')
    expect(out).not.toContain(']({@area')
  })
  it('词条根地址：规范化、顶层自动嗅探、MediaWiki 拼接（保留子路径斜杠）且优先图上跳转', () => {
    expect(normalizeWikiBase('https://temtem.wiki.gg/wiki/Deniz')).toBe('https://temtem.wiki.gg/wiki/')
    expect(normalizeWikiBase('https://forgottenrealms.fandom.com/wiki/Map:Faer%C3%BBn')).toBe('https://forgottenrealms.fandom.com/wiki/')
    expect(detectWikiBase({ description: 'See [https://forgottenrealms.fandom.com/wiki/File:BG.jpg here].' })).toBe('https://forgottenrealms.fandom.com/wiki/')
    expect(resolveWikiUrl('https://forgottenrealms.fandom.com/wiki/', "Baldur's Gate/The Wide#History")).toBe("https://forgottenrealms.fandom.com/wiki/Baldur's_Gate/The_Wide#History")
    const out = said(textToEntries('从 [[北门]] 到 [[Upper City]]', [], { ...places, wikiBase: 'https://forgottenrealms.fandom.com/wiki/' }))
    expect(out).toContain('{@area 北门|src.s.data.p/9}')
    expect(out).toContain('{@link Upper City|https://forgottenrealms.fandom.com/wiki/Upper_City}')
  })
})
