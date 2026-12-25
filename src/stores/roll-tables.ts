// 随机表的抽取（稿 §5.4.15）：中哪行、划掉、接着掷。资料库的表和笔记里的表共用这一份；能不能掷、掷点数两边各用各的。
// 抽过哪几行和资料库的表的设置在战役数据 rollTables 里；笔记的表的设置跟着表存在正文里（table.trpgRoll）。地图事件（P8-7）以后也调这里。
import { defineStore } from 'pinia'
import { computed } from 'vue'
import { formulaRange, hitRow, rollCellOf, rollTableOf } from '../core/rolltable'
import { pillTarget } from '../core/map/note-doc'
import { pillText } from '../core/map/note-pill'
import { parseTarget } from '../core/map/note-tags'
import { cellsOf, libraryKey, refsIn, rowPrints, rowsOf, tableContent, writeDice } from '../core/table-draw'
import type { TableRollOptions } from '../library/runtime/frame/table-roll-commands'
import { getSource } from '../library/sources'
import { DRAW_TRIES, reachable } from '../library/table-roll'
import { isRollable, rollTable, tableName } from '../ui/libview/table-roll'
import { useAppStore } from './app'
import { useCampaignStore } from './campaign'
import { useDiceStore } from './dice'
import { useLibViewStore } from './libview'
import { useMapStore } from './map'

type Row = Record<string, unknown>
export type TableRef =
  | { from: 'library'; codeSet: string; table: Row; name: string }
  | { from: 'note'; /** 哪一篇；不知道就是空的（不记抽过的）。 */ note: string; table: Row; name: string }
export interface DrawnRoll { /** 名字生成器的列名。 */ column: string | null; formula: string; total: number; /** 第几行（不算表头）；没写到的号 = null。 */ row: number | null; /** 除了号以外的各格，骰子已经写进字里。 */ cells: unknown[] }
export interface NextRef { ref: TableRef; name: string; key: string; /** 写在盖着的字里：点开以后才给。 */ hidden: boolean }
export interface Done {
  status: 'done'; ref: TableRef; name: string; rolls: DrawnRoll[]
  /** 这一次划掉的那一行。 */
  struck: { key: string; print: string } | null
  next: NextRef[]; subs: Done[]
  /** 为什么停。 */
  notes: string[]
  /** 这张表开着划掉，但窗口只能看。 */
  unstruck: boolean
  /** 这一串是不是一次掷完。 */
  auto: boolean
}
export interface DrawOptions { formulaIndex?: number; promptValues?: number[]; /** 子表一次掷完；不给就照这张表的设置。 */ auto?: boolean }
export type Drawn = Done
  | { status: 'choose'; name: string; options: Array<{ formula: string }> }
  | { status: 'needs-input'; name: string; formula: string; prompts: Array<{ title: string | null; default: number; min: number; max: number | null }> }
  | { status: 'stop'; name: string; message: string }
export interface TableState { once: boolean; all: boolean; left: number; total: number; drawnRows: number[] }
interface Stored { once?: true; all?: true; drawn?: string[] }

const object = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const LAYERS = 5

