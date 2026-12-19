// 默认分类登记（设计 §9.3.4）：每个用途各一棵主 / 子分类树，最多两层；每个用途永远有置顶的「未分类」（category = null）。
//   默认分类来自现有数据，不自编：头像 / 棋子沿用人物列表的「队伍 / NPC / 敌人」叫法，「敌人」下面的子分类读当前规则体系的生物类型表（作者格式表，
//   见 stores/asset-center.ts 的提供者）；音乐音效 = 音乐 / 环境音 / 音效；其他用途只有「未分类」，用户自建。
//   默认分类可改名、隐藏、往下加子分类：改动只记差别（assetCategories 里同编号的一行盖掉默认），所以默认表改了不会弄丢用户的整理。
import type { AssetCategory } from '../records'

export interface DefaultCategory { id: string; name: string; parent: string | null; order: number }
export type DefaultSet = 'people' | 'music' | 'plain'

const PEOPLE: readonly DefaultCategory[] = [
  { id: 'party', name: '队伍', parent: null, order: 1 },
  { id: 'npc', name: 'NPC', parent: null, order: 2 },
  { id: 'enemy', name: '敌人', parent: null, order: 3 },
  { id: 'other', name: '其他', parent: null, order: 4 },
]
const MUSIC: readonly DefaultCategory[] = [
  { id: 'music', name: '音乐', parent: null, order: 1 },
  { id: 'ambient', name: '环境音', parent: null, order: 2 },
  { id: 'sfx', name: '音效', parent: null, order: 3 },
]
export const DEFAULT_CATEGORIES: Record<DefaultSet, readonly DefaultCategory[]> = { people: PEOPLE, music: MUSIC, plain: [] }

/** 规则体系带来的子分类（如「敌人」下的生物类型）：由规则体系提供，换体系后不串号。 */
export interface SubCategory { value: string; label: string }
export type SubProvider = () => Promise<SubCategory[]>
/** 子分类挂在哪个主分类下（登记：哪一套默认分类里的哪一个主分类读规则体系）。 */
export const SUB_PARENT: Partial<Record<DefaultSet, string>> = { people: 'enemy' }

/** 分类编号：默认的 = default:<用途>:<主分类>[:<子分类值>]；用户自建的是随机编号。 */
export const defaultCategoryId = (use: string, main: string, sub?: string): string => (sub ? `default:${use}:${main}:${encodeURIComponent(sub)}` : `default:${use}:${main}`)

export interface CategoryNode { id: string; name: string; parent: string | null; order: number; hidden: boolean; fromDefault: boolean; ruleId?: string }

/**
 * 一个用途现在看得见的分类树：默认分类（+规则体系给的子分类）+ 用户自建，用户改过的（assetCategories 同编号行）盖掉默认。
 * 交回按「主分类顺序 → 子分类顺序」排好的平铺列表；隐藏的带 hidden=true（界面默认不画，可在分类菜单里找回）。
 */
export function mergeCategories(use: string, set: DefaultSet, subs: readonly SubCategory[], rows: readonly AssetCategory[], ruleId?: string): CategoryNode[] {
  const parentMain = SUB_PARENT[set]
  const defaults: DefaultCategory[] = [
    ...DEFAULT_CATEGORIES[set].map((c) => ({ ...c, id: defaultCategoryId(use, c.id), parent: c.parent ? defaultCategoryId(use, c.parent) : null })),
    ...(parentMain ? subs.map((s, i) => ({ id: defaultCategoryId(use, parentMain, s.value), name: s.label, parent: defaultCategoryId(use, parentMain), order: i + 1 })) : []),
  ]
  const byId = new Map<string, CategoryNode>()
  for (const d of defaults) byId.set(d.id, { id: d.id, name: d.name, parent: d.parent, order: d.order, hidden: false, fromDefault: true, ...(d.id.split(':').length > 3 && ruleId ? { ruleId } : {}) })
  for (const r of rows) {
    if (r.use !== use) continue
    if (r.ruleId && ruleId && r.ruleId !== ruleId) continue // 别的规则体系的专属分类：不显示、不删
    const cur = byId.get(r.id)
    byId.set(r.id, { id: r.id, name: r.name || cur?.name || '', parent: r.parent ?? cur?.parent ?? null, order: r.order, hidden: !!r.hidden, fromDefault: !!cur, ...(r.ruleId ? { ruleId: r.ruleId } : {}) })
  }
  const all = [...byId.values()]
  const mains = all.filter((n) => !n.parent).sort((a, b) => a.order - b.order)
  return mains.flatMap((m) => [m, ...all.filter((n) => n.parent === m.id).sort((a, b) => a.order - b.order)])
}

/** 「敌人 › 巨人」这样的路径文字；category 为空 = 未分类。 */
export function categoryPath(nodes: readonly CategoryNode[], id: string | null): string {
  if (!id) return '未分类'
  const n = nodes.find((x) => x.id === id)
  if (!n) return '未分类'
  const up = n.parent ? nodes.find((x) => x.id === n.parent) : null
  return up ? `${up.name} › ${n.name}` : n.name
}
