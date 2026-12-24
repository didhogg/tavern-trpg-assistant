// P8-3 第三单元安全检查 S1–S3（开放删除按钮前的隔离验证，直接调正式服务）：
//   S1 战役直删：只动当前分支；S2 书架移除：只动书架、旧档仍可读；S3 删存档前留库：整批原子、取消零写入、重试不重复。
//   每项都同时核对「别人没被动」：别的战役、历史存档、书架、共用文件。
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import { scanBlobReferences } from '../../src/core/files/blob-refs'
import { docId } from '../../src/core/map/ids'
import { MapLibrary } from '../../src/core/map/library/service'
import { placeCopies } from '../../src/core/map/library/place'
import { deleteScene, deleteSceneTree } from '../../src/core/map/ops'
import { composeMap, type BaseDocs, type Doc } from '../../src/core/map/overlay'
import { useAppStore } from '../../src/stores/app'
import { useMapLibraryStore } from '../../src/stores/map-library'
import { useMapShelfSave } from '../../src/stores/map-shelf-save'
import { withDb } from '../helpers/fixtures'

const H_BG = 'b'.repeat(64), H_SRC = 'c'.repeat(64)
const asset = (h: string): string => `trpg-asset/${h}.png`
const shelfDocs = (name = '深水城'): BaseDocs => ({
  scene: { _id: 'MAPM', name, folder: 'SHELFA', width: 100, height: 100, levels: [{ _id: 'L1', background: { src: asset(H_BG) } }], flags: { 'trpg-assistant': {} } },
  layers: [{ id: 'ly1', scene: 'MAPM', name: '手画', data: { features: [{ id: 'f1', properties: { name: '旅店' } }] } }],
  notes: [], nfolders: [],
  sources: [{ id: 'src1', name: 't.geojson', uses: [{ as: 'data', scene: 'MAPM' }], files: [{ hash: H_SRC, path: 't.geojson', asset: asset(H_SRC) }] }],
})
/** 把书架图放进一个战役，交回战役的地图段（独立副本）。 */
function campaign(docs: BaseDocs, version: string, times = 1, extra: Doc = {}): { map: Doc; scenes: string[] } {
  const scenes: Doc[] = [], layers: Doc[] = [], sources: Doc[] = []
  const ids: string[] = []
  for (let i = 0; i < times; i++) {
    const [p] = placeCopies([{ map: 'MAPM', version, docs }], { atlas: 'CAMPATLAS', parent: null }, scenes.map((s) => ({ name: String(s.name), atlas: 'CAMPATLAS', parent: null })), docId)
    scenes.push(p!.docs.scene); layers.push(...p!.docs.layers); sources.push(...p!.docs.sources); ids.push(String(p!.docs.scene._id))
  }
  return { map: { scenes, layers, journal: [], folders: [{ _id: 'CAMPATLAS', name: '剑湾', type: 'Scene', folder: null }], sources, positions: [{ who: 'p1', scene: ids[0] }], groups: [], ...extra }, scenes: ids }
}
const json = (v: unknown): string => JSON.stringify(v)

beforeEach(() => setActivePinia(createPinia()))