export const useRollTablesStore = defineStore('rollTables', () => {
  const campaign = useCampaignStore()
  const records = computed(() => (campaign.workspace?.data.rollTables ?? {}) as Record<string, Stored>)
  /** 能记、能改设置：有战役、窗口能写。 */
  const writable = computed(() => campaign.hasCampaign && !campaign.readOnly)

  const noteId = (ref: TableRef): string | null => (ref.from === 'note' && ref.note && object(ref.table.trpgRoll) && typeof ref.table.trpgRoll.id === 'string' ? ref.table.trpgRoll.id : null)
  /** 进度记在哪个键上；记不了 = null。 */
  const storeKey = (ref: TableRef): string | null => (ref.from === 'library' ? libraryKey(ref.table) : noteId(ref) === null ? null : `note:${ref.note}:${noteId(ref)}`)
  /** 认一张表（绕回掷过的表时用）。 */
  const tableKey = (ref: TableRef): string => (ref.from === 'library' ? libraryKey(ref.table) : `note:${ref.note}:${tableContent(ref.table)}`)

  function write(key: string, change: (v: Stored) => Stored): void {
    campaign.updateData((data) => {
      const all = { ...((data.rollTables ?? {}) as Record<string, Stored>) }, next = change({ ...all[key] })
      if (!next.drawn?.length) delete next.drawn
      if (!next.once) delete next.once
      if (!next.all) delete next.all
      if (Object.keys(next).length) all[key] = next; else delete all[key]
      const out: Row = { ...data }
      if (Object.keys(all).length) out.rollTables = all; else delete out.rollTables
      return out
    })
  }

  function stateOf(ref: TableRef): TableState {
    const key = storeKey(ref), record = key ? records.value[key] : undefined
    const set = (ref.from === 'library' ? record : ref.table.trpgRoll) as { once?: boolean; all?: boolean } | undefined
    const once = !!set?.once && !ref.table.isNameGenerator, all = !!set?.all
    const numbered = rowsOf(ref.table).map((cells, i) => (rollCellOf(cells[0]) ? i : -1)).filter((i) => i >= 0)
    const drawn = new Set(once ? record?.drawn : [])
    const prints = drawn.size ? rowPrints(ref.table) : []
    const drawnRows = drawn.size ? numbered.filter((i) => drawn.has(prints[i]!)) : []
    return { once, all, total: numbered.length, left: numbered.length - drawnRows.length, drawnRows }
  }

  /** 开着划掉、又都抽过了：[掷] 和 [＋再抽一条] 都不能点。 */
  function usedUp(ref: TableRef): boolean { const s = stateOf(ref); return s.once && s.total > 0 && !s.left }

  function setOption(ref: TableRef, option: 'once' | 'all', on: boolean): void {
    if (ref.from === 'library') write(libraryKey(ref.table), (v) => ({ ...v, [option]: on || undefined }))
  }

  /** 重新开始抽；交回撤销。 */
  function restart(ref: TableRef): () => void {
    const key = storeKey(ref), before = key ? records.value[key]?.drawn : undefined
    if (!key || !before?.length) return () => {}
    write(key, (v) => ({ ...v, drawn: undefined }))
    return () => write(key, (v) => ({ ...v, drawn: [...new Set([...before, ...(v.drawn ?? [])])] }))
  }

  /** 这一条连它带出来的，划掉的都还回去。 */
  function putBack(done: Done): void {
    for (const sub of done.subs) putBack(sub)
    const s = done.struck
    if (s && writable.value) write(s.key, (v) => ({ ...v, drawn: v.drawn?.filter((p) => p !== s.print) }))
  }

  async function total(formula: string): Promise<number> {
    const r = await useDiceStore().rollFormula(formula)
    if (r.status !== 'complete') throw new Error(`${formula} 这次没掷出来${'reason' in r ? `：${r.reason}` : 'error' in r ? `：${r.error}` : ''}`)
    return r.total
  }

  /** 战役资料库用哪套（中 / 英）；没有战役 = null。 */
  async function campaignCodeSet(): Promise<string | null> {
    const shown = useLibViewStore().campaignLib
    if (shown) return shown.codeSet
    const owner = campaign.owner?.ownerKey, saves = useAppStore().svc().backend.kernelSave
    return owner && (await saves.read(owner)) ? (await saves.libraryOf(owner)).codeSet : null
  }
  /** 笔记的表里写着的 {@table …}（粘进来的、从书里导进来的）；没装资料库当认不出来。 */
  async function noteTagRef(content: string): Promise<TableRef | null> {
    const codeSet = await campaignCodeSet()
    return codeSet && (await useAppStore().svc().backend.library.service.officialInstalled(codeSet)) ? libraryRef(codeSet, content) : null
  }
  /** 资料库的表里写的 {@table …}：位置和原件照链接旁边那个 [掷] 的查法。 */
  async function libraryRef(codeSet: string, content: string): Promise<TableRef | null> {
    const svc = useAppStore().svc(), library = svc.backend.library
    const meta = await library.links.resolveTag(codeSet, '@table', content)
    if (meta?.located?.kind !== 'entry' || !['table', 'embeddedTable'].includes(meta.located.prop)) return null
    const item = (await library.scoped.storedItem(meta.located))?.item as Row | undefined
    if (!item || !(await isRollable(svc, codeSet, item))) return null
    return { from: 'library', codeSet, table: item, name: tableName(item) || meta.displayText }
  }
  /** 一篇正文里第一张能掷的表；限知下整张盖着的不算。 */
  function firstTable(v: unknown, cover: boolean): Row | null {
    if (Array.isArray(v)) { for (const x of v) { const t = firstTable(x, cover); if (t) return t } return null }
    if (!object(v) || (cover && v.type === 'trpgSecret')) return null
    return v.type === 'table' && rollTableOf(v) ? v : firstTable(v.entries ?? v.items ?? v.entry, cover)
  }
  /** 笔记里的链接指着的表：另一篇、某个标题，或资料库里的表。 */
  async function linked(raw: string): Promise<TableRef | null> {
    const to = pillTarget(raw), t = to ? parseTarget(to) : null
    if (t?.kind === 'note' || t?.kind === 'heading') {
      const map = useMapStore(), n = map.visibleById.get(t.note), p = n?.pages.find((x) => x.id === t.page) ?? n?.pages[0] // 限知下看不到的那篇：当没有
      const table = p ? firstTable(map.noteById.get(t.note)?.pages.find((x) => x.id === p.id)?.entries, map.local?.sight === 'limited') : null
      return table ? { from: 'note', note: t.note, table, name: String(table.caption || n!.name) } : null
    }
    if (t?.kind === 'entry' && t.prop === 'table') {
      const lib = useLibViewStore().campaignLib
      const d = lib ? await useAppStore().svc().backend.library.scoped.detail(lib, { set: t.set, prop: t.prop, hash: t.hash }, { browse: true }) : null
      const item = d && 'item' in d ? (d.item as Row | null) : null
      return item && rollTableOf(item) ? { from: 'library', codeSet: getSource(t.set).codeSet, table: item, name: String(item.name ?? pillText(raw)) } : null
    }
    return null
  }

  /** 中的那行指着几张能掷的表；同一张只算一次。认不出来的不给。 */
  async function nextOf(ref: TableRef, cells: unknown[]): Promise<NextRef[]> {
    const out: NextRef[] = []
    for (const r of refsIn(cells, new Set(ref.from === 'library' ? ['table'] : ['link', 'table']))) {
      let to: TableRef | null = null
      try { to = ref.from === 'library' ? await libraryRef(ref.codeSet, r.content) : r.tag === 'table' ? await noteTagRef(r.content) : await linked(r.raw) } catch (e) { console.warn('[trpg-assistant] 这个链接指着的表没能读出来', r.raw, e) }
      if (!to) continue
      const key = tableKey(to), had = out.find((x) => x.key === key)
      if (had) had.hidden &&= r.hidden
      else out.push({ ref: to, name: to.name, key, hidden: r.hidden })
    }
    return out
  }

  /** 掷一次，不管子表。 */
  async function single(ref: TableRef, opts: DrawOptions, auto: boolean): Promise<Drawn> {
    const name = ref.name, state = stateOf(ref), key = storeKey(ref)
    const prints = state.once ? rowPrints(ref.table) : []
    const gone = new Set(state.once && key ? records.value[key]?.drawn : [])
    const allow = state.once ? prints.map((p, i) => (gone.has(p) ? -1 : i)).filter((i) => i >= 0) : undefined
    const stop = (message: string): Drawn => ({ status: 'stop', name, message })
    const exhausted = (): Drawn => stop(name ? `《${name}》都抽过了` : '都抽过了')
    const rolls: DrawnRoll[] = [], raw: unknown[] = []
    if (ref.from === 'library') {
      const options: TableRollOptions = { formulaIndex: opts.formulaIndex, promptValues: opts.promptValues, allow }
      const r = await rollTable(useAppStore().svc(), ref.codeSet, ref.table, options)
      if (r.status === 'choose') return { status: 'choose', name, options: r.options }
      if (r.status === 'needs-input') return { status: 'needs-input', name, formula: r.formula, prompts: r.prompts }
      if (r.status === 'exhausted') return exhausted()
      if (r.status !== 'complete') return stop(r.status === 'stuck' ? '这次没掷到，再点一下' : `这张表掷不了：${r.status === 'not-rollable' ? '没有骰式' : r.status === 'missing' ? r.reason : r.error}`)
      for (const c of r.rolls) {
        raw.push(c.cells)
        // 掷骰范围格子（「01–04」）上面已经写着掷出几了
        rolls.push({ column: c.label, formula: c.formula, total: c.total, row: c.rowIndex, cells: (c.shown ?? c.cells).filter((x) => !(object(x) && x.type === 'cell' && !('entry' in x))) })
      }
    } else {
      const t = rollTableOf(ref.table)
      if (!t) return stop('这张表现在掷不了')
      if (allow && !reachable(t.rolls, allow, formulaRange(t.formula))) return exhausted()
      let tries = 0, sum: number, row: number | null
      do {
        if (tries++ >= DRAW_TRIES) return stop('这次没掷到，再点一下')
        sum = await total(t.formula)
        row = hitRow(t, sum)
      } while (allow && row !== null && !allow.includes(row))
      const cells = row === null ? [] : cellsOf((ref.table.rows as unknown[])[row]).slice(1)
      raw.push(cells)
      rolls.push({ column: null, formula: t.formula, total: sum, row, cells: await writeDice(cells, total) as unknown[] })
    }
    const next = await nextOf(ref, raw), row = rolls[0]?.row ?? null
    let struck: Done['struck'] = null
    if (state.once && key && row !== null && writable.value) {
      const print = prints[row]!
      struck = { key, print }
      write(key, (v) => ({ ...v, drawn: [...new Set([...(v.drawn ?? []), print])] }))
    }
    return { status: 'done', ref, name, rolls, struck, next, subs: [], notes: [], unstruck: state.once && campaign.readOnly, auto }
  }

  async function chain(ref: TableRef, opts: DrawOptions, auto: boolean, path: string[]): Promise<Drawn> {
    const done = await single(ref, opts, auto)
    if (done.status !== 'done' || !auto) return done
    for (const n of [...done.next]) {
      if (n.hidden) continue
      const drop = (): void => { done.next = done.next.filter((x) => x !== n) }
      if (path.includes(n.key)) { done.notes.push(`《${n.name}》前面掷过了，停在这里`); drop(); continue }
      if (path.length > LAYERS) { done.notes.push('接了五层，停在这里'); continue } // 按钮留着
      const sub = await chain(n.ref, {}, auto, [...path, n.key])
      if (sub.status === 'done') { done.subs.push(sub); drop() }
      else if (sub.status === 'stop') { done.notes.push(sub.message); drop() }
      // 要先选骰式、填数的：停在它那里，按钮留着
    }
    return done
  }

  /** 掷一次；该划掉的划掉；开了一次掷完的，指着的子表接着掷。 */
  const draw = (ref: TableRef, opts: DrawOptions = {}): Promise<Drawn> => chain(ref, opts, opts.auto ?? stateOf(ref).all, [tableKey(ref)])

  return { writable, stateOf, usedUp, setOption, restart, putBack, draw }
})
