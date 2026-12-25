// 能加进正文的东西，一张登记表（稿 §5.4.4）：＋插入、左边的 ＋、打 / 三个地方都读它，不各写一份。放不进去的地方不列，由编辑器的规矩说了算。
import type { Editor } from '@tiptap/core'
import type { EditorState } from '@tiptap/pm/state'
import { TextSelection } from '@tiptap/pm/state'
import { fits, inCell, putBlock, spanOf, turnInto, type Kind } from './commands'
import { NOTE_TEMPLATES } from '../../../core/map/note-templates'
import { entriesToDoc } from '../../../core/map/note-doc'
import type { blankPill } from '../../../core/map/note-pill-edit'
import type { Seek } from './ref-insert'
import type { SystemNotesSpec } from '../../../rules/system-modules'

/** 从单子里能加的药丸，一种一项。 */
export type PillId = Parameters<typeof blankPill>[0]
export interface InsertHooks { /** 去素材库选一张图、一个文件。 */ pickImage: (swap?: number) => void; pickFile: () => void; /** 看大图、存到我的素材。 */ viewImage: (src: string, title: string) => void; keepImage: (src: string, title: string) => void }
/** 编辑工具自己多给的两样：放一颗空药丸并打开小窗、放一个网址。 */
export interface ToolHooks extends InsertHooks { addPill: (id: PillId) => void; addUrl: () => void; /** 去它自己的界面里挑，挑好插进来。 */ pickRef: (where: Seek | 'table') => void; /** 挑一张资料表插进来。 */ pickTable: () => void }
export interface InsertItem { id: string; group: 'roll' | 'look' | 'block' | 'start'; label: string; hint?: string; /** 点它先出这几样（表格 → 空表格 / 资料表…）；打字找的时候直接列这几样。 */ sub?: readonly InsertItem[]; /** 打这个名字也算指着它（空表格 = 「表格」）。 */ alias?: string; /** 搜得到的别的叫法。 */ also?: string; fits: (s: EditorState) => boolean; run: (e: Editor, h: ToolHooks) => void }

const LIST: Partial<Record<Kind, string>> = { ul: 'bulletList', ol: 'orderedList', task: 'taskList', quote: 'quote', callout: 'callout', h1: 'heading', h2: 'heading' }
/** 这一行是空的就把它变成这种；写着字的不动，在下面空出一行再变。 */
function make(e: Editor, kind: Kind): void {
  const { state, view } = e
  if (state.selection.$from.parent.content.size) { const s = spanOf(state.selection), tr = state.tr.insert(s.end, state.schema.nodes.paragraph!.create()); view.dispatch(tr.setSelection(TextSelection.create(tr.doc, s.end + 1))) }
  turnInto(e.state, (tr) => view.dispatch(tr), kind)
}
const block = (kind: Kind, label: string, hint: string, also = ''): InsertItem => ({ id: kind, group: 'block', label, hint, also, fits: (s) => fits(s, LIST[kind]!), run: (e) => make(e, kind) })
const table = (dice: string | null) => (e: Editor): void => {
  const N = e.schema.nodes, cell = (t: 'tableHeader' | 'tableCell') => N[t]!.create(null, N.paragraph!.create()), row = (t: 'tableHeader' | 'tableCell') => N.tableRow!.create(null, [cell(t), cell(t)])
  const head = dice ? N.tableRow!.create(null, [N.tableHeader!.create({ colStyle: 'col-3' }, N.paragraph!.create(null, N.pill!.create({ raw: `{@dice ${dice}}`, text: null }))), N.tableHeader!.create({ colStyle: 'col-9' }, N.paragraph!.create())]) : row('tableHeader')
  putBlock(e.state, (tr) => e.view.dispatch(tr), N.table!.create(null, dice ? [head, row('tableCell'), row('tableCell'), row('tableCell')] : [head, row('tableCell'), row('tableCell')]))
}
/** 架子：放成普通的字和块，和手写的没区别。空笔记整个换掉，写过的接在下面。 */
function start(e: Editor, entries: unknown[]): void {
  const nodes = entriesToDoc(entries).content.map((n) => e.schema.nodeFromJSON(n)), { state } = e, d = state.doc, blank = d.childCount === 1 && !d.firstChild!.content.size
  const at = blank ? 0 : d.content.size, tr = blank ? state.tr.replaceWith(0, d.content.size, nodes) : state.tr.insert(at, nodes)
  e.view.dispatch(tr.setSelection(TextSelection.near(tr.doc.resolve(at + 1))).scrollIntoView())
}

