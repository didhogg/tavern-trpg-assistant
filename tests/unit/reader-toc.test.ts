/* eslint-disable @typescript-eslint/no-explicit-any -- 直接读参考库原件 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { headingKey, readerChapters, readerToc, type TocNode } from '../../src/library/reader-content'

const REF = '/Users/xxx/DND- reference（DO NO DELETE！）/'
type Head = string | { header?: string; depth?: number; index?: number }
interface Book { label: string; data: unknown[]; contents: Array<{ name?: string; headers?: Head[] }> }
const json = (path: string): any => JSON.parse(readFileSync(path, 'utf8'))
function official(root: string): Book[] {
  return (['adventure', 'book'] as const).flatMap((kind) => (json(`${root}${kind}s.json`)[kind] as any[]).flatMap((m) => {
    const file = `${root}${kind}/${kind}-${String(m.id).toLowerCase()}.json`
    if (!existsSync(file)) return []
    const j = json(file)
    return [{ label: m.id as string, data: j.data ?? j[`${kind}Data`][0].data, contents: m.contents }]
  }))
}
function brew(root: string): Book[] {
  return (['adventure', 'book'] as const).flatMap((kind) => readdirSync(root + kind).filter((f) => f.endsWith('.json')).flatMap((f) => {
    const j = json(`${root}${kind}/${f}`)
    return (j[kind] as any[] ?? []).flatMap((m) => {
      const data = (j[`${kind}Data`] as any[] ?? []).find((d) => d.id === m.id && d.source === m.source)?.data
      return data ? [{ label: `${f} ${m.id}`, data, contents: m.contents ?? [] }] : []
    })
  }))
}
const flat = (n: TocNode): TocNode[] => n.kids.flatMap((k) => [k, ...flat(k)])
/** 作者列的那几条之间的层数（中间没列的不算）。 */
const listed = (n: TocNode, d = 0): Array<{ name: string; d: number; at: number }> => n.kids.flatMap((k) => [...(k.listed ? [{ name: headingKey(k.name), d, at: k.at! }] : []), ...listed(k, d + (k.listed ? 1 : 0))])
/** 书目里没对上的那条不占位置，它下面的提到上一层（不能挂到它前面的兄弟下面）。 */
function levels(heads: Array<{ name: string; depth: number; gone: boolean }>): Array<{ name: string; d: number }> {
  const stack: number[] = []
  return heads.flatMap((h) => { while (stack.length && stack.at(-1)! >= h.depth) stack.pop(); if (h.gone) return []; const d = stack.length; stack.push(h.depth); return [{ name: headingKey(h.name), d }] })
}
function check(books: Book[]) {
  const sum = { books: 0, headings: 0, listed: 0, missing: 0, wrong: [] as string[] }
  for (const b of books) {
    const toc = readerToc(b.data, b.contents), old = readerChapters(b.data, b.contents as any)
    sum.books++; sum.missing += toc.missing.length
    toc.chapters.forEach((c, i) => {
      // 正文里的标题一个不少、不多，旧键和旧目录逐个相同
      const all = flat(c).filter((n) => n.at !== null).sort((x, y) => x.at! - y.at!), body = old[i]!.headings
      const fromBody = all.length || !b.contents[i]?.headers?.length
      if (fromBody && JSON.stringify(all.map((n) => [n.name, n.index])) !== JSON.stringify(body.map((h) => [h.name, h.index]))) sum.wrong.push(`${b.label} 第${i}章 标题对不上 ${all.length}/${body.length}`)
      sum.headings += all.length
      // 作者列的：名字、次序、层级
      const meta = b.contents.length === b.data.length ? b.contents[i] : b.contents.find((x) => headingKey(x.name ?? '') === c.key)
      const gone = toc.missing.filter((m) => m.chapter === i).map((m) => m.name)
      // 同名的几条里没对上的是靠后的那几条
      const want = (meta?.headers ?? []).flatMap((h) => { const name = typeof h === 'string' ? h : h.header; return name ? [{ name, depth: typeof h === 'string' ? 0 : h.depth ?? 0, gone: false }] : [] }).reverse().map((h) => { const g = gone.indexOf(h.name); if (g >= 0) gone.splice(g, 1); return { ...h, gone: g >= 0 } }).reverse()
      const got = listed(c)
      sum.listed += got.length
      const exp = levels(want), k = exp.findIndex((e, j) => e.name !== got[j]?.name || e.d !== got[j]?.d); if (k >= 0 || exp.length !== got.length) sum.wrong.push(`${b.label} 第${i}章 第${k}条 要 ${JSON.stringify(exp.slice(k - 1, k + 3))} 得 ${JSON.stringify(got.slice(k - 1, k + 3))}`)
    })
  }
  return sum
}

