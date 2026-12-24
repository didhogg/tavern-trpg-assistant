// 素材页里拖到分类上：算什么、写什么字、为什么不行（稿 §5.8.4）。拖的是一个分类，或右边的一张、几张素材。纯函数，不写。
import type { CatalogNode } from '../../../core/assets/catalog'
import { parseNode } from '../../../core/assets/catalog/path'

type Zone = 'before' | 'into' | 'after'
export type AssetPlan = { ok: true; hint: string; into?: true } | { ok: false; why: string; soft?: true }
export interface AssetDropCtx { byName: boolean; searching: boolean; byId: ReadonlyMap<string, CatalogNode> }
const no = (why: string, soft = false): AssetPlan => ({ ok: false, why, ...(soft ? { soft: true as const } : {}) })
const useOf = (id: string): string => parseNode(id).use ?? ''

/** 素材能放进：分类、未分类、一个用途（= 这个用途的未分类）。 */
export const holdsCards = (n: CatalogNode): boolean => n.kind === 'category' || n.kind === 'uncategorized' || n.kind === 'use'
export const planCards = (over: CatalogNode): AssetPlan => (holdsCards(over) ? { ok: true, into: true, hint: `放进「${over.label}」` } : no('这里不能放素材'))
export function planCategory(c: AssetDropCtx, src: CatalogNode, over: CatalogNode, zone: Zone): AssetPlan {
  if (src.id === over.id) return no('就是它自己', true)
  if (over.kind !== 'category' && over.kind !== 'use') return no('这里不能放分类')
  if (useOf(src.id) !== useOf(over.id)) return no('分类不能换用途')
  for (let x: CatalogNode | undefined = over; x; x = x.parent ? c.byId.get(x.parent) : undefined) if (x.id === src.id) return no('不能放进自己里面')
  if (zone === 'into' || over.kind === 'use') return src.parent === over.id ? no('已经在这里了', true) : { ok: true, into: true, hint: over.kind === 'use' ? `放到「${over.label}」的最外层` : `放进「${over.label}」里面` }
  if (c.searching) return no('搜索时不能排先后，清空后再拖', true)
  if (c.byName) return no('按名称排列中，只能放进去', true)
  return { ok: true, hint: `放在「${over.label}」${zone === 'before' ? '之前' : '之后'}` }
}
