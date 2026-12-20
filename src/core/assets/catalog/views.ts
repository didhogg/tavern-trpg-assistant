// 左栏上段的固定视图（设计 §R4.1）：全部 / 最近用过（30 天）/ 本战役在用 / 读不到的在线素材。
//   覆盖含内置图标、直接使用（不建卡）的资料库图 / 网址图在内的全部使用记录（B9 / B10）：直接使用的不会自动塞进我的素材，
//   这里照实列出来，来历（origin）带着，界面 [⋯]「存到我的素材…」就能存（AssetTargets.draftFromOrigin）。
import type { RecentEntry } from '../recent'
import type { AssetCard } from '../records'
import { builtinCardId } from './builtin'
import { cardItem, type MineData } from './mine'
import type { CampaignUse, CatalogFilter, CatalogItem, OwnUse, QueryPage, QueryResult } from './types'
import { DEFAULT_LIMIT } from './types'

export const RECENT_DAYS = 30
const DAY = 86_400_000

/** 直接使用过的（没建卡）怎么再用一次。 */
function recentItem(e: RecentEntry): CatalogItem {
  const s = e.source
  const base = { key: `recent:${e.key}`, name: e.name, srcs: [e.src] }
  if (s?.kind === 'library') return { ...base, input: { kind: 'library', set: s.set, prop: s.prop, entry: s.entry, href: s.href, role: s.role, candidates: s.candidates, name: e.name, ...(s.title ? { title: s.title } : {}), ...(s.credit ? { credit: s.credit } : {}) }, badge: 'library', origin: { kind: 'library', set: s.set, prop: s.prop, entry: s.entry, href: s.href, role: s.role, candidates: s.candidates, label: e.name } }
  if (s?.kind === 'online') return { ...base, input: { kind: 'url', url: s.url }, badge: 'link', origin: { kind: 'online', label: s.url } }
  return { ...base, input: { kind: 'stored', src: e.src, name: e.name, origin: { kind: s?.kind === 'builtin' ? 'builtin' : 'local', label: e.name } } }
}

const campaignItem = (u: CampaignUse, i: number): CatalogItem => ({
  key: `camp:${i}:${u.src}`, name: u.name, srcs: [u.copy ?? u.src], origin: u.origin,
  input: { kind: 'stored', src: u.src, ...(u.copy ? { copy: u.copy } : {}), name: u.name, origin: u.origin },
  ...(u.count !== undefined ? { corner: `${u.count} 件` } : {}),
  ...(u.origin.kind === 'library' ? { badge: 'library' as const } : u.origin.kind === 'builtin' ? { badge: 'builtin' as const } : u.origin.kind === 'online' ? { badge: 'link' as const } : {}),
})

const ownItem = (u: OwnUse): CatalogItem => ({
  key: `own:${u.src}`, name: u.name, sub: u.source, srcs: [u.src], ...(u.count !== undefined ? { corner: `${u.count} 件` } : {}), origin: { kind: 'local', label: u.name }, badge: 'own',
  input: { kind: 'stored', src: u.src, name: u.name, origin: { kind: 'local', label: u.name } },
})

export interface ViewDeps { recent: (use?: string) => Promise<RecentEntry[]>; now: () => number }

const matchUse = (c: AssetCard, use: string): boolean => c.uses.some((u) => u.use === use)

/** 一个固定视图里的全部格子（已按时间 / 原顺序排好）。 */
export async function viewItems(d: MineData, f: CatalogFilter, deps: ViewDeps): Promise<CatalogItem[]> {
  const use = f.use === 'all' ? null : f.use
  if (f.view === 'campaign') return (f.campaign ?? []).map(campaignItem)
  if (f.view === 'own') return (f.own ?? []).map(ownItem)
  if (f.view === 'unreachable') {
    return d.cards.filter((c) => c.health?.ok === false && (c.source.kind === 'online' || c.source.kind === 'library') && (!use || matchUse(c, use))).map((c) => cardItem(d, c, use))
  }
  // recent
  const since = deps.now() - RECENT_DAYS * DAY
  const byId = new Map(d.cards.map((c) => [c.id, c]))
  const rows: Array<{ at: number; item: CatalogItem; key: string }> = []
  const seen = new Set<string>()
  for (const e of (await deps.recent(use ?? undefined)).filter((x) => x.at >= since)) {
    const card = e.card ? byId.get(e.card) : e.source?.kind === 'builtin' ? byId.get(builtinCardId(e.source.pack, e.source.id)) : undefined
    const key = card ? `card:${card.id}` : e.key
    if (seen.has(key)) continue
    seen.add(key)
    rows.push({ at: e.at, key, item: card ? cardItem(d, card, use) : recentItem(e) })
  }
  for (const c of d.cards) {
    if (!c.usedAt || c.usedAt < since || seen.has(`card:${c.id}`) || (use && !matchUse(c, use))) continue
    seen.add(`card:${c.id}`)
    rows.push({ at: c.usedAt, key: c.id, item: cardItem(d, c, use) })
  }
  return rows.sort((a, b) => b.at - a.at).map((r) => r.item)
}

/** 固定视图分页（名字搜索照常生效）。 */
export function pageOfItems(items: readonly CatalogItem[], f: CatalogFilter, page: QueryPage = {}): QueryResult {
  const q = (f.q ?? '').normalize('NFKC').trim().toLowerCase()
  const list = q ? items.filter((i) => `${i.name} ${i.sub ?? ''}`.toLowerCase().includes(q)) : items
  const start = Number(page.cursor ?? 0) || 0
  const limit = page.limit ?? DEFAULT_LIMIT
  const next = start + limit
  return { items: list.slice(start, next), cursor: next < list.length ? String(next) : null, done: next >= list.length, total: list.length, errors: [] }
}
