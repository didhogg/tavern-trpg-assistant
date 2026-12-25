// 资料正文里各种块进编辑器：认得成能改的，不成灰框；没改的一字不差；改一个字别的看不见的格子还在。
import { describe, expect, it } from 'vitest'
import { getSchema } from '@tiptap/core'
import { docToEntries, entriesToDoc, type DocNode } from '../../src/core/map/note-doc'
import { noteSchema } from '../../src/ui/map-next/notes/schema'

const schema = getSchema(noteSchema())
const CASES: Record<string, unknown> = {
  悬挂列表: { type: 'list', style: 'list-hang-notitle', items: [{ type: 'item', name: '甲', entry: '子', page: 3 }, { type: 'item', name: '乙', entries: ['丑'] }, '寅'] },
  无点列表: { type: 'list', style: 'list-no-bullets', columns: 2, items: ['子'] },
  没标题分段: { type: 'entries', id: '001', entries: ['子', { type: 'entries', name: '小', page: 2, entries: ['丑'] }] },
  居中分段: { type: 'entries', style: 'text-center', entries: ['子'] },
  图片组: { type: 'gallery', images: [{ type: 'image', href: { type: 'internal', path: 'a/b.webp' }, title: '子' }] },
  外壳: { type: 'wrapper', id: '6c8', wrappeds: [{ type: 'insetReadaloud', entries: ['子'] }, '丑'] },
  流程图: { type: 'flowchart', blocks: [{ type: 'flowBlock', name: '一', id: '012', entries: ['子'] }, { type: 'flowBlock', entries: ['丑'] }] },
  表组: { type: 'tableGroup', name: '组', tables: [{ type: 'table', colLabels: ['a'], rows: [['子']] }] },
  合并格: { type: 'table', colLabelRows: [['', { type: 'cellHeader', width: 2, entry: '头' }], ['a', 'b', 'c']], rows: [{ type: 'row', style: 'row-indent-first', row: ['子', 3, { type: 'cell', roll: { exact: 1 }, entry: '丑' }] }, [{ type: 'cell', width: 3, entry: '寅' }]], footnotes: ['注'] },
  格里有列表和图: { type: 'table', rows: [[{ type: 'list', items: ['子'] }, { type: 'image', href: { type: 'external', url: 'u' } }, { type: 'entries', entries: ['丑', '寅'] }]] },
  特性: { type: 'optfeature', name: '狂', prerequisite: '甲', entries: ['子'] },
  改写项: { type: 'variantInner', name: '攻', entries: [{ type: 'entries', name: '爪', entries: ['子'] }] },
  公式字: { type: 'abilityGeneric', name: '名', text: '子' },
  框里的小节: { type: 'inset', entries: [{ type: 'entries', name: '小', id: '9', entries: ['子'] }] },
}
const walk = (n: DocNode, f: (n: DocNode) => void): void => { f(n); n.content?.forEach((c) => walk(c, f)) }

describe('资料里的各种块', () => {
  it.each(Object.entries(CASES))('%s：能改、合规矩、没改一字不差、改一个字别的都还在', (_name, v) => {
    const doc = entriesToDoc([v]), types: string[] = []
    walk(doc as never, (n) => types.push(n.type))
    expect(types).not.toContain('raw')
    expect(() => schema.nodeFromJSON(doc).check()).not.toThrow()
    expect(JSON.stringify(docToEntries(doc, [v]))).toBe(JSON.stringify([v]))
    // 走一遍编辑器（没填的格子补成空的），再把第一个「子」改成「改」
    const edited = schema.nodeFromJSON(doc).toJSON() as { type: 'doc'; content: DocNode[] }
    let done = false
    walk(edited as never, (n) => { if (!done && n.text?.includes('子')) { n.text = n.text.replace('子', '改'); done = true } })
    if (!done) return // 图片组的说明在图片数据里
    expect(docToEntries(edited, [v])).toEqual(JSON.parse(JSON.stringify([v]).replace('子', '改')))
  })
  it('原来一行都没有的小节：没打字还是没有', () => { expect(docToEntries(entriesToDoc([]), [])).toEqual([]) })
})
