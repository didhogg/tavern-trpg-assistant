// 背包物品的图标、稀有度文字 / 色调、两行式显示规则（第 4 批 §2）。
// 图标登记：细分类（大类:细分类键）→ 大类 → 通用；未鉴定一律用通用图标和通用提示，不泄露稀有度 / 细分类。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方物品数据没有类型声明 */
import { rarityInfo, type RarityInfo } from '../item-pick-filter'
import { isUnidentified, itemKind, itemRarityRaw, itemSubtypeKey, itemSystem } from './bag-rules'
import { isBlankCell } from './bag-columns'
import type { ColKey, Domain } from './spec'
import type { DocRow } from './rows'

/** 细分类 → Phosphor 图标名（登记；查不到落大类）。 */
export const SUBTYPE_ICONS: Record<string, string> = {
  'weapon:simpleM': 'sword', 'weapon:simpleR': 'target', 'weapon:martialM': 'sword', 'weapon:martialR': 'target',
  'equipment:light': 'shield', 'equipment:medium': 'shield', 'equipment:heavy': 'shield', 'equipment:shield': 'shield',
  'equipment:ring': 'diamond', 'equipment:rod': 'magic-wand', 'equipment:staff': 'magic-wand', 'equipment:wand': 'magic-wand',
  'equipment:clothing': 't-shirt', 'equipment:boots': 'boot', 'equipment:gloves': 'hand-fist', 'equipment:helm': 'crown',
  'equipment:hat': 'crown', 'equipment:cloak': 't-shirt', 'equipment:amulet': 'diamond', 'equipment:belt': 't-shirt', 'equipment:bracers': 'shield',
  'consumable:potion': 'flask', 'consumable:poison': 'pill', 'consumable:scroll': 'scroll', 'consumable:food': 'bread', 'consumable:ammo': 'target',
  'consumable:wand': 'magic-wand', 'consumable:rod': 'magic-wand',
  'tool:artisan': 'hammer', 'tool:game': 'dice-five', 'tool:music': 'music-note', 'tool:thieves': 'key', 'tool:vehicle': 'gear',
  'loot:gem': 'diamond', 'loot:art': 'image', 'loot:material': 'package', 'loot:treasure': 'crown',
  'container:backpack': 'backpack', 'container:bag': 'bag', 'container:chest': 'archive',
}
/** 大类 → 兜底图标名。 */
export const KIND_ICONS: Record<string, string> = {
  weapon: 'sword', equipment: 'shield', consumable: 'flask', tool: 'wrench', loot: 'package', container: 'backpack',
}
const KIND_LABELS: Record<string, string> = { weapon: '武器', equipment: '装备', consumable: '消耗品', tool: '工具', loot: '战利品', container: '容器' }
export const GENERIC_ICON = 'package'

/** 这件物品用哪个图标（未鉴定统一通用图标，不靠图标提示泄露）。 */
export function bagIcon(item: any): string {
  if (isUnidentified(item)) return GENERIC_ICON
  const key = itemSubtypeKey(item)
  const raw = String(itemSystem(item).type?.value ?? '').trim()
  if (raw && SUBTYPE_ICONS[key]) return SUBTYPE_ICONS[key]!
  return KIND_ICONS[itemKind(item)] ?? GENERIC_ICON
}

/** 稀有度（未鉴定 / 没有稀有度 = null）。 */
export function bagRarity(item: any, rarityNames: Record<string, string>): RarityInfo | null {
  if (isUnidentified(item)) return null
  const raw = itemRarityRaw(item)
  if (!raw || raw.toLowerCase() === 'none') return null
  const info = rarityInfo(raw, rarityNames)
  return info.key === 'none' ? null : info
}
export type RarityTone = 'common' | 'uncommon' | 'rare' | 'veryrare' | 'legendary' | 'artifact' | 'unknown'
export function rarityTone(info: RarityInfo): RarityTone {
  const k = info.key.toLowerCase()
  if (k.includes('artifact')) return 'artifact'
  if (k.includes('legend')) return 'legendary'
  if (k.includes('very')) return 'veryrare'
  if (k.includes('uncommon')) return 'uncommon'
  if (k.includes('common')) return 'common'
  if (k.includes('rare')) return 'rare'
  return 'unknown'
}

/** 图标提示：已鉴定写细分类（没有写大类）· 稀有度；未鉴定只写「物品」。 */
export function bagIconTitle(item: any, rarityNames: Record<string, string>): string {
  if (isUnidentified(item)) return '物品'
  const raw = String(itemSystem(item).type?.value ?? '').trim()
  const label = raw ? String(itemSystem(item).type?.label || raw) : (KIND_LABELS[itemKind(item)] ?? '物品')
  const rarity = bagRarity(item, rarityNames)
  return [label, rarity?.label].filter(Boolean).join(' · ')
}

/** 两行式切换：只看背包、按 .dt-frame 实际宽度（px）与整张表要求的最小宽度（rem）。 */
export function bagTwoLine(domain: Domain, requiredRem: number, frameWidthPx: number, remPx: number): boolean {
  if (domain !== 'inventory') return false
  if (!(frameWidthPx > 0) || !(remPx > 0)) return false
  return frameWidthPx < requiredRem * remPx
}

/** 两行式第二行这一栏写不写：空的不写；副标题已经有动作就不重复写时间；数量和重量一直在。 */
export function twoLineSkip(row: DocRow, col: ColKey, subtitle: string): boolean {
  if (col === 'quantity' || col === 'weight') return false
  if (col === 'time') {
    const act = String(row.labels?.activation ?? '').trim()
    if (act && subtitle.includes(act)) return true
  }
  return isBlankCell(row, col)
}

/** 两行式没有表头，这几栏要带名字：次数 / 命中 / 豁免。 */
export function inlineCellLabel(row: DocRow, col: ColKey): string {
  if (col === 'uses' || col === 'charges') return '次数'
  if (col === 'roll') {
    const c = row.ctx ?? {}
    if (c.toHit === null || c.toHit === undefined) return c.save?.ability ? '豁免' : '命中'
    return '命中'
  }
  return ''
}
