// 背包物品的小图标（第 4 批 §2；驾驶员 2026-12-29：图标保留，不加颜色、不写稀有度）。
// 图标登记：细分类（大类:细分类键）→ 大类 → 通用；未鉴定一律用通用图标和通用提示，不泄露细分类。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方物品数据没有类型声明 */
import { isUnidentified, itemKind, itemSubtypeKey, itemSystem } from './bag-rules'

/** 细分类 → Phosphor 图标名（键 = 官方 CONFIG.DND5E 的细分类；没登记的落大类）。 */
export const SUBTYPE_ICONS: Record<string, string> = {
  'weapon:simpleM': 'sword', 'weapon:simpleR': 'target', 'weapon:martialM': 'sword', 'weapon:martialR': 'target',
  'equipment:light': 'shield', 'equipment:medium': 'shield', 'equipment:heavy': 'shield', 'equipment:natural': 'shield', 'equipment:shield': 'shield',
  'equipment:clothing': 't-shirt', 'equipment:ring': 'diamond', 'equipment:rod': 'magic-wand', 'equipment:wand': 'magic-wand', 'equipment:trinket': 'star', 'equipment:wondrous': 'star', 'equipment:vehicle': 'gear',
  'consumable:ammo': 'target', 'consumable:food': 'bread', 'consumable:poison': 'pill', 'consumable:potion': 'flask', 'consumable:scroll': 'scroll',
  'consumable:rod': 'magic-wand', 'consumable:wand': 'magic-wand', 'consumable:trinket': 'star', 'consumable:wondrous': 'star',
  'tool:art': 'hammer', 'tool:game': 'dice-five', 'tool:music': 'music-note',
  'loot:art': 'image', 'loot:gem': 'diamond', 'loot:material': 'package', 'loot:treasure': 'crown', 'loot:trade': 'coins',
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

/** 图标提示：已鉴定写细分类（没有写大类）；未鉴定只写「物品」。 */
export function bagIconTitle(item: any): string {
  if (isUnidentified(item)) return '物品'
  const raw = String(itemSystem(item).type?.value ?? '').trim()
  return raw ? String(itemSystem(item).type?.label || raw) : (KIND_LABELS[itemKind(item)] ?? '物品')
}

/** 细分类小标题下面的行：名字下的小字不再重复写这个细分类，只留其余的（「戒指 • 动作」→「动作」）。 */
export function subtitleUnder(subtitle: string, label: string): string {
  if (subtitle.trim() === label) return ''
  if (!label || !subtitle.startsWith(label)) return subtitle
  const rest = subtitle.slice(label.length)
  return /^\s*[•·]/.test(rest) ? rest.replace(/^\s*[•·]\s*/, '') : subtitle
}


export interface SubtitleDrop {
  /** 本组标题 / 来源显示名 / 细分类小标题 / 行动页小标题的来源名。 */
  group?: string
  sub?: string
  origins?: string[]
  /** 本行有“时间”“成分”“恢复”栏时才传显示出来的文字（这一页没有那一栏就不去）。 */
  time?: string
  components?: string
  recovery?: string
}

const normDrop = (s: unknown): string => String(s ?? '').replace(/[\s、,，/]+/g, '').trim().toLowerCase()

/** 名字下小字去重（§7 规则 4）：按“•”拆开，去掉和本组标题 / 细分类 / 来源 / 栏里文字相同的，再用“•”连。 */
export function subtitleDedup(subtitle: string, drop: SubtitleDrop = {}): string {
  const raw = String(subtitle ?? '').trim()
  if (!raw) return ''
  const drops = [
    drop.group, drop.sub, ...(drop.origins ?? []), drop.time, drop.components, drop.recovery,
  ].map(normDrop).filter(Boolean)
  if (!drops.length) return raw
  const parts = raw.split(/\s*[•·]\s*/).map((x) => x.trim()).filter(Boolean)
  const kept = parts.filter((p) => !drops.includes(normDrop(p)))
  return kept.join(' • ')
}
