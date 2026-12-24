// 导入的 Foundry 日志：网页文字转成同一种 5etools 正文（稿 §9.4）。两份真样本（434 页）对标准答案在 work/p8-rendering/支线1基准/单元1/对真值.ts。
import { describe, expect, it } from 'vitest'
import { splitTopLevel } from '../../src/core/map/html-doc'
import { bodyEnvOf, htmlToEntries, pageEntries, type BodyEnv } from '../../src/core/map/note-body'
import { entriesToDoc, readsBack } from '../../src/core/map/note-doc'
import { fvttTarget } from '../../src/core/map/note-tags'

/** 单元测试没有浏览器：字符代号由这里解（正式代码交给浏览器）。 */
const CODES: Record<string, string> = { deg: '°', nbsp: '\u00a0', amp: '&', lt: '<', gt: '>', rarr: '→' }
const env: BodyEnv = { resolve: () => null, decode: (s) => s.replace(/&(\w+);/g, (all, k: string) => CODES[k] ?? all) }
const to = (html: string, e: BodyEnv = env): unknown[] => { const out = htmlToEntries(html, e); expect(readsBack(entriesToDoc(out), out)).toBe(true); return out }

describe('切顶层', () => {
  const SAMPLE = '<h2>黑龙酒馆</h2>\n<p>甲</p>\n<!-- 备注 -->\n<ul><li>一</li></ul>\n'
  it('块与块之间的空白并进后面一块：全部拼起来 = 原文', () => { expect(splitTopLevel(SAMPLE).map((p) => p.html).join('')).toBe(SAMPLE) })
  it('没闭合的标签把剩下整段当一块，不丢字', () => { const h = '<p>好</p><div><p>没闭合'; expect(splitTopLevel(h).map((p) => p.html).join('')).toBe(h); expect(to(h)).toEqual(['好', '没闭合']) })
})

describe('网页文字 → 正文', () => {
  it('标题、粗斜下划删除、换行、字符代号', () => {
    expect(to('<h1>章</h1><p>气温 -5&deg;，<strong>粗<em>斜</em></strong> <u>下</u><s>删</s><br>第二行&nbsp;x</p><h3>节</h3><p>&lt;b&gt; &amp; &rarr;</p>'))
      .toEqual([{ type: 'entries', name: '章', entries: ['气温 -5°，{@b 粗{@i 斜}} {@u 下}{@s 删}\n第二行\u00a0x', { type: 'entries', name: '节', entries: ['<b> & →'] }] }])
  })
  it('列表套列表、编号从几开始、项里的表格和图片跟在后面，列表接着往下', () => {
    expect(to('<ul><li>一<ol start="3"><li>三</li><li>四</li></ol></li><li><p>二</p></li></ul>')).toEqual([{ type: 'list', items: ['一', { type: 'list', style: 'list-decimal', start: 3, items: ['三', '四'] }, '二'] }])
    expect(to('<ul><li>一<img src="a.png"></li><li>二</li></ul>')).toEqual([{ type: 'list', items: ['一'] }, { type: 'image', href: { type: 'external', url: 'a.png' } }, { type: 'list', items: ['二'] }])
  })
  it('套得太深的并到第 5 层，字都在', () => {
    const deep = (n: number): string => (n ? `<ul><li>第${n}层${deep(n - 1)}</li></ul>` : '')
    const s = JSON.stringify(to(deep(8)))
    for (let i = 1; i <= 8; i++) expect(s).toContain(`第${i}层`)
    expect(s.match(/"list"/g)).toHaveLength(5)
  })
  it('表格：表头、表名、合并的格子拆开，字留在左上那一格，每行一样多格', () => {
    expect(to('<table><caption>价目</caption><thead><tr><th>物</th><th>价</th></tr></thead><tbody><tr><td rowspan="2">酒</td><td>2</td></tr><tr><td>3</td></tr><tr><td colspan="2"><b>完</b></td></tr></tbody></table>'))
      .toEqual([{ type: 'table', caption: '价目', colLabels: ['物', '价'], rows: [['酒', '2'], ['', '3'], ['{@b 完}', '']] }])
    expect(to('<table><tr><td>没表头</td></tr></table>')).toEqual([{ type: 'table', rows: [['没表头']] }])
  })
  it('秘密段、引文、提示框里的块拆得开；秘密套秘密是一层', () => {
    expect(to('<section class="secret" id="s1"><p>暗</p><section class="secret"><p>更暗</p></section></section><blockquote><h3>题</h3><p>引</p></blockquote>')).toEqual([{ type: 'trpgSecret', entries: ['暗', '更暗'] }, { type: 'quote', entries: ['{@b 题}', '引'] }])
  })
  it('认得外壳就往里走，不留灰框；认不出的标签只取字；真转不了的放原样块，里面有秘密的整块算秘密', () => {
    expect(to('<div class="box"><article><p><span style="color:red">红</span>字</p></article></div><custom-tag>怪</custom-tag>')).toEqual(['红字', '怪'])
    expect(to('<iframe src="x"></iframe>')).toEqual([{ type: 'trpgHtml', html: '<iframe src="x"></iframe>' }])
    expect(to('<video><section class="secret">x</section></video>')).toEqual([{ type: 'trpgHtml', html: '<video><section class="secret">x</section></video>', secret: true }])
  })
  it('图带说明；一段字中间夹着图：字不断，图自己一块', () => {
    expect(to('<figure><img src="m.webp"><figcaption>大厅</figcaption></figure>')).toEqual([{ type: 'image', href: { type: 'external', url: 'm.webp' }, title: '大厅' }])
    expect(to('<p>前<img src="m.webp">后</p>')).toEqual(['前', { type: 'image', href: { type: 'external', url: 'm.webp' } }, '后'])
  })
  it('没写字的页 = 一个空段落', () => { expect(to('')).toEqual(['']) })
})

