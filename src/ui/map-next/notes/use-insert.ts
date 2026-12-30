// 从正文去各自的界面里挑（稿 §5.5.2）：插引用、换成别的、给表格加几行。挑完一次写进编辑器、一步撤销；取消了光标回原处。
import { ref } from 'vue'
import type { Editor } from '@tiptap/core'
import { closeHistory } from '@tiptap/pm/history'
import type { Node as PMNode } from '@tiptap/pm/model'
import { NodeSelection, TextSelection, type Transaction } from '@tiptap/pm/state'
import { lookOfCard } from '../../../core/map/note-card'
import { isNameOf } from '../../../core/map/note-tags'
import { findPart, headingText, readerChapters } from '../../../library/reader-content'
import { getSource } from '../../../library/sources'
import { systemNotes, type SystemNotesSpec } from '../../../rules/system-modules'
import { useAppStore } from '../../../stores/app'
import { useCampaignStore } from '../../../stores/campaign'
import { useLibViewStore } from '../../../stores/libview'
import type { Picked, PickJob } from '../../../stores/pick'
import { pickActors, pickLibrary } from '../../kit/open-pick'
import { pickOnMap } from '../map-pick'
import { fits, inCell, putBlocks } from './commands'
import { pickNotes } from './pick-notes'
import { canCard, canRow, colsFor, fitCols, isBookKey, noRef, pillOf, seekOf, type BookSpot, type Look, type Pill, type RefRow, type Seek } from './ref-insert'
import type { Ask } from './suggest'
import { addRows, cellPos, hasHead, nodeOn, sizeOf, tableInfo } from './table/ops'
import { toCard } from './use-cards'

type Row = Record<string, unknown>
const GONE = '这篇笔记已经关了'
const go = (where: Seek, job: PickJob): void => { if (where === 'library') pickLibrary(job); else if (where === 'actors') pickActors(job); else if (where === 'map') pickOnMap(job); else pickNotes(job, true) }

