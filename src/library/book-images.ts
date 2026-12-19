// 资料库图片区的目录（P8-ASSET-1，设计 §10.6 / §10.14 缺口 10；返修 §0.3-1）：已装资料里的作者图，按「数据源 → 条目类别 → 书」点开才读那一本，不整库复制、不另建索引表。
//   读法：基础条目（hash、名字、本体里的图）+ 同类别的 xxxFluff 条目（背景介绍与图片，作者约定）+ 作者的棋子图规则（逐条问 tokenInfo）。
//   角色 / 地址 / 去重一律走 describeEntryImages，和条目页同一份结果。
//   返修（驾驶员实机反馈）：
//     · 数据源 = 官方资料 + 已装自制包（原来只认官方一个）；没装的、读不出来的单独说，不混成「0 张」。
//     · 「有图的类别」按作者数据里真的找得到图来判（Fluff 里、正文里、或作者给了棋子图规则），不再只认「有 Fluff 表」。
//     · 书旁的数字原来数的是条目；现在数得出图的类别给图数，要逐条问作者程序才知道的（棋子图）说「数不准」，不编数字。
import { describeEntryImages, imageBlocksOf, type EntryImage, type EntryImageList, type TokenInfo } from './entry-images'
import type { LibraryService } from './service'

export interface BookImageItem {
  entry: string; name: string; source: string; list: EntryImageList
  /** 怪物条目的生物类型（作者数据 type 字段原样的类型名，如 dragon）；不是怪物或没写 = 没有。存到我的素材时的分类建议用它（对得上才细分）。 */
  creatureType?: string
}
/** 作者怪物数据的 type：字符串，或 { type: 字符串 | { choose: […] } }（多选的取不准，不猜）。 */
function creatureTypeOf(item: unknown): string | undefined {
  const t = (item as { type?: unknown }).type
  if (typeof t === 'string') return t
  const inner = (t as { type?: unknown } | undefined)?.type
  return typeof inner === 'string' ? inner : undefined
}
/** 一套已装的数据源：官方资料或自制包；label 给人看。 */
export interface LibSet { id: string; kind: 'official' | 'brew'; label: string }
export interface BookImagesDeps {
  service: Pick<LibraryService, 'query' | 'categories'>
  tokenInfo: (codeSet: string, prop: string, item: unknown) => Promise<TokenInfo>
  tokenProps: (codeSet: string) => Promise<string[]>
  /** 这套作者程序下已装、读得出来的数据源（官方 + 自制）；没给 = 只有 officialId。 */
  sets?: (codeSet: string) => Promise<LibSet[]>
  /** 库版本戳：装了新书 / 删了包就变，用来让「这一类有没有图」的结果失效。 */
  stamp?: () => Promise<string>
}

const keyOf = (name: unknown, source: unknown): string => `${String(name ?? '').toLowerCase()}|${String(source ?? '').toLowerCase()}`

/** 已装的数据源（官方 + 自制）。没提供枚举时由调用方给一个兜底。 */
export async function imageSetsOf(d: BookImagesDeps, codeSet: string, fallback: LibSet[] = []): Promise<LibSet[]> {
  return d.sets ? d.sets(codeSet) : fallback
}

// 「这一类有没有图」只随库版本变，按（数据源、类别、版本戳）记在内存里；查过一次不再扫。
const hasImageMemo = new Map<string, Promise<boolean>>()
type Fluff = { entries?: unknown; images?: unknown }

async function fluffRows(d: BookImagesDeps, set: string, prop: string, source?: string) {
  const cats = await d.service.categories(set)
  return (prop + 'Fluff') in cats ? d.service.query(set, prop + 'Fluff', source ? { source } : {}) : []
}

/** 一个类别里是否真的找得到作者图（地图类不算）：先看 Fluff（常见），再看正文；找到第一张就停。 */
async function propHasImages(d: BookImagesDeps, set: string, prop: string): Promise<boolean> {
  const usable = (v: unknown): boolean => imageBlocksOf(v).some((b) => (b as { imageType?: unknown }).imageType !== 'map' && (b as { imageType?: unknown }).imageType !== 'mapPlayer')
  for (const r of await fluffRows(d, set, prop)) { const f = r.item as Fluff; if (usable([f.images, f.entries])) return true }
  for (const r of await d.service.query(set, prop)) if (usable(r.item)) return true
  return false
}

