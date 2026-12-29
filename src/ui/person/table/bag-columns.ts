// 背包「这一组显示哪几栏」：按组里装的是哪几类东西算（不看分组方式）。栏的登记只在 spec.ts 的 PARTITIONS。
// 整组都空的栏照样在（驾驶员 2026-12-29：物品栏保持原来统一的一行表格，各张卡的栏对得齐）。
import { columnsForGroup } from './spec'
import { flatRows, type DocGroup } from './rows'

/** 给每个背包分组挂上算好的栏和「是不是混着几类」（只在 refine 前算，搜索 / 筛选不影响栏）。 */
export function attachInventoryColumns(groups: DocGroup[]): DocGroup[] {
  return groups.map((g) => {
    const source = g.columnsFromTree ? flatRows(g.rows) : g.rows
    const types = [...new Set(source.map((r) => String(r.type ?? '')).filter(Boolean))]
    return { ...g, columns: columnsForGroup('inventory', types.length ? types : [g.type]), mixed: types.length > 1 }
  })
}
