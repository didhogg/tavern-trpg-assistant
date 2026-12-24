// 全库数据搜索的纯处理：命中行的显示名、按勾选的书过滤、按类别分组。搜索本身是后端 scoped.search（只交本战役看得见的）。
import type { ScopedSearchHit } from '../../library/scoped-search'
import type { Services } from '../../core/services'
import type { CampaignLibrary } from '../../library/scopes'
import type { CatalogRow } from '../../library/scoped'
import type { ShelfGroup } from '../../library/shelf'
import { SOURCES } from '../../library/sources'
import { authorName } from './pack-data'
import { isRegisteredCategory, registeredCategories } from './registry'

/** 作者索引里一条原样：cn 中文名、n 名称。读不到显示「未知」。 */
export const hitName = (h: Pick<ScopedSearchHit, 'doc'>): string => String(h.doc.cn ?? h.doc.n ?? '未知')
export const hitSource = (h: Pick<ScopedSearchHit, 'doc'>): string | null => (typeof h.doc.s === 'string' ? h.doc.s : null)

/** 去掉被取消勾选的书 / 包里的命中（没有来源的命中，如规则速查文档，一直保留）。 */
export function withoutUnchecked<T extends Pick<ScopedSearchHit, 'doc'>>(hits: T[], unchecked: ReadonlySet<string>): T[] {
  return hits.filter((h) => { const s = hitSource(h); return s === null || !unchecked.has(s) })
}

/** 命中里出现过的类别（带条数）；没登记的类别归"其他"。 */
export function hitCategories(hits: Array<Parameters<typeof hitCategoryKey>[0]>, labelOf: (prop: string) => string): Array<{ key: string; label: string; n: number }> {
  const count = new Map<string, number>()
  for (const h of hits) { const key = hitCategoryKey(h); count.set(key, (count.get(key) ?? 0) + 1) }
  return [...count].map(([key, n]) => ({ key, label: key === 'other' ? '其他' : key === BOOK_KEY ? '书' : labelOf(key), n })).sort((a, b) => b.n - a.n)
}
/** 整本的（书、冒险、规则速查）归在“书”。 */
export const BOOK_KEY = 'book'
export const hitCategoryKey = (h: Pick<ScopedSearchHit, 'prop'> & { target?: ScopedSearchHit['target'] }): string => (h.target && h.target.kind !== 'entry' ? BOOK_KEY : isRegisteredCategory(h.prop) ? h.prop : 'other')
const BOOK_NAMES: Record<string, string> = { adventure: '冒险', book: '书', document: '规则' }
/** 行里那个小标写什么。 */
export const hitBadge = (h: ScopedSearchHit, labelOf: (prop: string) => string): string => (h.target.kind === 'corpus' ? BOOK_NAMES[h.target.prop] ?? '书' : h.target.kind === 'document' ? BOOK_NAMES.document! : isRegisteredCategory(h.prop) ? labelOf(h.prop) : '其他')
/** 书架上开着的书、冒险 → 命中的样子：不打字时也翻得到。 */
export function bookHits(rows: readonly CatalogRow[]): ScopedSearchHit[] {
  const seen = new Set<string>()
  return rows.flatMap((r) => (r.corpora?.length ? r.corpora : r.id ? [{ prop: r.kind, id: r.id, name: r.name }] : []).flatMap((c): ScopedSearchHit[] => {
    const key = `${r.set}|${c.prop}|${c.id}`
    if (seen.has(key)) return []
    seen.add(key)
    return [{ score: 0, prop: c.prop, doc: { n: c.name, s: r.source } as ScopedSearchHit['doc'], ref: { set: r.set, prop: c.prop, hash: c.id }, reason: r.view.reason, target: { kind: 'corpus', prop: c.prop, id: c.id, source: r.source, set: r.set } }]
  }))
}

/**
 * 没输入关键字时显示本战役看得见的全部条目（和包弹窗同一种取法：每类一次作者查询，分批并行，边取边给界面）。
 * 每条造成一个"命中"的样子（score 0），列表行就和搜索结果共用同一套显示。
 */