export interface ImageProp {
  prop: string
  /** 基础条目数（不是图数）。 */
  count: number
  /** 作者给了棋子图规则：每条条目有没有棋子图要逐条问作者程序，所以这一类的图数数不准。 */
  tokens: boolean
}

/** 有图可看的类别：作者有棋子图规则的，或在 Fluff / 正文里真的找得到图的。 */
export async function imageProps(d: BookImagesDeps, set: string, codeSet: string): Promise<ImageProp[]> {
  const cats = await d.service.categories(set)
  const tokens = new Set(await d.tokenProps(codeSet))
  const stamp = d.stamp ? await d.stamp() : ''
  const props = Object.entries(cats).filter(([prop, n]) => n > 0 && !prop.endsWith('Fluff'))
  const rows = await Promise.all(props.map(async ([prop, count]): Promise<ImageProp | null> => {
    if (tokens.has(prop)) return { prop, count, tokens: true }
    const key = `${stamp}|${set}|${prop}`
    let p = hasImageMemo.get(key)
    if (!p) { p = propHasImages(d, set, prop); hasImageMemo.set(key, p); p.catch(() => hasImageMemo.delete(key)) }
    return (await p) ? { prop, count, tokens: false } : null
  }))
  return rows.filter((r): r is ImageProp => !!r)
}

/** 一个类别里有哪几本书（来源编号 + 条目数）。 */
export async function booksOf(d: BookImagesDeps, set: string, prop: string): Promise<Array<{ source: string; count: number }>> {
  const rows = await d.service.query(set, prop)
  const m = new Map<string, number>()
  for (const r of rows) if (r.source) m.set(r.source, (m.get(r.source) ?? 0) + 1)
  return [...m].map(([source, count]) => ({ source, count })).sort((a, b) => a.source.localeCompare(b.source))
}

/**
 * 一个类别里每本书的作者图数（不含棋子图：棋子图要逐条问作者程序）。有棋子图规则的类别数不准，调用方照实说「数不准」。
 * 只扫已经解析好的条目和 Fluff，不联网、不问作者程序。
 */
export async function bookImageCounts(d: BookImagesDeps, set: string, prop: string): Promise<Map<string, number>> {
  const base = await d.service.query(set, prop)
  const fluff = new Map((await fluffRows(d, set, prop)).map((r) => [keyOf((r.item as { name?: unknown }).name, r.source), r.item as Fluff]))
  const out = new Map<string, number>()
  for (const row of base) {
    const src = row.source ?? ''
    const item = row.item as { name?: string }
    const f = fluff.get(keyOf(item.name, row.source)) ?? null
    const n = describeEntryImages({ set, prop, entry: row.hash ?? '', item, fluff: f, token: { state: 'none' } }).images.filter((i: EntryImage) => i.role !== 'map').length
    out.set(src, (out.get(src) ?? 0) + n)
  }
  return out
}

/** 一本书里这个类别的全部条目的图（只列有图的）。 */
export async function bookImages(d: BookImagesDeps, set: string, codeSet: string, prop: string, source: string, signal?: AbortSignal): Promise<BookImageItem[]> {
  const base = await d.service.query(set, prop, { source })
  const fluffAll = await fluffRows(d, set, prop, source)
  const fluff = new Map(fluffAll.map((r) => [keyOf((r.item as { name?: unknown }).name, r.source), r.item as Fluff]))
  const tokens = new Set(await d.tokenProps(codeSet))
  const out: BookImageItem[] = []
  for (const row of base) {
    if (signal?.aborted) break
    const item = row.item as { name?: string }
    const token = tokens.has(prop) ? await d.tokenInfo(codeSet, prop, item).catch((e: unknown): TokenInfo => ({ state: 'failed', reason: String(e instanceof Error ? e.message : e).slice(0, 160) })) : ({ state: 'none' } as const)
    const list = describeEntryImages({ set, prop, entry: row.hash ?? '', item, fluff: fluff.get(keyOf(item.name, row.source)) ?? null, token })
    // 地图类不进素材；没有任何可用图的条目不出现（棋子图算不出的另说：失败也要让人看见原因）
    const usable = list.images.filter((i: EntryImage) => i.role !== 'map')
    if (usable.length || list.token.state === 'failed') { const ct = prop === 'monster' ? creatureTypeOf(item) : undefined; out.push({ entry: row.hash ?? '', name: String(item.name ?? row.hash), source: row.source ?? source, list, ...(ct ? { creatureType: ct } : {}) }) }
  }
  return out
}
