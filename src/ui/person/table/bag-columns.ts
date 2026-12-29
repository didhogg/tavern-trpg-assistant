// 背包「这一组显示哪几栏」：按组里装的是哪几类东西算（不看分组方式），整组空的栏不显示。
// 栏的登记只在 spec.ts 的 PARTITIONS；这里只做并集、排序和「这一格有没有值」的判断。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方物品数据没有类型声明 */
import { COLUMNS, columnsFor, columnsForGroup, type ColKey } from './spec'
import { isUnidentified } from './bag-rules'
import { flatRows, type DocGroup, type DocRow } from './rows'

const isBlank = (v: unknown): boolean => v === null || v === undefined || String(v).trim() === ''

/** 文本类列的显示值（和 Cell.vue 同一份取法）；空 = 这一格没有内容。 */
function textOf(row: DocRow, col: ColKey): string {
  const sys = row.item?.system ?? {}
  const L = row.labels ?? {}
  const c = row.ctx ?? {}
  switch (col) {
    case 'time': return isBlank(L.activation) ? '' : String(L.activation)
    case 'roll': {
      if (c.toHit !== null && c.toHit !== undefined && Number.isFinite(Number(c.toHit))) return String(c.toHit)
      return c.save?.ability ? String(c.save.ability) : ''
    }
    case 'formula': {
      const dm = Array.isArray(L.damages) ? L.damages : []
      return dm.map((d: any) => String(d?.label ?? d?.formula ?? '')).filter(Boolean).join('|')
    }
    case 'price': {
      const p = sys.price
      return p && !isBlank(p.value) && Number(p.value) > 0 ? String(p.value) : ''
    }
    case 'weight': {
      const t = Number(c.totalWeight ?? sys.weight?.value)
      return Number.isFinite(t) && t > 0 ? String(t) : ''
    }
    case 'capacity': return c.capacity ? '1' : ''
    case 'components': return Array.isArray(L.components?.all) && L.components.all.length ? '1' : ''
    case 'school': return isBlank(sys.school) ? '' : String(sys.school)
    case 'source': return isBlank(row.source) ? '' : String(row.source)
    case 'duration': return isBlank(c.duration) ? '' : String(c.duration)
    default: return ''
  }
}

/** 这一行在这一列是不是空的（未鉴定的次数、命中、公式、价格一律算空，不靠栏泄露）。 */
export function isBlankCell(row: DocRow, col: ColKey): boolean {
  if (col === 'quantity' || col === 'weight') return false
  if (col === 'uses' || col === 'charges') {
    if (isUnidentified(row.item)) return true
    const u = row.ctx?.uses
    if (u?.hasRecharge) return false
    const max = Number(u?.max ?? row.item?.system?.uses?.max)
    return !(max > 0)
  }
  if ((col === 'roll' || col === 'formula' || col === 'price') && isUnidentified(row.item)) return true
  return textOf(row, col) === ''
}

/** 一组物品（按类型登记算出的栏）去掉整组都空的栏；数量、重量一直在。 */
export function visibleInventoryColumns(rows: DocRow[]): ColKey[] {
  const types = [...new Set(rows.map((r) => String(r.type ?? '')).filter(Boolean))]
  const keys = columnsForGroup('inventory', types)
  return keys.filter((k) => k === 'quantity' || k === 'weight' || rows.some((r) => !isBlankCell(r, k)))
}

/** 给每个背包分组挂上算好的栏和「是不是混着几类」（只在 refine 前算，搜索 / 筛选不影响栏）。 */
export function attachInventoryColumns(groups: DocGroup[]): DocGroup[] {
  return groups.map((g) => {
    const source = g.columnsFromTree ? flatRows(g.rows) : g.rows
    const types = [...new Set(source.map((r) => String(r.type ?? '')).filter(Boolean))]
    const cols = visibleInventoryColumns(source)
    return { ...g, columns: cols, mixed: types.length > 1 }
  })
}

/** 一组按大类登记该有的栏（还没去空栏），只给测试和排查用。 */
export const registeredColumns = (types: string[]): ColKey[] => columnsForGroup('inventory', types)
/** 保留给调用方确认「单类等于那一类」时不走组并集。 */
export const singleCategoryColumns = (type: string | null): ColKey[] => columnsFor('inventory', type)
/** 两个栏是不是同一个显示栏（次数：武器用 charges、其他用 uses）。 */
export const sameColumnFamily = (a: ColKey, b: ColKey): boolean => COLUMNS[a].label === COLUMNS[b].label
