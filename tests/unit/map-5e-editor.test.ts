// P8-5E 真编辑器往返：官方 TipTap（含 TaskList / Table / 自定义药丸、原样块、秘密段）读进 note-doc 转出来的文档、再转回 5etools 正文，一字不差。
import { getSchema } from '@tiptap/core'
import { describe, expect, it } from 'vitest'
import { docToEntries, entriesToDoc } from '../../src/core/map/note-doc'
import { noteExtensions } from '../../src/ui/map-next/notes/note-extensions'

// 项目没有 DOM 测试环境（也不为此新增依赖）：用官方 TipTap 的 getSchema 造出和编辑器同一份 ProseMirror 文档规则，
// 文档按这份规则逐节点校验（不合规会抛错）再转回 JSON，等于编辑器「打开 → 不改 → 保存」那一圈。输入法、光标、浏览器渲染在真浏览器验收里测。
const schema = getSchema(noteExtensions({ pill: {}, suggest: { items: () => [], show: () => undefined }, placeholder: '', checkInReadOnly: () => true }))
function open(entries: unknown[]): { getJSON: () => unknown; check: (j: unknown) => unknown } {
  const node = schema.nodeFromJSON(entriesToDoc(entries))
  node.check()
  return { getJSON: () => node.toJSON(), check: (j) => { const n = schema.nodeFromJSON(j); n.check(); return n.toJSON() } }
}
const roundtrip = (entries: unknown[]): unknown[] => docToEntries(open(entries).getJSON() as never)

describe('编辑器往返', () => {
  const table = { type: 'table', caption: '价目', colLabels: ['物品', '价格'], colStyles: ['col-6', 'col-6'], rows: [['麦酒', '4 铜'], ['烤肉', '1 银']] }
  const cases: Array<[string, unknown[]]> = [
    ['段落、药丸、粗体', ['黑龙酒馆的老板是 {@link 邦妮|trpg:person/p1}，{@b 小心}他。{@dice 1d20}']],
    ['大小标题与圆点列表', [{ type: 'entries', name: '一层', entries: ['a', { type: 'entries', name: '吧台', entries: ['b', { type: 'list', items: ['x', 'y'] }] }] }]],
    ['清单（全未勾 / 部分勾）', [{ type: 'list', style: 'trpgChecklist', items: [{ type: 'item', entry: '撬锁', checked: false }, { type: 'item', entry: '搜身', checked: false }] }, { type: 'list', style: 'trpgChecklist', items: [{ type: 'item', entry: '逃走', checked: true }] }]],
    ['表格', [table]],
    ['秘密段里放清单和表格', [{ type: 'trpgSecret', entries: ['暗门', { type: 'list', style: 'trpgChecklist', items: [{ type: 'item', entry: '开', checked: true }] }, table] }]],
    ['认不出的原样块（图片、数值摘要、带标签的整段）', [{ type: 'image', href: { type: 'external', url: 'trpg-asset/abc' } }, { type: 'statblockInline', name: '哥布林' }, '{@creature goblin} 不是整段可拆的{@i 样子']],
    ['空笔记', ['']],
  ]
  for (const [name, entries] of cases) it(name, () => { expect(roundtrip(entries)).toEqual(entries) })
  it('打开再保存什么都没改：序列化结果和原来一样（调用方据此不写档）', () => {
    const e = open(['x', { type: 'list', style: 'trpgChecklist', items: [{ type: 'item', entry: 'a', checked: false }] }])
    expect(JSON.stringify(docToEntries(e.getJSON() as never))).toBe(JSON.stringify(['x', { type: 'list', style: 'trpgChecklist', items: [{ type: 'item', entry: 'a', checked: false }] }]))
  })
  it('可以勾：改清单项的 checked 后文档仍合规，转出来只有这一项变；未勾默认 false 写出来', () => {
    const e = open([{ type: 'list', style: 'trpgChecklist', items: [{ type: 'item', entry: 'a', checked: false }, { type: 'item', entry: 'b', checked: false }] }])
    const json = JSON.parse(JSON.stringify(e.getJSON())) as { content: Array<{ content: Array<{ attrs: { checked: boolean } }> }> }
    json.content[0]!.content[1]!.attrs.checked = true
    expect(docToEntries(e.check(json) as never)).toEqual([{ type: 'list', style: 'trpgChecklist', items: [{ type: 'item', entry: 'a', checked: false }, { type: 'item', entry: 'b', checked: true }] }])
  })
  it('编辑器里不存在存不回去的东西：没有有序列表、引用、代码、分隔线、换行、链接这些节点或标记', () => {
    const names = Object.keys(schema.nodes)
    for (const n of ['orderedList', 'blockquote', 'codeBlock', 'horizontalRule', 'hardBreak']) expect(names).not.toContain(n)
    for (const m of ['link', 'underline', 'strike', 'code']) expect(Object.keys(schema.marks)).not.toContain(m)
    for (const n of ['tagPill', 'entryBlock', 'secret', 'taskList', 'taskItem', 'table', 'tableRow', 'tableHeader', 'tableCell', 'bulletList', 'heading']) expect(names).toContain(n)
  })
})