describe('S1 战役直删', () => {
  it('只动当前战役这一张：同战役另一份、别的战役、历史存档、书架、共用文件都不动', async () => {
    await withDb(async (db) => {
      const lib = new MapLibrary(db)
      const [v1] = await lib.saveBatch([{ map: 'MAPM', docs: shelfDocs() }])
      await db.blobs.bulkPut([H_BG, H_SRC].map((hash) => ({ hash, bytes: new Uint8Array([1]), mime: 'image/png', size: 1, createdAt: 1 })))
      const A = campaign(shelfDocs(), v1!.id, 2)
      const B = campaign(shelfDocs(), v1!.id)
      await db.workspaces.put({ ownerKey: 'A', ownerLabel: '卡A', ruleId: 'x', data: { map: A.map } } as never)
      await db.workspaces.put({ ownerKey: 'B', ownerLabel: '卡B', ruleId: 'x', data: { map: B.map } } as never)
      await db.saves.put({ id: 's-hist', ownerKey: 'A', ownerLabel: '卡A', ruleId: 'x', kind: 'manual', name: '第一幕', snapshot: { map: structuredClone(A.map) } } as never)
      const bBefore = json(B.map), histBefore = json((await db.saves.get('s-hist'))!.snapshot)
      const { map: afterA } = deleteScene(A.map, A.scenes[0]!)
      // A：这一张和它的图层、来源记录、队伍位置都没了；另一份完整保留
      expect((afterA.scenes as Doc[]).map((s) => s._id)).toEqual([A.scenes[1]])
      expect((afterA.layers as Doc[]).every((l) => l.scene === A.scenes[1])).toBe(true)
      expect((afterA.sources as Doc[]).length).toBe(1)
      expect(afterA.positions).toEqual([])
      await db.workspaces.update('A', { data: { map: afterA } } as never)
      // 别人没被动
      expect(json((await db.workspaces.get('B'))!.data.map)).toBe(bBefore)
      expect(json((await db.saves.get('s-hist'))!.snapshot)).toBe(histBefore)
      expect((await new MapLibrary(db).load(v1!.id))!.scene.name).toBe('深水城')
      const r = await scanBlobReferences(db)
      expect(r.candidates).toEqual([])
      expect(r.kept.map((k) => k.hash).sort()).toEqual([H_BG, H_SRC].sort())
    })
  })
  it('连下级一起删：这张和名下所有图一并去掉，别的图和它们的位置不动', () => {
    const sc = (id: string, parent?: string): Doc => ({ _id: id, name: id, flags: { 'trpg-assistant': parent ? { parent } : {} } })
    const raw: Doc = { scenes: [sc('P'), sc('C', 'P'), sc('G', 'C'), sc('O')], layers: [{ id: 'l', scene: 'G' }, { id: 'l2', scene: 'O' }], positions: [{ who: 'a', scene: 'G' }, { who: 'b', scene: 'O' }], sources: [], journal: [], folders: [] }
    const { map, removed } = deleteSceneTree(raw, 'P')
    expect(removed.sort()).toEqual(['C', 'G', 'P'])
    expect((map.scenes as Doc[]).map((s) => s._id)).toEqual(['O'])
    expect(map.layers).toEqual([{ id: 'l2', scene: 'O' }])
    expect(map.positions).toEqual([{ who: 'b', scene: 'O' }])
  })
  it('删前留库：保存失败（来源地址带密钥）整批不写、刚建的书架地图集一起撤销；成功后书架多一张', async () => {
    await withDb(async (db) => {
      const app = useAppStore()
      const lib = new MapLibrary(db)
      app.setServices({ db, mapLibrary: lib, now: () => 1 } as never)
      const atlases: Array<{ _id: string; name: string }> = []
      const doc = shelfDocs()
      const c = campaign(doc, 'v', 1)
      const bad = structuredClone(c)
      ;(bad.map.sources as Doc[])[0]!.location = { kind: 'url', url: 'https://x.example/a.png?token=abc123secret' }
      let raw: Doc = bad.map
      const api = useMapShelfSave({ lineage: async () => null,
        raw: () => raw, shelfScenes: () => [], shelfAtlasOf: () => null, shelfFolders: () => [], shelfAddFolders: async () => undefined, shelfDropFolders: async () => undefined, shelfAtlases: () => atlases as never,
        shelfCreateAtlas: async (name) => { const _id = docId(); atlases.push({ _id, name }); return _id },
        shelfRemoveAtlas: async (id) => { atlases.splice(atlases.findIndex((a) => a._id === id), 1) },
      })
      await expect(api.saveBeforeDelete(bad.scenes, '剑湾')).rejects.toThrow()
      expect(await db.mapBases.count()).toBe(0)
      expect(atlases).toEqual([])
      raw = c.map
      const saved = await api.saveBeforeDelete(c.scenes, '剑湾')
      expect(saved.length).toBe(1)
      expect(await db.mapBases.count()).toBe(1)
      expect(atlases.map((a) => a.name)).toEqual(['剑湾'])
      // 同样的图再留一次：重复的一律另存（不更新书架里已有的）
      await api.saveBeforeDelete(c.scenes, '剑湾')
      expect(await db.mapBases.count()).toBe(2)
      expect(atlases.length).toBe(1)
      void useMapLibraryStore
    })
  })
})

describe('刚打开插件就看书架', () => {
  it('读书架时连整理记录一起读：没有它，图都在也列不出来', async () => {
    await withDb(async (db) => {
      setActivePinia(createPinia())
      const lib = new MapLibrary(db)
      useAppStore().svc = (() => ({ mapLibrary: lib })) as never
      await lib.createVersion('MAPM', shelfDocs())
      const store = useMapLibraryStore()
      const api = useMapShelfSave({ lineage: async () => null, raw: () => ({}), shelfScenes: () => [], shelfAtlasOf: () => null, shelfFolders: () => [], shelfAddFolders: async () => undefined, shelfDropFolders: async () => undefined, shelfAtlases: () => [], shelfCreateAtlas: async () => '', shelfRemoveAtlas: async () => undefined })
      expect(store.work).toBeNull()
      await api.loadShelf()
      expect(store.work).not.toBeNull(); expect(store.shownBases.map((b) => b.map)).toEqual(['MAPM'])
    })
  })
})