const pill = (id: PillId, label: string, hint: string, also = ''): InsertItem => ({ id: `pill-${id}`, group: 'roll', label, hint, also, fits: (s) => s.selection.$to.parent.inlineContent, run: (_e, h) => h.addPill(id) })
const ref = (id: string, where: Seek | 'table', label: string, also: string): InsertItem => ({ id: `ref-${id}`, group: 'look', label, also, fits: (s) => (where === 'table' ? fits(s, 'table') : s.selection.$to.parent.inlineContent), run: (_e, h) => h.pickRef(where) })
const FIXED: readonly InsertItem[] = [
  ref('library', 'library', '资料库…', '条目 怪物 法术 物品 引用'), ref('actors', 'actors', '人物…', '引用'), ref('map', 'map', '地图、楼层、地点…', '引用'), ref('marks', 'map', '图块、图钉…', '引用'),
  ref('notes', 'notes', '笔记、笔记里的标题…', '引用'), ref('book', 'library', '书和冒险的章节…', '引用'),
  { id: 'image', group: 'look', label: '图片…', also: '参考图 插图', fits: (s) => fits(s, 'image'), run: (_e, h) => h.pickImage() },
  { id: 'file', group: 'look', label: '文件…', also: '附件', fits: () => true, run: (_e, h) => h.pickFile() },
  { id: 'url', group: 'look', label: '网址…', also: '链接 网页', fits: (s) => s.selection.$to.parent.inlineContent, run: (_e, h) => h.addUrl() },
  ref('table', 'table', '列成一张表…', '表格 资料库'),
  block('h1', '大标题', '#'), block('h2', '小标题', '##'), block('ul', '圆点', '-', '列表'), block('ol', '编号', '1.', '列表 有序'), block('task', '清单', '[]', '勾选 待办'), block('quote', '引文', '>', '引用'), block('callout', '提示框', '', '框'),
  { id: 'table-menu', group: 'block', label: '表格', also: '空表格 资料表', fits: (s) => fits(s, 'table'), run: () => {}, sub: [
    { id: 'table', group: 'block', label: '空表格', alias: '表格', also: '表格', fits: (s) => fits(s, 'table'), run: table(null) },
    { id: 'data-table', group: 'block', label: '资料表…', also: '表格 导入的表 csv', fits: (s) => fits(s, 'dataTable'), run: (_e, h) => h.pickTable() },
  ] },
  { id: 'hr', group: 'block', label: '分隔线', hint: '---', fits: (s) => fits(s, 'horizontalRule'), run: (e) => void putBlock(e.state, (tr) => e.view.dispatch(tr), e.schema.nodes.horizontalRule!.create()) },
  ...NOTE_TEMPLATES.filter((t) => t.id !== 'gallery').map((t): InsertItem => ({ id: `start:${t.id}`, group: 'start', label: t.label, hint: t.hint, also: '架子 示例', fits: (s) => !inCell(s) && fits(s, 'heading'), run: (e) => start(e, t.entries()) })),
]
/** 点了会掷的一列：骰式、几率一直有，其余由规则体系登记。灰字 = 直接打这几个字也会变。 */
export const insertItems = (spec: SystemNotesSpec | null): readonly InsertItem[] => {
  const own = (spec?.pills ?? []).map((p) => pill(p.id, p.label, p.sample)), chance = pill('chance', '几率', '25% 几率', '概率'), at = own.findIndex((p) => p.id === 'pill-recharge')
  const rolls: InsertItem = { id: 'roll-table', group: 'roll', label: '随机表', hint: '左上角填 d6', also: '骰表 掷表', fits: (s) => fits(s, 'table'), run: table('d6') }
  return [pill('dice', '骰式', '2d6+3', '骰子'), ...(at < 0 ? [...own, chance] : [...own.slice(0, at), chance, ...own.slice(at)]), rolls, ...FIXED]
}
export const GROUPS: ReadonlyArray<{ id: InsertItem['group']; label: string }> = [{ id: 'roll', label: '点了会掷' }, { id: 'look', label: '点了会看' }, { id: 'block', label: '版式' }]
/** 打了字以后先指着哪一条：名字正好是这几个字的，其次名字拿这几个字开头的，再不然第一条（别的叫法里带着的不抢在前面）。 */
export function firstFor(l: readonly { label: string; alias?: string }[], query: string): number {
  const q = query.trim().toLowerCase(), at = (ok: (s: string) => boolean): number => l.findIndex((i) => ok(i.label.toLowerCase()) || (!!i.alias && ok(i.alias.toLowerCase())))
  if (!q) return 0
  const same = at((s) => s === q)
  return Math.max(0, same >= 0 ? same : at((s) => s.startsWith(q)))
}
/** 在这里能加的；query = 接着打的字，按名字、灰字、别的叫法筛。 */
export function itemsFor(s: EditorState, query: string, items: readonly InsertItem[]): InsertItem[] {
  const q = query.trim().toLowerCase(), all = q ? items.flatMap((i) => i.sub ?? [i]) : items
  return all.filter((i) => i.fits(s) && (!q || `${i.label} ${i.hint ?? ''} ${i.also ?? ''}`.toLowerCase().includes(q)))
}