describe.skipIf(!existsSync(REF))('书的目录树（参考库全部书）', () => {
  it.each([
    ['中文官方', () => official(`${REF}5etools-cn-main/data/`)],
    ['英文官方', () => official(`${REF}5etools-src-main/data/`)],
    ['第三方', () => brew(`${REF}homebrew-master/`)],
  ])('%s', (label, load) => {
    const sum = check(load())
    console.log(label, { 书: sum.books, 标题: sum.headings, 作者列的: sum.listed, 列了没有: sum.missing, 不对: sum.wrong.length }, sum.wrong.slice(0, 8))
    expect(sum.books).toBeGreaterThan(50)
    expect(sum.wrong).toEqual([])
  }, 60_000)
})

describe('书的目录树', () => {
  const data = [{ type: 'section', name: '村庄', entries: [
    { type: 'entries', name: '村庄区域', entries: [
      { type: 'entries', name: '教堂', entries: [{ type: 'entries', name: '门厅', entries: [] }, { type: 'inset', name: '提示', entries: [{ type: 'entries', name: '框里', entries: [] }] }] },
      { type: 'entries', name: '宝藏', entries: [] },
      { type: 'entries', name: '墓地', entries: [] },
      { type: 'entries', name: '宝藏', entries: [] },
    ] },
  ] }]
  it('照作者的层级；没列的挂在包着它的那条下面；框里的标出来；同名按先后', () => {
    const { chapters, missing } = readerToc(data, [{ name: '村庄', headers: ['村庄区域', { header: '教堂', depth: 1 }, { header: '宝藏', depth: 1, index: 1 }, { header: '没有的', depth: 1 }] }])
    const area = chapters[0]!.kids[0]!
    expect(area.kids.map((k) => `${k.name}${k.index}${k.listed ? '*' : ''}`)).toEqual(['教堂0*', '宝藏0', '墓地0', '宝藏1*'])
    expect(area.kids[0]!.kids.map((k) => k.name)).toEqual(['门厅', '提示'])
    expect(area.kids[0]!.kids[1]!.kids[0]).toMatchObject({ name: '框里', boxed: true, depth: 4, at: 4, nth: 0 })
    expect(missing).toEqual([{ chapter: 0, name: '没有的' }])
  })
  it('书目点名的数据卡、列表里的小项也列出来，没点名的不列；它们不算旧小节', () => {
    const body = [{ type: 'section', name: '章', entries: [{ type: 'statblock', name: '怪' }, { type: 'list', items: [{ type: 'item', name: '一号', entries: [] }, { type: 'item', name: '二号', entries: [] }] }, { type: 'entries', name: '一号', entries: [] }] }]
    const { chapters, missing } = readerToc(body, [{ name: '章', headers: ['怪', '一号', '一号'] }])
    expect(chapters[0]!.kids.map((k) => [k.name, k.at, k.index, k.nth])).toEqual([['怪', null, -1, 0], ['一号', 0, 0, 1], ['一号', null, -1, 0]])
    expect(missing).toEqual([])
  })
  it('书目只有章名、章数对不上按章名对', () => {
    const two = readerToc(data, [{ name: '前言', headers: ['教堂'] }, { name: '村庄' }])
    expect(two.chapters[0]!.kids.map((k) => k.name)).toEqual(['村庄区域'])
    expect(two.chapters[0]!.kids[0]!.listed).toBe(false)
  })
})
