// 新建特性时「放哪一组」的候选与写法（纯函数，单元测试在 tests/unit/feature-create.test.ts）。
// 官方特性页的「按来源」分组：每个分组自带 groups.origin（职业标识 / species / background / other）；物品属于哪一组由它的 advancementRoot（授予它的
// 职业 / 种族 / 背景那件物品）决定（官方 `advancementRootItem`，dnd5e 6.1 item-data-model.mjs）——所以放进某一组 = 给新条目写这一个官方标记，不另存字段。
// 玩家自己起名的分组（自定义分组）写 flags.tavern-trpg.section。候选取这个人物现有的分组，不写死组名。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方显示数据没有类型声明 */
import type { PersonSheet } from '../../../stores/person'
import { sectionNamesOf } from './rows'

export interface PlaceOption { key: string; label: string; flags: Record<string, unknown> }

const list = <T>(v: unknown): T[] => Array.isArray(v) ? v as T[] : v && typeof v === 'object' ? Object.values(v) as T[] : []
export const CUSTOM_PREFIX = 'custom:'

/** 官方来源分组的值 → 授予它的那件物品（官方 _prepareItemFeature：race→species，background→background，class→职业标识）。 */
function rootOf(items: any[], origin: string): any | null {
  if (origin === 'species') return items.find((i) => i.type === 'race') ?? null
  if (origin === 'background') return items.find((i) => i.type === 'background') ?? null
  return items.find((i) => i.type === 'class' && i.system?.identifier === origin) ?? null
}

/** 能放的组：官方来源分组（职业 / 种族 / 背景 / 其他）+ 玩家自己的分组。按页面上的先后。 */
export function placeOptions(s: PersonSheet): PlaceOption[] {
  const items = list<any>(s.items)
  const official = list<any>(s.view?.parts?.features?.sections)
    .filter((sec) => typeof sec.groups?.origin === 'string')
    .sort((a, b) => Number(a.order ?? 0) - Number(b.order ?? 0))
    .flatMap((sec): PlaceOption[] => {
      const origin = String(sec.groups.origin)
      if (origin === 'other') return [{ key: origin, label: String(sec.label ?? origin), flags: {} }]
      const root = rootOf(items, origin)
      return root ? [{ key: origin, label: String(sec.label ?? origin), flags: { dnd5e: { advancementRoot: String(root.id) } } }] : []
    })
  const mine = sectionNamesOf(s).map((name): PlaceOption => ({ key: `${CUSTOM_PREFIX}${name}`, label: name, flags: { 'tavern-trpg': { section: name } } }))
  return [...official, ...mine]
}

/** 一段说明文字 → 官方存的样子：一段一个 <p>，段里换行用 <br>。空 = 空串。 */
export function descriptionHtml(text: string): string {
  const esc = (t: string): string => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  return text.trim() ? text.trim().split(/\n{2,}/).map((p) => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('') : ''
}

/** 把两份 flags 合并（后面的覆盖前面，按层合并）。 */
export function mergeFlags(a: Record<string, any>, b: Record<string, any>): Record<string, any> {
  const out: Record<string, any> = { ...a }
  for (const [k, v] of Object.entries(b)) out[k] = v && typeof v === 'object' && !Array.isArray(v) && out[k] && typeof out[k] === 'object' ? mergeFlags(out[k], v) : v
  return out
}
