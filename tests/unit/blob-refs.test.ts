// 共用文件回收的引用核查（P8-3 第三单元）：只核查和列候选；用着的文件一个都不进候选，导入放弃前的保险按它来。
import { describe, expect, it } from 'vitest'
import { referencedAnywhere, scanBlobReferences } from '../../src/core/files/blob-refs'
import { withDb } from '../helpers/fixtures'

const sha = (c: string): string => c.repeat(64)
const blob = (hash: string) => ({ hash, bytes: new Uint8Array([1, 2, 3]), mime: 'image/png', size: 3, createdAt: 1 })
const asset = (hash: string): string => `trpg-asset/${hash}.png`

describe('scanBlobReferences / referencedAnywhere', () => {
  it('当前数据、存档、最近删除的存档、书架版本、书架整理记录、设置、来源原件都算在用；谁都不用的才是候选', async () => {
    await withDb(async (db) => {
      const [W, S, D, V, K, T, O, FREE] = ['a', 'b', 'c', 'd', 'e', 'f', '1', '0'].map(sha)
      await db.blobs.bulkPut([W, S, D, V, K, T, O, FREE].map((h) => blob(h!)))
      await db.workspaces.put({ ownerKey: 'o1', ownerLabel: '卡一', ruleId: 'x', data: { map: { scenes: [{ levels: [{ background: { src: asset(W!) } }] }], sources: [{ id: 's1', files: [{ hash: O, path: 'a.geojson', asset: asset(O!) }] }] } } } as never)
      await db.saves.put({ id: 'sv1', ownerKey: 'o1', ownerLabel: '卡一', ruleId: 'x', kind: 'manual', name: '第一幕', data: { people: [{ avatar: asset(S!) }] } } as never)
      await db.saves.put({ id: 'sv2', ownerKey: 'o1', ownerLabel: '卡一', ruleId: 'x', kind: 'manual', name: '旧档', deletedAt: 5, data: { notes: [{ img: { $asset: D } }] } } as never)
      await db.mapObjects.put({ hash: 'h-obj', data: { _id: 'S', levels: [{ background: { src: asset(V!) } }] } })
      await db.mapWork.put({ key: 'library', map: { scenes: [{ tokenImg: asset(K!) }] }, rev: 1, updatedAt: 1 })
      await db.meta.put({ key: 'settings', value: { backdrop: asset(T!) } })
      const r = await scanBlobReferences(db)
      expect(r.candidates.map((c) => c.hash)).toEqual([FREE])
      expect(r.kept.map((k) => k.hash).sort()).toEqual([W, S, D, V, K, T, O].sort())
      const byHash = new Map(r.kept.map((k) => [k.hash, k.holders.map((h) => h.kind)]))
      expect(byHash.get(D!)).toEqual(['recent-deleted-save'])
      expect(byHash.get(V!)).toEqual(['shelf-version'])
      expect(byHash.get(O!)).toEqual(['workspace'])
      expect(r.unverified).toEqual([]) // 素材卡并进核查后，没有查不了的来源了
      // 导入放弃前的保险：问到的文件里，还有人用的一个都不能删
      expect([...(await referencedAnywhere(db, [W!, FREE!, D!]))].sort()).toEqual([W, D].sort())
      expect((await referencedAnywhere(db, [])).size).toBe(0)
      // 只读：核查不动任何文件
      expect(await db.blobs.count()).toBe(8)
    })
  })
  it('两处同时在用：都列出来；全不用：进候选', async () => {
    await withDb(async (db) => {
      const A = sha('a'), B = sha('b')
      await db.blobs.bulkPut([blob(A), blob(B)])
      await db.workspaces.put({ ownerKey: 'o1', ownerLabel: '卡一', ruleId: 'x', data: { x: asset(A) } } as never)
      await db.workspaces.put({ ownerKey: 'o2', ownerLabel: '卡二', ruleId: 'x', data: { y: asset(A) } } as never)
      const r = await scanBlobReferences(db)
      expect(r.kept[0]!.holders.map((h) => h.label).sort()).toEqual(['卡一（当前数据）', '卡二（当前数据）'])
      expect(r.candidates.map((c) => c.hash)).toEqual([B])
    })
  })
})