export function useInsert(o: { editor: () => Editor; spec: () => SystemNotesSpec | null }) {
  const app = useAppStore(), lib = useLibViewStore(), library = () => app.svc().backend.library
  const alive = (e: Editor) => (): string | null => (e.isDestroyed ? GONE : null)
  /** 挑的那一页关好以后，焦点回到正文。 */
  const back = (e: Editor) => (): void => { setTimeout(() => { if (!e.isDestroyed) e.view.focus() }, 80) }
  const pillNode = (e: Editor, p: Pill): PMNode => e.schema.nodes.pill!.create({ raw: p.raw, text: p.text })

  /** 书里的一章、一节在作者的目录里排第几。 */
  async function spotIn(set: string, prop: string, id: string, part: string): Promise<BookSpot> {
    const got = await library().service.corpus(set, prop, id) as Record<string, { data?: unknown[]; contents?: Parameters<typeof readerChapters>[1] } | undefined>, data = got[`${prop}Data`]?.data
    const chapters = Array.isArray(data) ? readerChapters(data, got[prop]?.contents) : [], hit = findPart(chapters, part.slice(4))
    if (!hit) throw new Error('这本书里找不到这一节')
    const h = hit.heading === null ? null : chapters[hit.chapter]!.headings[hit.heading]!
    return { chapter: hit.chapter, ...(h ? { section: headingText(h.name), ...(h.index ? { index: h.index } : {}) } : {}) }
  }
  const pill = async (p: Picked, label?: string): Promise<Pill> => pillOf(p, label, p.to.kind === 'entry' && p.to.part ? await spotIn(p.to.set, p.to.prop, p.to.hash, p.to.part) : null)
  async function rowOf(p: Picked): Promise<RefRow> {
    const t = p.to
    if (t.kind !== 'entry') throw new Error(`「${p.name}」列不成表`)
    const c = lib.campaignLib, d = c ? await library().scoped.detail(c, { set: t.set, prop: t.prop, hash: t.hash }, { browse: true }) : null, item = d && 'item' in d ? d.item as Row | null : null
    if (!item) throw new Error(`「${p.name}」现在读不到，多半是没装这本书`)
    return { hash: t.hash, pill: pillOf(p), source: String(item.source ?? ''), item }
  }
  const listOf = (set: string, prop: string) => library().sorting.cells(getSource(set).codeSet, prop)
  const cell = (e: Editor, type: 'tableHeader' | 'tableCell', v: string | Pill): PMNode => { const N = e.schema.nodes; return N[type]!.create(null, N.paragraph!.create(null, typeof v === 'string' ? (v ? e.schema.text(v) : null) : pillNode(e, v))) }
  /** 挑来的几条 → 表，一类一张。 */
  async function tables(e: Editor, l: readonly Picked[]): Promise<PMNode[]> {
    const by = new Map<string, Picked[]>()
    for (const p of l) if (p.to.kind === 'entry') { const k = `${p.to.set}|${p.to.prop}`; by.set(k, [...(by.get(k) ?? []), p]) }
    return Promise.all([...by.values()].map(async (group) => {
      const t = group[0]!.to as Extract<Picked['to'], { kind: 'entry' }>, own = o.spec()?.cardFields[t.prop]?.length, cols = colsFor(t.prop, o.spec(), own ? null : await listOf(t.set, t.prop)), rows = await Promise.all(group.map(rowOf)), N = e.schema.nodes
      return N.table!.create(null, [N.tableRow!.create(null, ['名字', ...cols.map((c) => c.label)].map((s) => cell(e, 'tableHeader', s))), ...rows.map((r) => N.tableRow!.create(null, [cell(e, 'tableCell', r.pill), ...cols.map((c) => cell(e, 'tableCell', c.of(r)))]))])
    }))
  }

  /** ＋插入 中间那一列、@ 单子最下面两行。ask = 打 @ 出来的，插进去时换掉“@灰”那几个字；选中着字的，字还在，连到挑的那一个。 */
  function insert(where: Seek | 'table', ask: Ask | null = null): void {
    const e = o.editor(), s = e.state, typed = ask ? `${ask.char}${ask.query}` : '', span = ask ? ask.range : { from: s.selection.from, to: s.selection.to }
    const word = !ask && s.selection instanceof TextSelection && s.selection.$from.sameParent(s.selection.$to) ? s.doc.textBetween(span.from, span.to).trim() : ''
    const look = ref<Look>(where === 'table' ? 'table' : 'name')
    const no = (l: Look, picked: readonly Picked[]): string => {
      if (l === 'name') return ''
      if (word) return '选中的字只能连成名字'
      if (inCell(s)) return '格子里只能放名字'
      if (!fits(s, l === 'table' ? 'table' : 'card')) return '这里只能放名字'
      const bad = picked.find((p) => !(l === 'table' ? canRow(p) : canCard(p)))
      return bad ? `「${bad.name}」${l === 'table' ? '列不成表' : '放不成卡片'}` : ''
    }
    async function finish(l: readonly Picked[]): Promise<void> {
      const how = no(look.value, l) ? 'name' : look.value
      const blocks = how === 'name' ? [] : how === 'table' ? await tables(e, l) : await Promise.all(l.map(async (p) => e.schema.nodes.card!.create({ data: await toCard(pillOf(p).raw, p.name, how) })))
      const pills = how === 'name' ? await Promise.all(l.map((p) => pill(p, word || undefined))) : []
      if (e.isDestroyed) throw new Error(GONE)
      const st = e.state, size = st.doc.content.size, from = Math.min(span.from, size), to = Math.min(span.to, size), swap = !!word || (!!ask && st.doc.textBetween(from, to) === typed), tr = st.tr
      if (how === 'name') {
        const $a = st.doc.resolve(from), marks = $a.marksAcross(st.doc.resolve(to)) ?? $a.marks(), nodes = pills.flatMap((p, i) => [...(i ? [e.schema.text('、', marks)] : []), pillNode(e, p).mark(marks)])
        if (swap) tr.replaceWith(from, to, nodes); else tr.insert(to, nodes)
        const end = (swap ? from : to) + nodes.reduce((n, x) => n + x.nodeSize, 0)
        e.view.dispatch(closeHistory(tr).setSelection(TextSelection.create(tr.doc, end)).scrollIntoView())
        return
      }
      if (swap) tr.delete(from, to)
      tr.setSelection(TextSelection.near(tr.doc.resolve(swap ? from : to)))
      let done: Transaction | null = null
      if (!putBlocks(st.apply(tr), (t) => { done = t }, blocks) || !done) throw new Error('这里放不下，放成名字再试')
      const d = done as Transaction
      d.steps.forEach((x) => tr.step(x))
      e.view.dispatch(closeHistory(tr).setSelection(TextSelection.near(tr.doc.resolve(d.selection.from))).scrollIntoView())
    }
    const allowed = where === 'map'
      ? (['name', 'card'] as const)
      : where === 'actors' || where === 'notes'
        ? (['name', 'card', 'full'] as const)
        : undefined
    go(where === 'table' ? 'library' : where, {
      mode: 'ref',
      title: word ? `把“${word.length > 12 ? `${word.slice(0, 12)}…` : word}”连到` : '引用',
      done: '插进正文',
      ...(where === 'map' ? { doneText: (n: number) => (n ? `插入 ${n} 项` : '插入引用') } : {}),
      many: !word,
      state: (k) => { const w = noRef(k); return w ? { no: w } : null },
      lost: alive(e),
      finish,
      ended: back(e),
      looks: { at: look, no, ...(allowed ? { allowed } : {}) },
      quick: true,
    })
  }

  /** 名字小窗里的 换成别的…：自己写的显示字不变，写的就是它名字的跟着换。name = 它现在叫什么。 */
  function swapPill(pos: number, was: Pill, shown: string, name: string | null): void {
    const e = o.editor(), where = seekOf(was.raw)
    if (!where) return
    const own = name !== null && shown !== '' && !isNameOf(shown, name) ? shown : undefined
    go(where, { title: `把「${shown || name || '它'}」换成…`, done: '换成它', many: false, quick: true, state: (k) => { const w = noRef(k); return w ? { no: w } : null }, lost: alive(e), ended: back(e), finish: async (l) => {
      const next = await pill(l[0]!, own), n = e.isDestroyed ? null : e.state.doc.nodeAt(pos)
      if (n?.type.name !== 'pill' || n.attrs.raw !== was.raw) throw new Error('正文里那颗名字已经不在了')
      const tr = closeHistory(e.state.tr.setNodeMarkup(pos, null, { raw: next.raw, text: next.text }, n.marks))
      e.view.dispatch(tr.setSelection(TextSelection.create(tr.doc, pos + 1)))
    } })
  }
  /** 卡片、整张上的 换成别的…：样子不变，自己改过的显示字也不变。 */
  function swapCard(pos: number, data: Row): void {
    const e = o.editor(), where: Seek | null = data.type === 'statblock' ? 'library' : typeof data.ref === 'string' ? seekOf(`{@link x|${data.ref}}`) : null
    if (!where) return
    go(where, { title: `把「${String(data.displayName ?? data.name ?? '它')}」换成…`, done: '换成它', many: false, lost: alive(e), ended: back(e),
      state: (k) => { const w = noRef(k) ?? (isBookKey(k) ? '书和章节放不成卡片' : null); return w ? { no: w } : null },
      finish: async (l) => {
        const p = l[0]!
        if (!canCard(p)) throw new Error(`「${p.name}」放不成卡片`)
        const own = typeof data.displayName === 'string' ? { displayName: data.displayName } : {}, next = { ...await toCard(pillOf(p).raw, p.name, lookOfCard(data)), ...own }
        if (e.isDestroyed || e.state.doc.nodeAt(pos)?.type.name !== 'card') throw new Error('正文里那张卡片已经不在了')
        const tr = closeHistory(e.state.tr.setNodeAttribute(pos, 'data', next))
        e.view.dispatch(tr.setSelection(NodeSelection.create(tr.doc, pos)))
      } })
  }

  /** 从资料库加几行：表头对得上的列填上，对不上的空着；at = 加在第几行前面。 */
  function rows(pos: number, at: number): void {
    const e = o.editor(), table = nodeOn(e.state.doc, pos)
    if (table?.type.name !== 'table') return
    go('library', { title: '给这张表加几行', done: '加进表里', many: true, lost: alive(e), ended: back(e), state: (k) => { const w = noRef(k); return w || isBookKey(k) ? { no: '只有资料条目能加进表里' } : null }, finish: async (l) => {
      const now = await Promise.all(l.map(async (p) => ({ p, row: await rowOf(p) }))), cols = new Map<string, ReturnType<typeof colsFor>>()
      for (const { p } of now) if (p.to.kind === 'entry' && !cols.has(p.to.prop)) cols.set(p.to.prop, [...colsFor(p.to.prop, o.spec(), null), ...colsFor(p.to.prop, null, await listOf(p.to.set, p.to.prop))])
      const t = e.isDestroyed ? null : nodeOn(e.state.doc, pos)
      if (t?.type.name !== 'table') throw new Error('这张表已经不在了')
      const heads: string[] = [], first = Math.min(Math.max(at, hasHead(t) ? 1 : 0), sizeOf(t).rows), rolls = !!tableInfo(t).roll
      t.firstChild!.forEach((c) => heads.push(hasHead(t) ? c.textContent : ''))
      const tr = addRows(e.state, pos, first, now.length)
      for (let r = now.length - 1; r >= 0; r--) {
        const { p, row } = now[r]!, fit = fitCols(heads, cols.get((p.to as { prop: string }).prop)!, rolls)
        for (let c = heads.length - 1; c >= 0; c--) {
          const f = fit[c], v = f === 'name' ? row.pill : f?.of(row) ?? ''
          if (!v) continue
          const q = cellPos(tr.doc, { pos, row: first + r, col: c })
          tr.replaceWith(q + 1, q + tr.doc.nodeAt(q)!.nodeSize - 1, cell(e, 'tableCell', v).firstChild!)
        }
      }
      e.view.dispatch(closeHistory(tr))
    } })
  }
  return { insert, swapPill, swapCard, rows }
}
/** 表格菜单用：规则体系登记的列从当前战役取。 */
export function useTableRows(editor: () => Editor): (pos: number, at: number) => void {
  const app = useAppStore(), campaign = useCampaignStore()
  return useInsert({ editor, spec: () => (campaign.workspace ? systemNotes(app.svc().rules.get(campaign.workspace.ruleId)?.family) : null) }).rows
}
