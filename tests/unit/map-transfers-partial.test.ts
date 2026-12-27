// 文件事务：原件一份份写进资产库，第二份写失败时第一份也要在调用方手里的名单里（退回时才找得到、才清得掉）。
import type { BlobSource } from '../../src/core/transfer/blobSource'
import { createPinia, setActivePinia } from 'pinia'
import { ref } from 'vue'
import { beforeEach, describe, expect, it } from 'vitest'
import { useAppStore } from '../../src/stores/app'
import { useMapTransfers } from '../../src/stores/map-transfers'
import { withDb } from '../helpers/fixtures'

beforeEach(() => setActivePinia(createPinia()))
const png = (n: number): Uint8Array => new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, n])
const make = (db: unknown) => {
  useAppStore().setServices({ db, now: () => 1 } as never)
  return useMapTransfers({ raw: ref({}), space: ref('campaign'), readOnly: ref(false), write: () => undefined })
}

const src = (n: number): BlobSource => ({ size: png(n).length, read: async () => ({ bytes: png(n), mime: 'image/png' }) })
describe('storeImages：中途失败也留下已存清单', () => {
  it('第二份写入失败：抛错，但调用方给的名单里已经有第一份；退回时清它', async () => {
    await withDb(async (db) => {
      const t = make(db)
      const real = db.blobs.put.bind(db.blobs)
      let n = 0
      db.blobs.put = ((x: Parameters<typeof real>[0]) => (++n === 2 ? Promise.reject(new Error('磁盘满了')) : real(x))) as typeof db.blobs.put
      const into: string[] = []
      await expect(t.storeImages(new Map([['h1', src(1)], ['h2', src(2)], ['h3', src(3)]]), into)).rejects.toThrow('磁盘满了')
      expect(into).toEqual(['h1'])
      expect(await db.blobs.get('h1')).toBeTruthy()
      expect(await db.blobs.get('h2')).toBeUndefined()
    })
  })
  it('原来就有的不重复存、不进名单（退回时不会误清别处在用的）；没给名单照旧交回新存的', async () => {
    await withDb(async (db) => {
      const t = make(db)
      await t.storeImages(new Map([['h1', src(1)]]))
      const into: string[] = []
      expect(await t.storeImages(new Map([['h1', src(1)], ['h2', src(2)]]), into)).toEqual(['h2'])
      expect(into).toEqual(['h2'])
    })
  })
})
