// P8-5B0 遗留收尾：地图包导入地图库——按包里原来的地图集放入（每个原集在书架新建同名集、重名加（2）、不并进已有集），
// 失败时刚建的书架地图集一起撤销；确认前不存原件，没存成的原件清掉（有人在用的一个不删）。
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import { deleteUnreferencedBlobs } from '../../src/core/files/blob-refs'
import { docId } from '../../src/core/map/ids'
import { planSave, buildSave, seededIds } from '../../src/core/map/library/save'
import { MapLibrary } from '../../src/core/map/library/service'
import type { BaseDocs } from '../../src/core/map/overlay'
import { useAppStore } from '../../src/stores/app'
import { useMapShelfSave } from '../../src/stores/map-shelf-save'
import { withDb } from '../helpers/fixtures'

const mk = (id: string, name: string, parent?: string): { scene: string; docs: BaseDocs } => ({
  scene: id,
  docs: { scene: { _id: id, name, folder: 'PKG', flags: { 'trpg-assistant': { ...(parent ? { parent } : {}) } } }, layers: [], notes: [], nfolders: [], sources: [] } as BaseDocs,
})
beforeEach(() => setActivePinia(createPinia()))

describe('buildSave：每张图各自的地图集', () => {
  it('给函数时按图取地图集；同一集里同名自动（2）；父子关系照样换成新编号', () => {
    const items = [mk('A', '北地'), mk('B', '深水城', 'A'), mk('C', '冰风谷')]
    const rows = planSave(items, [], null, true)
    const out = buildSave(items, rows, [], (sc) => (sc === 'C' ? 'SH-2' : 'SH-1'), seededIds('t'))
    const sc = (i: number) => out[i]!.docs.scene as { folder: string; flags: { 'trpg-assistant': { parent?: string } } }
    expect([sc(0).folder, sc(1).folder, sc(2).folder]).toEqual(['SH-1', 'SH-1', 'SH-2'])
    expect(sc(1).flags['trpg-assistant'].parent).toBe(out[0]!.map)
  })
})

describe('存到地图库：按原来的地图集', () => {
  const setup = async (db: Parameters<Parameters<typeof withDb>[0]>[0], existing: string[] = []) => {
    const app = useAppStore()
    app.setServices({ db, mapLibrary: new MapLibrary(db), now: () => 1 } as never)
    const atlases: Array<{ _id: string; name: string }> = existing.map((name) => ({ _id: docId(), name }))
    const api = useMapShelfSave({ lineage: async () => null,
      raw: () => ({}), shelfScenes: () => [], shelfAtlasOf: () => null, shelfFolders: () => [], shelfAddFolders: async () => undefined, shelfDropFolders: async () => undefined, shelfAtlases: () => atlases as never,
      shelfCreateAtlas: async (name) => { const _id = docId(); atlases.push({ _id, name }); return _id },
      shelfRemoveAtlas: async (id) => { atlases.splice(atlases.findIndex((a) => a._id === id), 1) },
    })
    return { api, atlases }
  }
  it('每个原集新建同名集；书架已有同名集 = 建「名（2）」不并进去；没有集名的放默认地图集', async () => {
    await withDb(async (db) => {
      const { api, atlases } = await setup(db, ['剑湾北地'])
      const items = [mk('A', '北地全图'), mk('B', '深水城', 'A'), mk('C', '冰风谷'), mk('D', '散图')]
      const rows = planSave(items, [], null, true)
      const out = await api.apply(items, rows, { original: { A: '剑湾北地', B: '剑湾北地', C: '冰风谷', D: '' } })
      expect(out.length).toBe(4)
      expect(atlases.map((a) => a.name)).toEqual(['剑湾北地', '剑湾北地（2）', '冰风谷', '默认地图集'])
      const folder = (i: number) => (out[i]!.docs.scene as { folder: string }).folder
      const idOf = (n: string) => atlases.find((a) => a.name === n)!._id
      expect([folder(0), folder(1), folder(2), folder(3)]).toEqual([idOf('剑湾北地（2）'), idOf('剑湾北地（2）'), idOf('冰风谷'), idOf('默认地图集')])
      expect((out[1]!.docs.scene as { flags: { 'trpg-assistant': { parent?: string } } }).flags['trpg-assistant'].parent).toBe(out[0]!.map)
      expect(await db.mapBases.count()).toBe(4)
    })
  })
  it('导入草稿里这次临时建的地图集不占名字：书架已有「北地」，草稿里临时的「北地（2）」不算，新建的就叫「北地（2）」', async () => {
    await withDb(async (db) => {
      const { api, atlases } = await setup(db, ['北地', '北地（2）'])
      const draft = atlases[1]!._id
      const items = [mk('A', '图一')]
      const out = await api.apply(items, planSave(items, [], null, true), { original: { A: '北地' }, except: [draft] })
      expect(atlases.map((a) => a.name)).toEqual(['北地', '北地（2）', '北地（2）'])
      expect((out[0]!.docs.scene as { folder: string }).folder).toBe(atlases[2]!._id)
    })
  })
  it('写入失败（来源地址带密钥）：整批不写，刚建的书架地图集全部撤销', async () => {
    await withDb(async (db) => {
      const { api, atlases } = await setup(db, ['已有'])
      const good = mk('A', '好图'), bad = mk('B', '坏图')
      ;(bad.docs as unknown as { sources: unknown[] }).sources = [{ id: 'S', name: 'x', uses: [{ as: 'data', scene: 'B' }], files: [], location: { kind: 'url', url: 'https://x.example/a.png?token=abc123secret' } }]
      const items = [good, bad]
      await expect(api.apply(items, planSave(items, [], null, true), { original: { A: '甲', B: '乙' } })).rejects.toThrow()
      expect(await db.mapBases.count()).toBe(0)
      expect(atlases.map((a) => a.name)).toEqual(['已有'])
    })
  })
})

describe('没存成的新存原件清掉，有人用的不删', () => {
  it('discard：没人引用的删掉；已经被战役数据引用的一个都不删', async () => {
    await withDb(async (db) => {
      const used = 'a'.repeat(64), orphan = 'b'.repeat(64)
      for (const hash of [used, orphan]) await db.blobs.put({ hash, bytes: new Uint8Array([1, 2, 3]), mime: 'image/png', size: 3, createdAt: 1 } as never)
      await db.workspaces.put({ ownerKey: 'A', ownerLabel: '卡A', ruleId: 'x', data: { map: { scenes: [{ _id: 'S', levels: [{ _id: 'L', background: { src: `trpg-asset/${used}.png` } }] }] } } } as never)
      const dropped = await deleteUnreferencedBlobs(db, [used, orphan])
      expect(dropped).toEqual([orphan])
      expect(await db.blobs.get(used)).toBeTruthy()
      expect(await db.blobs.get(orphan)).toBeUndefined()
    })
  })
})
