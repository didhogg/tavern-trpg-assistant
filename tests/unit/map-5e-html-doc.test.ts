// P8-5E R2：FVTT 导入页 HTML 正文可改（认得的部分），认不出的块 / 片段原样带着；没改过的块一字不差写回。
import { describe, expect, it } from 'vitest'
import { docToHtml, htmlToDoc, inlineOfHtml, rawCount, splitTopLevel, type HtmlDoc, type HtmlDocNode } from '../../src/core/map/html-doc'
import { readNotes } from '../../src/core/map/journal'

const SAMPLE = `<h2>黑龙酒馆</h2>
<p>烟熏的木梁下挤满了<strong>码头工人</strong>，吧台后是 <em>独眼</em>的杜南。<br>他看着 <a href="https://example.org/a">一份地契</a>。</p>
<ul><li>啤酒 2 铜</li><li>麦酒 5 铜</li></ul>
<table><thead><tr><th>商品</th><th>价格</th></tr></thead><tbody><tr><td>药水</td><td>50</td></tr></tbody></table>
<p><img src="trpg-asset/${'a'.repeat(64)}.png" alt="外景"></p>
<section class="secret"><p>地下室有暗门。</p></section>
<div class="custom-box" data-x="1"><p>作者自己的盒子</p></div>
<blockquote>引文</blockquote>
<!-- 作者备注 -->
<ol><li>有序列表不认</li></ol>
<p>末尾有 <span class="x">带样式的片段</span> 和 &amp; 实体</p>
`
const typesOf = (d: HtmlDoc): string[] => d.content.map((n) => n.type)

describe('切顶层', () => {
  it('块与块之间的空白并进后面一块，最后的并进最后一块：全部拼起来 = 原文', () => {
    const ps = splitTopLevel(SAMPLE)
    expect(ps.map((p) => p.html).join('')).toBe(SAMPLE)
    expect(ps).toHaveLength(11)
  })
  it('写得不规范的 HTML：没闭合的标签把剩下整段当原样块，不丢字', () => {
    const html = '<p>好</p><div><p>没闭合'
    const ps = splitTopLevel(html)
    expect(ps.map((p) => p.html).join('')).toBe(html)
    expect(ps[1]!.kind).toBe('raw')
  })
})

describe('认得什么、认不出什么', () => {
  it('段落 / 标题 / 圆点列表 / 表格 / 图片 / secret 区认得；盒子、引文、注释、有序列表原样', () => {
    const d = htmlToDoc(SAMPLE)
    expect(typesOf(d)).toEqual(['heading', 'paragraph', 'bulletList', 'table', 'entryBlock', 'secret', 'htmlRaw', 'htmlRaw', 'htmlRaw', 'htmlRaw', 'paragraph'])
    expect(rawCount(SAMPLE)).toBe(6) // 四个原样块 + 一处换行 <br> + 末段里一个带样式的原样片段（这两处是行内原样片段）
  })
  it('行内：粗体 / 斜体 / 纯链接（药丸）/ 换行与带样式的片段（原样片段）；实体解码', () => {
    const got = inlineOfHtml('<strong>粗</strong>和<em>斜</em> <a href="https://x.org">链</a><br><span class="k">片</span> &amp; &lt;')
    expect(got.map((n) => n.type)).toEqual(['text', 'text', 'text', 'text', 'tagPill', 'htmlInline', 'htmlInline', 'text'])
    expect(got[0]!.marks).toEqual([{ type: 'bold' }])
    expect(got[4]!.attrs).toEqual({ raw: '{@link 链|https://x.org}' })
    expect(got[7]!.text).toBe(' & <')
  })
  it('带 data-uuid 的内容链接不当纯链接改写：原样片段', () => {
    const got = inlineOfHtml('<a class="content-link" data-uuid="JournalEntry.A">去</a>')
    expect(got.map((n) => n.type)).toEqual(['htmlInline'])
  })
})

describe('无损写回', () => {
  it('什么都没改：一字不差', () => {
    expect(docToHtml(htmlToDoc(SAMPLE))).toBe(SAMPLE)
  })
  it('改一个段落的字：只有这一段重新生成，其余块（含原样块、注释、secret 区）原文不动', () => {
    const d = htmlToDoc(SAMPLE)
    const para = d.content[1]!
    const edited: HtmlDocNode = { ...para, content: [{ type: 'text', text: '改过的话' }] }
    const out = docToHtml({ ...d, content: d.content.map((n) => (n === para ? edited : n)) })
    expect(out).toContain('<p>改过的话</p>')
    expect(out).toBe(SAMPLE.replace(/<p>烟熏[\s\S]*?<\/p>/, '<p>改过的话</p>'))
  })
  it('删一个原样块 / 挪动：只动那一块；新加的段落按规范写法', () => {
    const d = htmlToDoc(SAMPLE)
    const noBox = { ...d, content: d.content.filter((n) => !(n.type === 'htmlRaw' && String(n.attrs?.html).includes('custom-box'))) }
    expect(docToHtml(noBox)).not.toContain('custom-box')
    expect(docToHtml(noBox)).toContain('<blockquote>引文</blockquote>')
    expect(docToHtml({ ...d, content: [...d.content, { type: 'paragraph', content: [{ type: 'text', text: '新加 <b> 的字' }] }] }).endsWith('<p>新加 &lt;b&gt; 的字</p>')).toBe(true)
  })
  it('改表格里一格、改列表里一项：生成规范的表格 / 列表；secret 区里改字也行', () => {
    const d = htmlToDoc(SAMPLE)
    const secret = d.content[5]!
    const next = { ...secret, content: [{ type: 'paragraph', content: [{ type: 'text', text: '暗门在床下。' }] }] }
    const out = docToHtml({ ...d, content: d.content.map((n) => (n === secret ? next : n)) })
    expect(out).toContain('<section class="secret"><p>暗门在床下。</p></section>')
  })
  it('整页一块也认不出：正文就是一个灰框，前后仍可加字', () => {
    const d = htmlToDoc('<div class="weird"><p>全是作者的</p></div>')
    expect(typesOf(d)).toEqual(['htmlRaw'])
    const out = docToHtml({ ...d, content: [{ type: 'paragraph', content: [{ type: 'text', text: '前' }] }, ...d.content, { type: 'paragraph', content: [{ type: 'text', text: '后' }] }] })
    expect(out).toBe('<p>前</p><div class="weird"><p>全是作者的</p></div><p>后</p>')
  })
  it('空页 = 一个空段落；限知读这一页仍然把 secret 区去掉（和编辑无关）', () => {
    expect(htmlToDoc('').content).toEqual([{ type: 'paragraph' }])
    const j = [{ _id: 'N', name: 'n', flags: { 'trpg-assistant': { manual: true } }, pages: [{ _id: 'p', name: 'p', type: 'text', text: { content: SAMPLE, format: 1 } }] }]
    const lim = readNotes(j, { sight: 'limited' })[0]!.pages[0]!
    expect(lim.html).not.toContain('地下室有暗门')
    expect(lim.exact).toBe(false)
  })
})