describe('Foundry 的括号写法', () => {
  const j = [{ _id: 'JOURNAL000000001', name: '总表', pages: [{ _id: 'PAGE000000000001', name: '第一层', type: 'text', text: { content: '<p>x</p>' } }] }]
  const e = { ...bodyEnvOf({ journal: j, scenes: [{ _id: 'SCENE00000000001', name: '一层' }] }), decode: env.decode }
  it('指到一起导进来的：按页编号在全部日志里找，不看它写的是哪一篇；没给字就写它现在的名字', () => {
    expect(to('<p>@UUID[JournalEntry.别的编号.JournalEntryPage.PAGE000000000001]{去看} @UUID[.PAGE000000000001] @UUID[Scene.SCENE00000000001]{图} @UUID[JournalEntry.JOURNAL000000001]</p>', e))
      .toEqual(['{@link 去看|trpg:note/JOURNAL000000001/PAGE000000000001} {@link 第一层|trpg:note/JOURNAL000000001/PAGE000000000001} {@area 图|scene:SCENE00000000001} {@link 总表|trpg:note/JOURNAL000000001}'])
  })
  it('只有 Foundry 里才有的：写得出名字，原来的写法整个留着', () => {
    const src = '@UUID[Macro.abcdefghijklmnop]{点 | 我}'
    expect(to(`<p>${src}</p>`)).toEqual([{ type: 'trpgText', runs: [{ t: '点 | 我', to: fvttTarget(src) }] }])
    expect(to('<p>@UUID[Actor.abcdefghijklmnop]</p>')).toEqual([`{@link Foundry 的角色|${fvttTarget('@UUID[Actor.abcdefghijklmnop]')}}`])
  })
  it('骰子：明掷暗掷都是骰式，带说明的写说明；页面上不露出 [[/r', () => {
    expect(to('<p>[[/r 2d6+3]] [[/gmroll 1d20 # 察觉]]{偷听} [[/roll 3d4]]</p>')).toEqual(['{@dice 2d6+3} {@dice 1d20|偷听} {@dice 3d4}'])
  })
  it('规则体系的写法由登记的那一套认，没登记的留原来的写法', () => {
    expect(to('<p>[[/check dex 15]]</p>', { ...env, system: () => '{@dc 15}' })).toEqual(['{@dc 15}'])
    expect(JSON.stringify(to('<p>[[/check dex 15]]</p>'))).toContain('fvtt:')
  })
  it('单独一段的嵌入放成整张；夹在字里的是名字', () => {
    expect(to('<p>@Embed[.PAGE000000000001]</p><p>见 @Embed[.PAGE000000000001]</p>', e)).toEqual([{ type: 'trpgCard', ref: 'trpg:note/JOURNAL000000001/PAGE000000000001', name: '第一层', view: 'full' }, '见 {@link 第一层|trpg:note/JOURNAL000000001/PAGE000000000001}'])
  })
  it('读一页：同一段原文只转一次（引用相等），不写回存档；日志改了名，链接上的字跟着变', () => {
    const page = { _id: 'q', type: 'text', text: { content: '<p>@UUID[.PAGE000000000001]</p>' } }, before = JSON.stringify(page)
    const one = pageEntries(page, e)
    expect(pageEntries({ ...page }, e)).toBe(one)
    expect(JSON.stringify(page)).toBe(before)
    const renamed = bodyEnvOf({ journal: [{ ...j[0]!, pages: [{ ...j[0]!.pages[0]!, name: '新名' }] }] })
    expect(pageEntries(page, renamed)).toEqual(['{@link 新名|trpg:note/JOURNAL000000001/PAGE000000000001}'])
  })
})
