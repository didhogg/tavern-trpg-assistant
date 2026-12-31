// 共享行动目录（P8-7A §0.4）：人物页「行动」与地图行动读取共用的唯一纯计算入口。
// 纯 TypeScript：禁引 Vue / Pinia / 重型内核。分类未就绪时返回 null，绝不回退成 'party'。
import type { ActionViewKind, ShownActionItemMeta } from '../kernel/action-meta'
import type { RosterCategory } from '../kernel/people'
import { buildActionGroups, filterZeroDiceDamages, isActionVisible } from '../../ui/person/actions-groups'
import type { ActionsBucketPrefs } from '../../stores/actions-prefs'
import type { DocGroup, DocRow } from '../../ui/person/table/rows'

export interface ActionCatalogInput {
  rows: readonly DocRow[]
  metaMap: Record<string, ShownActionItemMeta | undefined>
  prefs: ActionsBucketPrefs
  query?: string
  sortKey?: string
  filterIds?: ReadonlySet<string> | null
}

export interface ActionCatalogResult {
  groups: DocGroup[]
  items: DocRow[]
}

/** 唯一分类判断：名单行还没读到时返回 null，等待加载，不擅自回退 'party'。 */
export function resolveBucketCategory(row: { category?: unknown; adjustments?: Record<string, unknown> } | null | undefined): RosterCategory | null {
  if (!row) return null
  const direct = row.category
  if (direct === 'party' || direct === 'npc' || direct === 'enemy') return direct
  const adj = row.adjustments?.category
  if (adj === 'party' || adj === 'npc' || adj === 'enemy') return adj
  return null
}

function attachSections(groups: DocGroup[]): DocGroup[] {
  return groups
}

function sortRows(rows: readonly DocRow[], sortKey: string): DocRow[] {
  if (sortKey !== 'a') return [...rows]
  return [...rows].sort((a, b) => String(a.name ?? '').localeCompare(String(b.name ?? ''), 'zh-Hans-CN'))
}

function matchQuery(row: DocRow, q: string): boolean {
  if (!q) return true
  const hay = `${row.name ?? ''} ${row.subtitle ?? ''} ${row.labels?.activation ?? ''}`.toLowerCase()
  return hay.includes(q)
}

/**
 * 构建与 ActionsTab.vue 完全一致的行动分组、筛选与排序。
 * 人物页与地图行动入口（含后续第二批右栏【行动】）共用这一份纯函数，不另写筛选逻辑。
 */
export function buildActionCatalog(input: ActionCatalogInput): ActionCatalogResult {
  const { rows, metaMap, prefs } = input
  const q = String(input.query ?? '').trim().toLowerCase()
  const sortKey = input.sortKey ?? 'm'
  const filterIds = input.filterIds ?? null

  const grouped = attachSections(buildActionGroups([...rows], metaMap, prefs))
  const out: DocGroup[] = []
  for (const g of grouped) {
    const filtered = g.rows.filter((r) => (!filterIds || filterIds.has(r.id)) && matchQuery(r, q))
    if (!filtered.length) continue
    out.push({ ...g, rows: sortRows(filtered, sortKey) })
  }
  return {
    groups: out,
    items: out.flatMap((g) => g.rows),
  }
}

export function canShowAction(meta: ShownActionItemMeta | undefined, prefs: ActionsBucketPrefs): boolean {
  return isActionVisible(meta, prefs)
}

export function actionDamageLabels(damages: string[], prefs: ActionsBucketPrefs): { shown: string[]; folded: boolean } {
  return filterZeroDiceDamages(damages, prefs.foldZeroDice)
}

export function normalizeActionView(v: string): ActionViewKind | null {
  return v === 'category' || v === 'origin' || v === 'economy' ? v : null
}
