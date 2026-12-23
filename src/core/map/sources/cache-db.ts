// 读取结果缓存（P8-F F1）：读取器读出的目录、对象、筛选结果。可以整个删掉，删了从原件重建（v2 §7）。
//   单独一个数据库（不进用户数据库、不进存档、不进导出包）；同一原件 + 同样读法 + 同一读取器版本 = 同一个键，各战役共享。
//   写法：先按键写成 building，全部核对完才改成 ready；读只认 ready；失败 / 取消把这个键的半成品全删掉。
import Dexie, { type Table } from 'dexie'
import type { Catalog, RecordExtra } from './types'

export interface BuildRecord {
  key: string
  state: 'building' | 'ready'
  reader: string
  readerVersion: string
  cacheVersion: number
  catalog: Catalog | null
  createdAt: number
  /** 耗时等记录（F1 要求记首次导入 / 再次读取的耗时）。 */
  stats: Record<string, number>
}

export interface ObjectRecord {
  key: string
  item: string
  id: string
  /** 原顺序（分批读取按它排）。 */
  seq: number
  value: unknown
  /** 附属资料里对得上的内容（types.ts RecordExtra）。 */
  extra?: RecordExtra[]
}

/** 一组原编号（例如 QGIS 图层按工程筛选条件筛出的要素编号），指向另一个键里的对象，不复制内容。 */
export interface ListRecord {
  key: string
  item: string
  /** 对象所在的键和子项（被引用的数据文件那条缓存）。 */
  target: { key: string; item: string }
  ids: string[]
}

export class MapCacheDatabase extends Dexie {
  builds!: Table<BuildRecord, string>
  objects!: Table<ObjectRecord, [string, string, string]>
  lists!: Table<ListRecord, [string, string]>

  constructor(name: string) {
    super(name)
    this.version(1).stores({
      builds: 'key, state',
      objects: '[key+item+id], key, [key+item+seq]',
      lists: '[key+item], key',
    })
  }

  /** 删掉一个键的全部内容（半成品清理、主动重建前）。 */
  async drop(key: string): Promise<void> {
    await this.transaction('rw', this.builds, this.objects, this.lists, async () => {
      await this.objects.where('key').equals(key).delete()
      await this.lists.where('key').equals(key).delete()
      await this.builds.delete(key)
    })
  }

  async ready(key: string): Promise<BuildRecord | null> {
    const b = await this.builds.get(key)
    return b?.state === 'ready' ? b : null
  }
}

/** 缓存库名跟着用户库名走（测试用隔离库时缓存也隔离）。 */
export const cacheDbName = (userDb: string): string => `${userDb}-map-cache`
