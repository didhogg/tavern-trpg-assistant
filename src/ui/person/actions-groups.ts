import type { ActionCategoryKey, ShownActionItemMeta } from '../../rules/kernel/action-meta'
import type { ActionsBucketPrefs } from '../../stores/actions-prefs'
import type { DocGroup, DocRow } from './table/rows'

const CATEGORY_ORDER: Array<{ key: ActionCategoryKey; label: string }> = [
  { key: 'weapon', label: '武器' },
  { key: 'spell', label: '法术' },
  { key: 'feat', label: '特性' },
  { key: 'gear', label: '装备与消耗品' },
  { key: 'other', label: '其他' },
]

const ECONOMY_ORDER = ['action', 'bonus', 'reaction', 'legendary', 'mythic', 'lair', 'crew', 'special', 'other', 'passive'] as const

export function isActionVisible(meta: ShownActionItemMeta | undefined, prefs: ActionsBucketPrefs): boolean {
  if (!meta) return false
  if (meta.override === true) return true
  if (meta.override === false) return false
  if (prefs.inclusion === 'manual') return false
  if (prefs.hideContainerItems && meta.inContainer) return false
  if (!prefs.includePassive && meta.isPassive) return false

  switch (meta.itemType) {
    case 'weapon': return meta.isNpcActor ? true : meta.equipped
    case 'equipment': return (meta.isNpcActor || meta.equipped) && !meta.isPassive
    case 'consumable':
      if (meta.isPassive) return false
      return meta.isCombatConsumable ? prefs.includeCombatConsumables : prefs.includeUtilityConsumables
    case 'spell': {
      if (meta.spellBucket === 'unprepared' || meta.spellBucket === 'none') return false
      if (prefs.spellScope === 'cantrip') return meta.spellBucket === 'cantrip'
      if (prefs.spellScope === 'combat') return meta.spellBucket === 'cantrip' || meta.spellBucket === 'combat'
      return true
    }
    case 'feat': return meta.isPassive ? prefs.includePassive : true
    default: return false
  }
}

export function filterZeroDiceDamages(damages: string[], foldZeroDice: boolean): { shown: string[]; folded: boolean } {
  if (!foldZeroDice || !damages.length) return { shown: damages, folded: false }
  const nonZero = damages.filter((d) => !/^0\s*d\d+/i.test(d.trim()))
  return { shown: nonZero, folded: nonZero.length === 0 }
}

function subHeaderFor(meta: ShownActionItemMeta): { label: string; rank: string } {
  if (meta.category === 'spell') {
    if (meta.originKind === 'item') {
      const label = `物品附带 · ${meta.originLabel}`
      return { label, rank: `2:${meta.originLabel}` }
    }
    const lv = Number(meta.spellLevel ?? 0)
    const lvText = lv === 0 ? '戏法' : `${lv} 环`
    const src = String(meta.originLabel || '法术')
    const label = `${src} · ${lvText}`
    return { label, rank: `1:${String(lv).padStart(2, '0')}:${src}` }
  }
  if (meta.category === 'feat') {
    if (meta.isNpcActor) {
      const label = meta.isPassive ? '被动特质' : '主动能力'
      return { label, rank: meta.isPassive ? '2:被动' : '1:主动' }
    }
    const label = String(meta.originLabel || '专长与其他')
    const kindOrder = meta.originKind === 'class' ? '1' : meta.originKind === 'race' ? '2' : meta.originKind === 'background' ? '3' : '4'
    return { label, rank: `${kindOrder}:${label}` }
  }
  if (meta.category === 'gear') {
    if (meta.itemType === 'equipment') return { label: '装备 / 奇物', rank: '1:equipment' }
    if (meta.itemType === 'consumable') return meta.isCombatConsumable ? { label: '战斗消耗品', rank: '2:combat' } : { label: '日用杂物', rank: '3:utility' }
    return { label: '工具与物品', rank: '4:other' }
  }
  return { label: '', rank: '0' }
}

function makeGroup(key: string, label: string, rows: DocRow[]): DocGroup {
  return { key, label, type: null, slot: null, pips: [], usesSlots: false, rows, dataset: {} }
}

export function buildActionGroups(
  rows: DocRow[],
  metaMap: Record<string, ShownActionItemMeta | undefined>,
  prefs: ActionsBucketPrefs,
): DocGroup[] {
  const visible = rows.filter((r) => isActionVisible(metaMap[r.id], prefs))
  if (!visible.length) return []

  if (prefs.view === 'category') {
    const map = new Map<ActionCategoryKey, Array<{ row: DocRow; rank: string }>>(CATEGORY_ORDER.map((c) => [c.key, []]))
    for (const r of visible) {
      const m = metaMap[r.id]
      if (!m) continue
      const sub = prefs.showSubOrigins && m.category !== 'weapon' ? subHeaderFor(m) : { label: '', rank: '0' }
      const row = sub.label ? { ...r, subHeader: sub.label } : r
      map.get(m.category)?.push({ row, rank: sub.rank })
    }
    return CATEGORY_ORDER
      .map((c) => {
        const list = map.get(c.key) ?? []
        const sorted = prefs.showSubOrigins && c.key !== 'weapon'
          ? [...list].sort((a, b) => a.rank.localeCompare(b.rank, 'zh-Hans-CN')).map((x) => x.row)
          : list.map((x) => x.row)
        return makeGroup(`cat:${c.key}`, c.label, sorted)
      })
      .filter((g) => g.rows.length > 0)
  }

  if (prefs.view === 'origin') {
    const groups = new Map<string, { label: string; rank: number; rows: DocRow[] }>()
    const kindRank: Record<string, number> = { gear: 1, item: 2, class: 3, race: 4, background: 5, other: 6 }
    for (const r of visible) {
      const m = metaMap[r.id]
      if (!m) continue
      const key = m.originKind === 'item' ? 'gear' : m.originKey
      const label = m.originKind === 'item' ? '随身武器与装备' : String(m.originLabel || '其他')
      const rank = kindRank[m.originKind === 'item' ? 'gear' : m.originKind] ?? 9
      const cur = groups.get(key) ?? { label, rank, rows: [] }
      cur.rows.push(m.originKind === 'item' ? { ...r, subHeader: String(m.originLabel) } : r)
      groups.set(key, cur)
    }
    return [...groups.entries()]
      .sort((a, b) => a[1].rank - b[1].rank || a[1].label.localeCompare(b[1].label, 'zh-Hans-CN'))
      .map(([key, g]) => makeGroup(`orig:${key}`, g.label, g.rows))
  }

  const econ = new Map<string, { label: string; rows: DocRow[] }>()
  for (const r of visible) {
    const m = metaMap[r.id]
    if (!m) continue
    const key = (ECONOMY_ORDER as readonly string[]).includes(m.activationType) ? m.activationType : 'other'
    const label = String(m.activationLabel || (key === 'passive' ? '被动' : '其他'))
    const cur = econ.get(key) ?? { label, rows: [] }
    cur.rows.push(r)
    econ.set(key, cur)
  }
  return ECONOMY_ORDER
    .filter((k) => (econ.get(k)?.rows.length ?? 0) > 0)
    .map((k) => makeGroup(`econ:${k}`, econ.get(k)!.label, econ.get(k)!.rows))
}