describe('S2 书架移除', () => {
  it('没有旧档在读：这张图的书架记录删掉；战役里的独立副本和共用文件不动', async () => {
    await withDb(async (db) => {
      const lib = new MapLibrary(db)
      const [v1] = await lib.saveBatch([{ map: 'MAPM', docs: shelfDocs() }])
      await lib.saveBatch([{ map: 'MAPM', docs: { ...shelfDocs('深水城新版'), scene: { ...shelfDocs().scene, name: '深水城新版' } } }])
      await db.blobs.bulkPut([H_BG, H_SRC].map((hash) => ({ hash, bytes: new Uint8Array([1]), mime: 'image/png', size: 1, createdAt: 1 })))
      const A = campaign(shelfDocs(), v1!.id)
      await db.workspaces.put({ ownerKey: 'A', ownerLabel: '卡A', ruleId: 'x', data: { map: A.map } } as never)
      const before = json(A.map)
      expect(await lib.removeFromShelf('MAPM')).toBe('purged')
      expect(await db.mapBases.count()).toBe(0)
      expect(await db.mapVersions.count()).toBe(0)
      expect(json((await db.workspaces.get('A'))!.data.map)).toBe(before)
      // 共用文件一个字节没动；书架那边的记录没了，只有战役在用
      expect(await db.blobs.count()).toBe(2)
      const r = await scanBlobReferences(db)
      expect(r.kept.every((k) => k.holders.every((h) => h.kind === 'workspace'))).toBe(true)
      expect(await lib.removeFromShelf('MAPM')).toBe('absent')
    })
  })
  it('旧存档里还有「书架引用」读着它的版本：只从列表隐藏，数据留着，旧档照常合成打开', async () => {
    await withDb(async (db) => {
      const lib = new MapLibrary(db)
      const [v1] = await lib.saveBatch([{ map: 'MAPM', docs: shelfDocs() }])
      const legacy: Doc = { refs: [{ map: 'MAPM', version: v1!.id, name: '深水城' }], scenes: [], layers: [], journal: [], folders: [] }
      await db.saves.put({ id: 'old', ownerKey: 'A', ownerLabel: '卡A', ruleId: 'x', kind: 'manual', name: '旧档', snapshot: { map: legacy } } as never)
      expect(await lib.removeFromShelf('MAPM')).toBe('hidden')
      expect((await db.mapBases.get('MAPM'))!.hidden).toBe(true)
      const fresh = new MapLibrary(db)
      const docs = await fresh.load(v1!.id)
      expect(docs).not.toBeNull()
      expect((composeMap(legacy, () => docs!).block.scenes as Doc[])[0]!.name).toBe('深水城')
    })
  })
  it('删书架地图集并连同里面的图：逐张移除，战役不动', async () => {
    await withDb(async (db) => {
      const app = useAppStore()
      const lib = new MapLibrary(db)
      app.setServices({ db, mapLibrary: lib, now: () => 1 } as never)
      const [v1] = await lib.saveBatch([{ map: 'MAPM', docs: shelfDocs() }])
      const A = campaign(shelfDocs(), v1!.id)
      await db.workspaces.put({ ownerKey: 'A', ownerLabel: '卡A', ruleId: 'x', data: { map: A.map } } as never)
      const before = json(A.map)
      const removed: string[] = []
      const api = useMapShelfSave({ lineage: async () => null, raw: () => ({}), shelfScenes: () => [], shelfAtlasOf: () => null, shelfFolders: () => [], shelfAddFolders: async () => undefined, shelfDropFolders: async () => undefined, shelfAtlases: () => [], shelfCreateAtlas: async () => 'x', shelfRemoveAtlas: async (id) => { removed.push(id) } })
      await api.removeShelfAtlas('SHELFA', 'delete')
      expect(await db.mapBases.count()).toBe(0)
      expect(removed).toEqual(['SHELFA'])
      expect(json((await db.workspaces.get('A'))!.data.map)).toBe(before)
    })
  })
})

describe('S2 删书架地图集（move）', () => {
  it('集里的图转去默认地图集（没有就在书架上建一个）；删的就是默认集时不能转', async () => {
    await withDb(async (db) => {
      const app = useAppStore()
      app.setServices({ db, mapLibrary: new MapLibrary(db), now: () => 1 } as never)
      const calls: Array<[string, string | null]> = []
      const created: string[] = []
      const atlases: Array<{ _id: string; name: string }> = []
      const api = useMapShelfSave({ lineage: async () => null, raw: () => ({}), shelfScenes: () => [], shelfAtlasOf: () => null, shelfFolders: () => [], shelfAddFolders: async () => undefined, shelfDropFolders: async () => undefined, shelfAtlases: () => atlases as never, shelfCreateAtlas: async (n) => { created.push(n); const _id = `new-${n}`; atlases.push({ _id, name: n }); return _id }, shelfRemoveAtlas: async (id, to) => { calls.push([id, to]) } })
      await api.removeShelfAtlas('A1', 'move')
      expect(created).toEqual(['默认地图集'])
      expect(calls).toEqual([['A1', 'new-默认地图集']])
      await api.removeShelfAtlas('A2', 'move')
      expect(created).toEqual(['默认地图集'])
      expect(calls[1]).toEqual(['A2', 'new-默认地图集'])
      await expect(api.removeShelfAtlas('new-默认地图集', 'move')).rejects.toThrow('默认地图集')
    })
  })
})

