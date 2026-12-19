// 资料库图片区的目录（P8-ASSET-1，设计 §10.6 / §10.14 缺口 10）：已装资料里的作者图，按「条目类别 → 书」点开才读那一本，不整库复制、不另建索引表。
//   读法：基础条目（hash、名字、本体里的图）+ 同类别的 xxxFluff 条目（背景介绍与图片，作者约定）+ 作者的棋子图规则（逐条问 tokenInfo）。
//   角色 / 地址 / 去重一律走 describeEntryImages，和条目页同一份结果。
import { describeEntryImages, type EntryImage, type EntryImageList, type TokenInfo } from './entry-images'
import type { LibraryService } from './service'

export interface BookImageItem { entry: string; name: string; source: string; list: EntryImageList }
export interface BookImagesDeps { service: Pick<LibraryService, 'query' | 'categories'>; tokenInfo: (codeSet: string, prop: string, item: unknown) => Promise<TokenInfo>; tokenProps: (codeSet: string) => Promise<string[]> }

const keyOf = (name: unknown, source: unknown): string => `${String(name ?? '').toLowerCase()}|${String(source ?? '').toLowerCase()}`

/** 有图可看的类别：作者有「类别 + Fluff」的，或作者有棋子图规则的。 */
export async function imageProps(d: BookImagesDeps, set: string, codeSet: string): Promise<Array<{ prop: string; count: number }>> {
  const cats = await d.service.categories(set)
  const tokens = new Set(await d.tokenProps(codeSet))
  return Object.entries(cats).filter(([prop, n]) => n > 0 && !prop.endsWith('Fluff') && ((prop + 'Fluff') in cats || tokens.has(prop))).map(([prop, count]) => ({ prop, count }))
}

/** 一个类别里有哪几本书（来源编号 + 条目数）。 */
export async function booksOf(d: BookImagesDeps, set: string, prop: string): Promise<Array<{ source: string; count: number }>> {
  const rows = await d.service.query(set, prop)
  const m = new Map<string, number>()
  for (const r of rows) if (r.source) m.set(r.source, (m.get(r.source) ?? 0) + 1)
  return [...m].map(([source, count]) => ({ source, count })).sort((a, b) => a.source.localeCompare(b.source))
}

/** 一本书里这个类别的全部条目的图（只列有图的）。 */
export async function bookImages(d: BookImagesDeps, set: string, codeSet: string, prop: string, source: string, signal?: AbortSignal): Promise<BookImageItem[]> {
  const base = await d.service.query(set, prop, { source })
  const cats = await d.service.categories(set)
  const fluffRows = (prop + 'Fluff') in cats ? await d.service.query(set, prop + 'Fluff', { source }) : []
  const fluff = new Map(fluffRows.map((r) => [keyOf((r.item as { name?: unknown }).name, r.source), r.item as { entries?: unknown; images?: unknown }]))
  const tokens = new Set(await d.tokenProps(codeSet))
  const out: BookImageItem[] = []
  for (const row of base) {
    if (signal?.aborted) break
    const item = row.item as { name?: string }
    const token = tokens.has(prop) ? await d.tokenInfo(codeSet, prop, item).catch((e: unknown): TokenInfo => ({ state: 'failed', reason: String(e instanceof Error ? e.message : e).slice(0, 160) })) : ({ state: 'none' } as const)
    const list = describeEntryImages({ set, prop, entry: row.hash ?? '', item, fluff: fluff.get(keyOf(item.name, row.source)) ?? null, token })
    // 地图类不进素材；没有任何可用图的条目不出现（棋子图算不出的另说：失败也要让人看见原因）
    const usable = list.images.filter((i: EntryImage) => i.role !== 'map')
    if (usable.length || list.token.state === 'failed') out.push({ entry: row.hash ?? '', name: String(item.name ?? row.hash), source: row.source ?? source, list })
  }
  return out
}
