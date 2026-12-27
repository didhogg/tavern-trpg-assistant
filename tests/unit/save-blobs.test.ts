import { describe, expect, it } from 'vitest'
import { createServices } from '../../src/core/services'
import { sha256Hex } from '../../src/core/hash'
import { exportSaves } from '../../src/core/transfer/exporter'
import { importSaves } from '../../src/core/transfer/importer'
import { readSaveFile } from '../../src/core/transfer/saveFile'
import { writeZip } from '../../src/core/files/zip'
import { PNG } from '../helpers/fixtures'
import { uuid } from '../../src/core/ids'

function save(id: string, hash?: string) {
  return {
    id,
    ownerKey: 'char:a.png',
    ownerLabel: '甲',
    ruleId: 'dnd5e2014',
    name: '带图存档',
    note: '',
    kind: 'manual' as const,
    createdAt: 1,
    updatedAt: 2,
    summary: { partyNames: [], partyCount: 0 },
    snapshot: { ...(hash ? { portrait: { $asset: hash } } : {}) },
    hash: 'h',
    schemaVersion: 4,
  }
}

describe('.trpgsave 带图片', () => {
  it('导出写入 blobs/<sha256>；导入恢复到图片仓库', async () => {
    const from = createServices({ dbName: `save-from-${uuid()}` })
    const to = createServices({ dbName: `save-to-${uuid()}` })
    try {
      const hash = sha256Hex(PNG)
      await from.db.blobs.put({ hash, bytes: PNG, mime: 'image/png', size: PNG.length, createdAt: 1 })
      await from.db.saves.put(save('s1', hash))
      const { blob: bytes } = await exportSaves({ db: from.db, now: from.now, appVersion: '99.0.0' }, { type: 'save', saveId: 's1' })
      const rec = await readSaveFile(bytes)
      expect(rec.type).toBe('save')
      expect((await rec.blobs.get(hash)!.read()).bytes).toEqual(PNG)
      const result = await importSaves({ db: to.db, campaign: to.campaign, now: to.now, hasRule: (id) => to.rules.has(id) }, rec, { owner: { ownerKey: 'char:b.png', ownerLabel: '乙' }, selectedIds: ['s1'] })
      expect(result.imported).toBe(1)
      expect((await to.db.blobs.get(hash))?.bytes).toEqual(PNG)
    } finally {
      from.db.close()
      to.db.close()
      await from.db.delete()
      await to.db.delete()
    }
  })

  it('图片哈希不符时拒绝；缺少图片不阻止导入', async () => {
    const from = createServices({ dbName: `save-bad-${uuid()}` })
    try {
      const hash = sha256Hex(PNG)
      await from.db.saves.put(save('s1', hash))
      const { blob: bytes } = await exportSaves({ db: from.db, now: from.now, appVersion: '99.0.0' }, { type: 'save', saveId: 's1' })
      const rec = await readSaveFile(bytes)
      expect(rec.blobs.size).toBe(0)
      const files: Record<string, Uint8Array | string> = {}
      const raw = bytes
      const { unzipSync } = await import('fflate')
      const unzipped = unzipSync(new Uint8Array(await raw.arrayBuffer()))
      for (const [name, data] of Object.entries(unzipped)) files[name] = data
      files[`blobs/${hash}`] = new Uint8Array([1, 2, 3])
      await expect((await readSaveFile(await writeZip(files))).blobs.get(hash)!.read()).rejects.toThrow('哈希不一致')
    } finally {
      from.db.close()
      await from.db.delete()
    }
  })
})

describe('.trpgsave 带地图底本（P8-L0 补充第 2、3 条）', () => {
  it('单个存档：用到的底本版本和底本里的图片一起导出；收的时候不重复存，读得出原样', async () => {
    const from = createServices({ dbName: `map-from-${uuid()}` })
    const to = createServices({ dbName: `map-to-${uuid()}` })
    try {
      const hash = sha256Hex(PNG)
      await from.db.blobs.put({ hash, bytes: PNG, mime: 'image/png', size: PNG.length, createdAt: 1 })
      const docs = { scene: { _id: 'S1', name: '城', levels: [{ _id: 'lv', name: '地面', background: { src: `trpg-asset/${hash}.png` } }] }, layers: [], notes: [], nfolders: [], sources: [] }
      const v = await from.mapLibrary.createVersion('S1', docs)
      await from.db.saves.put({ ...save('s1'), snapshot: { map: { refs: [{ map: 'S1', version: v.id }] } } })
      const { blob: bytes } = await exportSaves({ db: from.db, now: from.now, appVersion: '99.0.0', mapLibrary: from.mapLibrary }, { type: 'save', saveId: 's1' })
      const rec = await readSaveFile(bytes)
      expect(rec.maps?.versions.map((x) => x.id)).toEqual([v.id])
      expect((await rec.blobs.get(hash)!.read()).bytes).toEqual(PNG)
      const deps = { db: to.db, campaign: to.campaign, now: to.now, hasRule: (id: string) => to.rules.has(id), mapLibrary: to.mapLibrary }
      await importSaves(deps, rec, { owner: { ownerKey: 'char:b.png', ownerLabel: '乙' }, selectedIds: ['s1'] })
      expect((await to.mapLibrary.load(v.id))?.scene.name).toBe('城')
      await importSaves(deps, rec, { owner: { ownerKey: 'char:b.png', ownerLabel: '乙' }, selectedIds: ['s1'] })
      expect((await to.mapLibrary.base('S1'))?.versions).toEqual([v.id])
      // 不带地图导出：文件里没有 maps/
      const bare = await readSaveFile((await exportSaves({ db: from.db, now: from.now, appVersion: '99.0.0', mapLibrary: from.mapLibrary, withMaps: false }, { type: 'save', saveId: 's1' })).blob)
      expect(bare.maps).toBeUndefined()
    } finally {
      for (const s of [from, to]) { s.db.close(); await s.db.delete() }
    }
  })
})