describe('S3 删存档前留库', () => {
  const saveRow = (id: string, name: string, doc: BaseDocs, extra: Doc = {}) => ({ id, name, snapshot: { map: campaign(doc, 'v').map, ...extra } })
  it('每个存档一个以存档名命名的书架地图集；重名的图各自另存；整批原子，任一失败整批不写；重试不重复', async () => {
    await withDb(async (db) => {
      const app = useAppStore()
      const lib = new MapLibrary(db)
      app.setServices({ db, mapLibrary: lib, now: () => 1 } as never)
      const atlases: Array<{ _id: string; name: string }> = []
      const api = useMapShelfSave({ lineage: async () => null,
        raw: () => ({}), shelfScenes: () => [], shelfAtlasOf: () => null, shelfFolders: () => [], shelfAddFolders: async () => undefined, shelfDropFolders: async () => undefined, shelfAtlases: () => atlases as never,
        shelfCreateAtlas: async (name) => { const _id = docId(); atlases.push({ _id, name }); return _id },
        shelfRemoveAtlas: async (id) => { atlases.splice(atlases.findIndex((a) => a._id === id), 1) },
      })
      const s1 = saveRow('save-1', '第三幕', shelfDocs())
      const s2 = saveRow('save-2', '旧档', shelfDocs())
      const bad = saveRow('save-3', '坏档', shelfDocs())
      ;(bad.snapshot.map.sources as Doc[])[0]!.location = { kind: 'url', url: 'https://x.example/a.png?token=abc123secret' }
      const savesBefore = json([s1, s2, bad])
      // 第三个存档写不进去：前两个也不留，书架地图集也撤销
      await expect(api.saveSavesBeforePurge([s1, s2, bad])).rejects.toThrow()
      expect(await db.mapBases.count()).toBe(0)
      expect(atlases).toEqual([])
      // 好的两个：两个集，各一张图（图名相同但在不同集里，不用改名）
      const out = await api.saveSavesBeforePurge([s1, s2])
      expect(out.length).toBe(2)
      expect(atlases.map((a) => a.name).sort()).toEqual(['旧档', '第三幕'])
      expect(await db.mapBases.count()).toBe(2)
      // 重试同一批：库里还是 2 张、2 个版本、2 个集，名字不变
      await api.saveSavesBeforePurge([s1, s2])
      expect(await db.mapBases.count()).toBe(2)
      expect(await db.mapVersions.count()).toBe(2)
      expect(atlases.length).toBe(2)
      expect((await Promise.all((await db.mapBases.toArray()).map((b) => b.name))).sort()).toEqual(['深水城', '深水城'])
      // 存档本身一个字没动（删存档是调用方的事，成功之后才做）
      expect(json([s1, s2, bad])).toBe(savesBefore)
    })
  })
  it('旧档里的「书架引用 + 补丁」图：先按书架版本合成再存；没有地图的存档不进结果', async () => {
    await withDb(async (db) => {
      const app = useAppStore()
      const lib = new MapLibrary(db)
      app.setServices({ db, mapLibrary: lib, now: () => 1 } as never)
      const [v1] = await lib.saveBatch([{ map: 'MAPM', docs: shelfDocs() }])
      const api = useMapShelfSave({ lineage: async () => null, raw: () => ({}), shelfScenes: () => [], shelfAtlasOf: () => null, shelfFolders: () => [], shelfAddFolders: async () => undefined, shelfDropFolders: async () => undefined, shelfAtlases: () => [], shelfCreateAtlas: async () => 'ATLAS', shelfRemoveAtlas: async () => undefined })
      const legacy = { id: 'old', name: '旧档', snapshot: { map: { refs: [{ map: 'MAPM', version: v1!.id, name: '深水城' }], scenes: [], layers: [], journal: [], folders: [] } } }
      const empty = { id: 'none', name: '没图', snapshot: { map: { scenes: [], layers: [], journal: [], folders: [] } } }
      const out = await api.saveSavesBeforePurge([legacy, empty])
      expect(out.length).toBe(1)
      expect(await db.mapBases.count()).toBe(2)
    })
  })
})
