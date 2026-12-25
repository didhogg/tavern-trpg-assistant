import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { areasOf, cutBook, stableId } from '../../src/core/map/book-cut'
import { docToEntries, entriesToDoc } from '../../src/core/map/note-doc'

const R = '/Users/xxx/DND- reference（DO NO DELETE！）/'
const SETS: Array<[string, string]> = [['中文', `${R}5etools-cn-main/data/`], ['英文', `${R}5etools-src-main/data/`], ['第三方', `${R}homebrew-master/`]]
type Any = Record<string, unknown>
/** 正文里成段的字 = 数组里直接放着的字符串。直接从原件数。 */
function lines(v: unknown, out: string[]): string[] {
  if (Array.isArray(v)) { for (const x of v) { if (typeof x === 'string') out.push(x); else lines(x, out) } } else if (v && typeof v === 'object') for (const x of Object.values(v)) lines(x, out)
  return out
}
const books = (root: string): Array<{ corpus: string; data: unknown[]; contents?: unknown; prop: string }> => ['adventure', 'book'].flatMap((prop) => {
  if (existsSync(`${root}adventures.json`)) {
    const index = (JSON.parse(readFileSync(`${root}${prop}s.json`, 'utf8')) as Any)[prop] as Any[]
    return index.flatMap((h) => {
      const f = `${root}${prop}/${prop}-${String(h.id).toLowerCase()}.json`
      if (!existsSync(f)) return []
      const j = JSON.parse(readFileSync(f, 'utf8')) as Any, data = (j.data ?? (j[`${prop}Data`] as Any[] | undefined)?.[0]?.data) as unknown[]
      return prop === 'book' && !areasOf(data).size ? [] : [{ corpus: String(h.id), data, contents: h.contents, prop }]
    })
  }
  return readdirSync(root + prop).filter((x) => x.endsWith('.json')).flatMap((f) => {
    const j = JSON.parse(readFileSync(`${root}${prop}/${f}`, 'utf8')) as Any
    return ((j[`${prop}Data`] ?? []) as Any[]).flatMap((d) => {
      const head = ((j[prop] ?? []) as Any[]).find((h) => h.id === d.id)
      return prop === 'book' && !areasOf(d.data).size ? [] : [{ corpus: `${f}|${String(d.id)}`, data: d.data as unknown[], contents: head?.contents, prop }]
    })
  })
})

describe('切笔记', () => {
  it('编号固定、不撞', () => {
    expect(stableId('a|b')).toBe(stableId('a|b'))
    expect(new Set(Array.from({ length: 20000 }, (_, i) => stableId(`s|adventure|CoS|n|id:${i.toString(16)}`))).size).toBe(20000)
  })
  it('有正文又有小节 = 带下级的一篇；只有小节 = 文件夹；区块指着的单独一篇', () => {
    const data = [{ type: 'section', id: '000', name: '章', entries: [{ type: 'entries', id: '001', name: '村', entries: ['村子', { type: 'image', mapRegions: [{ area: '003' }] }, { type: 'entries', id: '003', name: '堂', entries: ['堂里'] }] }, { type: 'entries', id: '004', name: '只有下面', entries: [{ type: 'entries', id: '005', name: '里', entries: ['里面'] }] }] }]
    const cut = cutBook({ set: 's', prop: 'adventure', corpus: 'X', name: '书', data, contents: [{ name: '章', headers: ['村', '只有下面', { header: '里', depth: 1 }] }] })
    expect(cut.notes.map((n) => n.name).sort()).toEqual(['堂', '村', '里'])
    expect(cut.folders.map((f) => [f.name, !!f.head])).toEqual(expect.arrayContaining([['书', false], ['章', false], ['村', true], ['只有下面', false]]))
    const village = cut.notes.find((n) => n.name === '村')!
    expect(JSON.stringify(village.entries)).toContain(`{@link 堂|trpg:note/${cut.noteOf.get('003')}}`)
  })
})

describe.runIf(existsSync(SETS[0]![1]))('全部冒险和带地图的书', () => {
  it.each(SETS)('%s：每段字正好出现一次，存得回去', (set, root) => {
    const bad: string[] = []
    for (const b of books(root)) {
      const cut = cutBook({ set, prop: b.prop, corpus: b.corpus, name: b.corpus, data: b.data, contents: b.contents })
      const ids = new Set(cut.notes.map((n) => n.id))
      if (ids.size !== cut.notes.length) bad.push(`${b.corpus} 编号撞了 ${cut.notes.length - ids.size}`)
      const left = new Map<string, number>()
      for (const s of lines(b.data, [])) left.set(s, (left.get(s) ?? 0) + 1)
      const names = new Set([...cut.folders, ...cut.notes].map((n) => n.name))
      for (const n of cut.notes) {
        for (const s of lines(n.entries, [])) {
          if (left.get(s)) left.set(s, left.get(s)! - 1)
          else if (!/^\{@link .*\|trpg:note\/\w{16}\}$/.test(s) && !names.has(s)) bad.push(`${b.corpus} 多出 ${s.slice(0, 40)}`)
        }
        const doc = entriesToDoc(n.entries)
        if (JSON.stringify(docToEntries(doc, n.entries)) !== JSON.stringify(n.entries)) bad.push(`${b.corpus} 存不回 ${n.name}`)
      }
      for (const [s, k] of left) if (k > 0) bad.push(`${b.corpus} 少了 ${s.slice(0, 40)}`)
      for (const area of areasOf(b.data)) if (lines(b.data, []).length && !cut.noteOf.has(area) && JSON.stringify(b.data).includes(`"id":"${area}"`)) bad.push(`${b.corpus} 区块 ${area} 没有对应的篇`)
    }
    expect(bad.slice(0, 15)).toEqual([])
  }, 300_000)
})
