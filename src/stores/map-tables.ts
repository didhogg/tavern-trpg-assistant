// 资料表的查询和写入（P8-rendering 支线 2，store）：有哪些表、按条件取行、一行的内容、谁指着谁、指定一列指向哪张表。
//   关系全部现算（core/map/content/table-query.ts），存档里只有用户指定的列指向。改格子走 stores/map.ts 的 editCell，和别的数据同一条路。
import { computed, type ComputedRef } from 'vue'
import type { useAppStore } from './app'
import { TableQuery, type RowQuery, type RowRef, type TableKey } from '../core/map/content/table-query'
import type { MapLayer } from '../core/map/layers'
import { notesWithTable } from '../core/map/note-table'
import { parseEditKey, setTableName as putTableName, setTableRef as putTableRef, tableRefsOf, useKeyOf, type SourceDoc } from '../core/map/sources/records'
import { sourceLayerId } from '../core/map/content/views'
import { MAP_FLAG } from '../core/map/data'
import { isSecret } from '../core/map/note-visibility'
import type { TableRef } from '../core/map/sources/types'
import { WriteError } from '../core/map/write-result'
import type { DrawStep } from '../core/map/draw-history'

interface Deps {
  app: ReturnType<typeof useAppStore>
  raw: ComputedRef<unknown>
  sources: ComputedRef<readonly SourceDoc[]>
  /** 没按限知去掉东西的全部图层。 */
  everyLayer: ComputedRef<readonly MapLayer[]>
  limited: () => boolean
  readOnly: ComputedRef<boolean>
  write: (fn: (map: unknown) => Record<string, unknown>) => void
  remember: (step: DrawStep) => void
}

export function useMapTables(d: Deps) {
  const svc = () => { const s = d.app.svc().mapContent; if (!s) throw new Error('这个环境没有地图读取后台线程'); return s }
  const hidden = computed(() => (d.limited() ? new Set(d.everyLayer.value.flatMap((l) => l.features.flatMap((f) => (f.gm ? [`${l.id}/${f.id}`] : [])))) : new Set<string>()))
  const query = new TableQuery({
    sources: () => d.sources.value, open: (s) => svc().open(s, d.sources.value), page: (l, item, offset, limit) => svc().page(l, item, offset, limit),
    // 设了秘密的原件笔记：整张表里它那一行也不露
    hidden: () => (secretRows.value.size ? new Set([...hidden.value, ...secretRows.value]) : hidden.value),
    said: (source, key) => saidNow(source, key),
  })
  /** 原件笔记变成了真笔记的：按真笔记现在的正文算（null = 删了，什么都不说；undefined = 没动过，按原件）。 */
  const saidNow = (source: string, key: string): unknown[] | null | undefined => {
    const to = d.sources.value.find((s) => s.id === source)?.notes?.[key]
    if (to === undefined) return undefined
    const note = journal().find((j) => j._id === to)
    if (!note || (d.limited() && isSecret(note))) return null
    return (Array.isArray(note.pages) ? note.pages as Array<Record<string, unknown>> : []).map((p) => (p.flags as Record<string, { entries?: unknown }> | undefined)?.[MAP_FLAG]?.entries ?? [])
  }
  const journal = (): Array<Record<string, unknown>> => { const j = (d.raw.value as { journal?: unknown } | null)?.journal; return Array.isArray(j) ? j as Array<Record<string, unknown>> : [] }
  const secretRows = computed(() => {
    const out = new Set<string>()
    if (!d.limited()) return out
    const secret = new Set(journal().filter((j) => isSecret(j)).map((j) => j._id))
    for (const s of d.sources.value) for (const [key, to] of Object.entries(s.notes ?? {})) {
      const at = secret.has(to) ? parseEditKey(key) : null
      // 只有表里的行需要按行藏（地点自己的说明只在笔记里）
      if (at) for (const u of s.uses) if (u.as === 'table' || s.reader === 'table' || s.reader === 'records') out.add(`${sourceLayerId(s.id, useKeyOf(u), at.item)}/${at.id}`)
    }
    return out
  })
  const tables = () => query.tables()
  /** 这几层上一共几个地点：来源里的加上手画的。 */
  const placesWhere = async (where: (layer: string) => boolean): Promise<number> => {
    const own = ((d.raw.value as { layers?: unknown[] } | null)?.layers ?? []) as Array<{ id?: unknown; data?: { features?: unknown[] } }>
    return own.filter((l) => where(String(l?.id))).reduce((n, l) => n + (l.data?.features?.length ?? 0), 0) + await query.placesWhere(where)
  }
  const tableRows = (t: TableKey, q?: RowQuery) => query.rows(t, q)
  const rowInfo = (ref: RowRef) => query.row(ref)
  const linksOut = (ref: RowRef) => query.out(ref)
  const linksBack = (ref: RowRef, page?: { role?: string; offset?: number; limit?: number }) => query.back(ref, page)
  const tableRefs = (t: TableKey) => query.refsOf(t)
  const columnValues = (t: TableKey, col: string) => query.values(t, col)
  const refCandidates = (t: TableKey, col: string) => query.refCandidates(t, col)
  const refValues = (t: TableKey, col: string, ids: readonly string[]) => query.refValues(t, col, ids)
  /** 哪几篇笔记放着这张表（删表以前列出来）。 */
  const tableNotes = (source: string) => notesWithTable((d.raw.value as { journal?: unknown } | null)?.journal, source)
  /** 指定 / 去掉（null）一列指向哪张表；一步撤销。 */
  function setTableRef(t: TableKey, col: string, to: TableRef['to'] | null): void {
    if (d.readOnly.value) throw new WriteError('readOnly', '这个窗口只能查看，不能修改')
    const s = d.sources.value.find((x) => x.id === t.source)
    if (!s) throw new WriteError('notFound', '这张表不在了')
    if (to && !d.sources.value.some((x) => x.id === to.source)) throw new WriteError('notFound', '要指向的那张表不在了')
    const was = tableRefsOf(s, t.item).find((r) => r.col === col)?.to ?? null
    if (JSON.stringify(was) === JSON.stringify(to)) return
    d.write((map) => putTableRef(map, t.source, t.item, col, to))
    d.remember({ target: { type: 'table-ref', source: t.source, item: t.item, col }, before: { to: was }, after: { to } })
  }
  /** 「用这一列当名字」；一步撤销。 */
  function setTableName(t: TableKey, col: string): void {
    if (d.readOnly.value) throw new WriteError('readOnly', '这个窗口只能查看，不能修改')
    const s = d.sources.value.find((x) => x.id === t.source)
    if (!s) throw new WriteError('notFound', '这张表不在了')
    const was = s.view[t.item]?.name ?? null
    if (was === col) return
    d.write((map) => putTableName(map, t.source, t.item, col))
    d.remember({ target: { type: 'table-name', source: t.source, item: t.item }, before: { name: was }, after: { name: col } })
  }
  /** 说着某个地点的那些行（原件行笔记从这里来）。 */
  const attachedRows = () => query.rowNotes()
  return { attachedRows, hiddenPlaces: hidden, setTableName, placesWhere, tables, tableRows, rowInfo, linksOut, linksBack, tableRefs, columnValues, refCandidates, refValues, tableNotes, setTableRef }
}
