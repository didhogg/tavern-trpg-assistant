// 一份来源里有哪几张底图（P8-rendering 单元 1）：是不是底图、哪一种，看子层，不看读取器——uMap 一份文件里既有底图又有地点，WMTS 一份说明里有好几张。
//   计划里的一张底图写成 endKey：只有一张的写来源编号，好几张的写「来源#子层」。
import type { CatalogItem } from '../sources/types'
import { endOf } from './relations'

const isBase = (i: CatalogItem): boolean => i.what === 'picture'
/** 底图子层，按作者写的上下次序（上面的在前）。 */
export const basesIn = (items: readonly CatalogItem[]): CatalogItem[] => items.filter(isBase).map((it, i) => ({ it, i })).sort((a, b) => Number(a.it.detail.baseOrder ?? a.i) - Number(b.it.detail.baseOrder ?? b.i)).map((x) => x.it)
export const baseKey = (source: string, item: string | undefined, items: readonly CatalogItem[]): string => (item !== undefined && items.filter(isBase).length > 1 ? `${source}#${item}` : source)
/** 计划里的一张底图指的是哪一个子层；没写 = 这份来源唯一的那张。 */
export const baseItemOf = (key: string, items: readonly CatalogItem[] | undefined): CatalogItem | undefined => { const e = endOf(key), all = basesIn(items ?? []); return e.item === undefined ? all[0] : all.find((i) => i.key === e.item) }
export const baseSource = (key: string): string => endOf(key).source
