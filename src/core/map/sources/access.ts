// 读取入口（P8-F F1，第三层最小版）：只读缓存，不启动读取器、不重新解析原件。
//   缓存没有 / 失效 → 明说「要重建」，由调用方明确走重建（client.build），不静默重读。
//   QGIS 图层的对象 = 它指向的数据文件缓存里的对象（有筛选就按筛出的编号取，没有筛选就是整张表）；不复制内容。
import { MapCacheDatabase, cacheDbName } from './cache-db'
import { cacheKey } from './registry'
import type { Catalog, CatalogItem, OriginalFile, SourceObject, SourceRecord } from './types'

export type Ready<T> = { ok: true; value: T } | { ok: false; reason: 'needs-build' | 'missing'; message: string }

export class SourceAccess {
  readonly cache: MapCacheDatabase
  constructor(userDb: string) { this.cache = new MapCacheDatabase(cacheDbName(userDb)) }

  async catalog(src: SourceRecord, files: OriginalFile[]): Promise<Ready<{ key: string; catalog: Catalog }>> {
    const key = await cacheKey(src, files)
    const b = await this.cache.ready(key)
    if (!b?.catalog) return { ok: false, reason: 'needs-build', message: `「${src.entry}」的读取结果不在缓存里（没建过、被清掉或读取器版本变了），要从原件重建` }
    return { ok: true, value: { key, catalog: b.catalog } }
  }

  /** 一项内容里的对象，按原顺序分批取。 */
  async objects(key: string, item: CatalogItem, offset: number, limit: number): Promise<SourceObject[]> {
    const t = item.detail.target as { key: string; item: string } | undefined
    if (t) {
      const list = await this.cache.lists.get([key, item.key])
      if (list) {
        const ids = list.ids.slice(offset, offset + limit)
        const rows = await this.cache.objects.bulkGet(ids.map((id) => [t.key, t.item, id] as [string, string, string]))
        return rows.map((r, i) => ({ item: item.key, id: ids[i]!, value: r?.value, ...(r?.extra ? { extra: r.extra } : {}) }))
      }
      if (item.detail.filter) return [] // 有筛选条件但没筛出结果（GDAL 执行不了）：不拿整表冒充
      return this.page(t.key, t.item, offset, limit, item.key)
    }
    return this.page(key, item.key, offset, limit, item.key)
  }

  private async page(key: string, item: string, offset: number, limit: number, as: string): Promise<SourceObject[]> {
    const rows = await this.cache.objects.where('[key+item+seq]').between([key, item, offset], [key, item, offset + limit], true, false).toArray()
    return rows.map((r) => ({ item: as, id: r.id, value: r.value, ...(r.extra ? { extra: r.extra } : {}) }))
  }

  /** 按原编号取一个对象。 */
  async get(key: string, item: CatalogItem, id: string): Promise<SourceObject | null> {
    const t = item.detail.target as { key: string; item: string } | undefined
    if (t) {
      const list = await this.cache.lists.get([key, item.key])
      if (list && !list.ids.includes(id)) return null
      if (!list && item.detail.filter) return null
      const r = await this.cache.objects.get([t.key, t.item, id])
      return r ? { item: item.key, id, value: r.value, ...(r.extra ? { extra: r.extra } : {}) } : null
    }
    const r = await this.cache.objects.get([key, item.key, id])
    return r ? { item: item.key, id, value: r.value, ...(r.extra ? { extra: r.extra } : {}) } : null
  }

  /** 原样结构里的一块（例如 QGIS 整棵工程 XML 树）。 */
  async raw(key: string, item: string, id: string): Promise<unknown> {
    return (await this.cache.objects.get([key, item, id]))?.value
  }

  close(): void { this.cache.close() }
}
