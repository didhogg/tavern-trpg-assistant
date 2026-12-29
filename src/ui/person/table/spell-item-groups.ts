// 法术页按物品分组（第 1 批 §6）：把官方的「额外法术」一组拆成每件来源一组；纯函数，不改数据。
/* eslint-disable @typescript-eslint/no-explicit-any -- 人物页读数没有类型声明，只读字段 */
import type { PersonSheet } from '../../../stores/person'
import type { DocGroup, DocRow } from './rows'

const sourceItemOf = (s: PersonSheet, id: string): any => ((s.items ?? []) as any[]).find((i) => String(i.id) === String(id)) ?? null

function sourceUses(s: PersonSheet, itemId: string): { value: number; max: number } | null {
  const ic: Record<string, any> = (s.view?.base?.itemContext ?? {}) as any
  const raw = ic[itemId]?.uses ?? sourceItemOf(s, itemId)?.system?.uses
  const max = Number(raw?.max ?? 0)
  if (!Number.isFinite(max) || max <= 0) return null
  const rawValue = raw?.value
  const value = rawValue !== undefined && rawValue !== null && rawValue !== '' && Number.isFinite(Number(rawValue))
    ? Number(rawValue)
    : Math.max(0, max - Number(raw?.spent ?? 0))
  return { value, max }
}

const zh = (a: string, b: string): number => a.localeCompare(b, 'zh-Hans-CN')

/** 把 slot === 'item' 那一组拆成每件来源一组；一条可用的行都没有的来源不出现。 */
export function spellItemGroups(groups: DocGroup[], sheet: PersonSheet): DocGroup[] {
  const out: DocGroup[] = []
  for (const g of groups) {
    if (g.slot !== 'item') { out.push(g); continue }
    const bySource = new Map<string, DocRow[]>()
    for (const row of g.rows) {
      const linked = row.ctx?.linked
      if (!linked?.ready) continue
      const id = String(linked.itemId ?? '')
      if (!id) continue
      bySource.set(id, [...(bySource.get(id) ?? []), row])
    }
    const split = [...bySource.entries()].map(([itemId, rows]) => {
      const item = sourceItemOf(sheet, itemId)
      const linked = rows[0]!.ctx.linked
      const name = String(linked.name ?? item?.name ?? '')
      return {
        itemId, name, itemType: String(linked.type ?? item?.type ?? ''),
        sort: Number(item?.sort ?? 0),
        rows: [...rows].sort((a, b) => Number(a.item?.system?.level ?? 0) - Number(b.item?.system?.level ?? 0) || zh(a.name, b.name)),
      }
    }).sort((a, b) => a.sort - b.sort || zh(a.name, b.name))
    for (const part of split) {
      out.push({
        key: `item:${part.itemId}`,
        label: part.name,
        type: 'spell',
        slot: null,
        pips: [],
        usesSlots: false,
        rows: part.rows,
        dataset: { ...g.dataset, method: 'item' },
        source: {
          itemId: part.itemId,
          name: part.name,
          type: part.itemType,
          uses: part.rows.some((r) => !!r.ctx?.linked?.shared) ? sourceUses(sheet, part.itemId) : null,
        },
      })
    }
  }
  return out
}
