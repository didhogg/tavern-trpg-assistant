// P8-5E 真编辑器往返：官方 TipTap（含 TaskList / Table / 自定义药丸、原样块、秘密段）读进 note-doc 转出来的文档、再转回 5etools 正文，一字不差。
import { getSchema } from '@tiptap/core'
import { describe, expect, it } from 'vitest'
import { docToEntries, entriesToDoc } from '../../src/core/map/note-doc'
import { noteSchema } from '../../src/ui/map-next/notes/schema'

// 项目没有 DOM 测试环境（也不为此新增依赖）：用官方 TipTap 的 getSchema 造出和编辑器同一份 ProseMirror 文档规则，
// 文档按这份规则逐节点校验（不合规会抛错）再转回 JSON，等于编辑器「打开 → 不改 → 保存」那一圈。输入法、光标、浏览器渲染在真浏览器验收里测。
const schema = getSchema(noteSchema())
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
    ['引文、提示框、编号套圆点、分隔线、几个字的秘密', [{ type: 'quote', entries: ['引'] }, { type: 'inset', entries: ['x', { type: 'trpgSecret', entries: ['框里的秘密'] }] }, { type: 'list', style: 'list-decimal', items: ['一', { type: 'list', items: ['点'] }] }, { type: 'hr' }, '他{@trpgSecret 是{@b 谁}}']],
    ['卡片、保底块、导入的原样', [{ type: 'trpgCard', ref: 'trpg:person/p', name: '杜兰', view: 'card' }, { type: 'trpgText', runs: [{ t: 'a}b', m: ['b'] }] }, { type: 'trpgHtml', html: '<iframe></iframe>' }]],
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
  it('编辑器里不存在存不回去的东西：每一种节点和标记 note-doc 都认得', () => {
    expect(Object.keys(schema.nodes).sort()).toEqual(['bulletList', 'callout', 'card', 'dataTable', 'doc', 'group', 'groupInner', 'groupName', 'hardBreak', 'heading', 'hiddenBlock', 'hiddenText', 'horizontalRule', 'image', 'listItem', 'orderedList', 'paragraph', 'pill', 'quote', 'raw', 'secretBlock', 'secretInner', 'shownText', 'table', 'tableCell', 'tableHeader', 'tableRow', 'taskItem', 'taskList', 'text'])
    expect(Object.keys(schema.marks).sort()).toEqual(['bold', 'italic', 'secret', 'strike', 'underline'])
  })
  it('什么能放进什么（稿 §5.4.9）：放不进的，编辑器自己就不收', () => {
    const P = { type: 'paragraph' }, LI = { type: 'bulletList', content: [{ type: 'listItem', content: [P] }] }, TB = { type: 'table', content: [{ type: 'tableRow', content: [{ type: 'tableCell', content: [P] }] }] }
    const IMG = { type: 'image' }, H = { type: 'heading', attrs: { level: 1 } }, CARD = { type: 'card' }, BOX = { type: 'callout', content: [P] }, Q = { type: 'quote', content: [P] }, S = { type: 'secretBlock', content: [P] }, SI = { type: 'secretInner', content: [P] }
    const all: Record<string, object> = { 字: P, 列表: LI, 表格: TB, 图片: IMG, 标题: H, 卡片: CARD, 框: BOX, 引文: Q, 秘密: S, 框里的秘密: SI }
    const inside: Record<string, (x: object) => object> = {
      正文: (x) => ({ type: 'doc', content: [x] }), 列表的一项: (x) => ({ type: 'doc', content: [{ type: 'bulletList', content: [{ type: 'listItem', content: [P, x] }] }] }), 格子: (x) => ({ type: 'doc', content: [{ type: 'table', content: [{ type: 'tableRow', content: [{ type: 'tableCell', content: [x] }] }] }] }),
      提示框: (x) => ({ type: 'doc', content: [{ type: 'callout', content: [x] }] }), 整段秘密: (x) => ({ type: 'doc', content: [{ type: 'secretBlock', content: [x] }] }), 框里秘密: (x) => ({ type: 'doc', content: [{ type: 'callout', content: [{ type: 'secretInner', content: [x] }] }] }),
    }
    const fits = Object.fromEntries(Object.entries(inside).map(([where, wrap]) => [where, Object.keys(all).filter((k) => { try { schema.nodeFromJSON(wrap(all[k]!)).check(); return true } catch { return false } })]))
    expect(fits).toEqual({ 正文: ['字', '列表', '表格', '图片', '标题', '卡片', '框', '引文', '秘密'], 列表的一项: ['列表'], 格子: ['字', '列表', '表格', '图片', '卡片', '框里的秘密'], 提示框: ['字', '列表', '表格', '图片', '卡片', '框里的秘密'], 整段秘密: ['字', '列表', '表格', '图片', '标题', '卡片', '框', '引文'], 框里秘密: ['字', '列表', '表格', '图片', '卡片'] })
  })
})