/** 上一次「全部条目」的结果：库版本（发布编号 + 库写入次数）和选书都没变就直接用（P7-6：打开全库搜索不再每次重列）。 */
let lastAll: { key: string; hits: Promise<ScopedSearchHit[]> } | null = null
export async function loadAllHits(s: Services, c: CampaignLibrary, onPart: (hits: ScopedSearchHit[]) => void): Promise<ScopedSearchHit[]> {
  const lib = s.backend.library
  const key = JSON.stringify([(await lib.currentView()).id, lib.scoped.displayVersion, c])
  if (lastAll?.key === key) { const hits = await lastAll.hits; onPart(hits); return hits }
  const hits = listAllHits(s, c, onPart)
  lastAll = { key, hits }
  hits.catch(() => { if (lastAll?.hits === hits) lastAll = null })
  return hits
}

async function listAllHits(s: Services, c: CampaignLibrary, onPart: (hits: ScopedSearchHit[]) => void): Promise<ScopedSearchHit[]> {
  const sets = SOURCES.filter((x) => x.codeSet === c.codeSet).map((x) => x.id)
  const counts = new Map<string, number>()
  for (const id of sets) for (const [prop, n] of Object.entries(await s.backend.library.service.categories(id).catch(() => ({} as Record<string, number>)))) if (n > 0) counts.set(prop, (counts.get(prop) ?? 0) + n)
  const props = registeredCategories([...counts.keys()].map((prop) => ({ prop }))).map((x) => x.prop)
  const out: ScopedSearchHit[] = []
  // 第一批只取两类，先让列表出来；之后每批六类
  for (let i = 0, size = 2; i < props.length; i += size, size = 6) {
    const parts = await Promise.all(props.slice(i, i + size).map(async (prop) => Promise.all((await s.backend.library.scoped.query(c, prop, { expand: true })).map(async (r): Promise<ScopedSearchHit> => ({ score: 0, prop, doc: { n: await authorName(s, c.codeSet, prop, r.item), s: r.source }, ref: r.ref, reason: r.reason, target: { kind: 'entry' }, variant: r.variant })))))
    for (const part of parts) out.push(...part)
    onPart([...out])
  }
  return out
}

/** 「书目范围」里的一行：一本书 / 冒险 / 一个包（包可能有多个来源，取消勾选时一起屏蔽）。 */
export interface ScopeRow { key: string; name: string; sources: string[]; row: CatalogRow }
export interface ScopeGroup { key: string; name: string; rows: ScopeRow[] }

/**
 * 书目范围的分组（P5-5 §11.3）：和用户在库里看到的一样登记式取——书架的分组（作者分组 + 自制内容），
 * 自己导入的包另成「我的库」一组；只列本战役开着的（搜索也只搜这些）。不手写分类或书目。
 */
export function searchScopeGroups(groups: readonly ShelfGroup[], mineIds: ReadonlySet<string>, isOn: (r: CatalogRow) => boolean): ScopeGroup[] {
  const usable = (r: CatalogRow): boolean => (r.downloaded || (r.kind === 'adventure' && r.count > 0)) && isOn(r)
  const row = (r: CatalogRow): ScopeRow => ({ key: r.pack ? `pack:${r.pack.docIdLocal}` : `${r.set}:${r.source}:${r.id ?? ''}`, name: r.name, sources: r.pack?.sources.length ? [...r.pack.sources] : [r.source], row: r })
  const all = groups.flatMap((g) => [...g.books, ...g.adventures])
  const isMine = (r: CatalogRow): boolean => !!r.pack && mineIds.has(r.pack.docIdLocal)
  const out: ScopeGroup[] = groups
    .map((g) => ({ key: g.group, name: g.name, rows: [...g.books, ...g.adventures].filter((r) => !isMine(r) && usable(r)).map(row) }))
  const mine = all.filter((r) => isMine(r) && usable(r)).map(row)
  if (mine.length) out.push({ key: 'mine', name: '我的库', rows: mine })
  return out.filter((g) => g.rows.length)
}
