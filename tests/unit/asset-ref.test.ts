import { afterEach, describe, expect, it } from 'vitest'
import { TrpgDatabase } from '../../src/core/db'
import { assetHashOf, externalizeImages } from '../../src/core/files/asset-ref'
import { collectAssetHashes } from '../../src/core/files/assets'
import { migrateAssets } from '../../src/core/files/asset-migrate'
import { snapshotHash } from '../../src/core/saves/helpers'

// 1×1 PNG
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
const actor = () => ({ id: 'a1', doc: { name: '卡尔', img: PNG, prototypeToken: { texture: { src: PNG } }, flags: { 'tavern-trpg': { portrait: { src: PNG, x: 0, y: 0, w: 1, h: 1 } } }, system: { hp: 5 } } })
const data = () => ({ kernel: { actors: [actor()], undo: [{ before: { a1: actor() } }, { before: { a1: actor() } }] } })

let db: TrpgDatabase | undefined
afterEach(async () => { await db?.delete(); db = undefined })

describe('图片表引用（P7-6）', () => {
  it('内嵌图片换成同一个图片表地址，只存一份；没变的部分不复制', () => {
    const before = data()
    const out = externalizeImages(before, 1)
    expect(out.changed).toBe(true)
    expect(out.records).toHaveLength(1)
    const a = (out.value.kernel.actors[0] as ReturnType<typeof actor>).doc
    expect(assetHashOf(a.img)).toBe(out.records[0].hash)
    expect(a.img).toMatch(/^trpg-asset\/[0-9a-f]{64}\.png$/)
    expect(a.prototypeToken.texture.src).toBe(a.img)
    expect(a.flags['tavern-trpg'].portrait).toMatchObject({ src: a.img, x: 0, w: 1 })
    expect(a.system).toBe(before.kernel.actors[0].doc.system)
    expect(JSON.stringify(out.value)).not.toContain('data:image')
    expect(before.kernel.actors[0].doc.img).toBe(PNG) // 原数据不被改
    expect([...collectAssetHashes(out.value)]).toEqual([out.records[0].hash])
  })

  it('没有内嵌图片 = 原样交回', () => {
    const plain = { kernel: { actors: [{ doc: { img: 'https://x/y.png' } }] } }
    const out = externalizeImages(plain, 1)
    expect(out.changed).toBe(false)
    expect(out.value).toBe(plain)
  })

  it('迁移当前数据和当前存档：已保存的仍是已保存，图片进图片表；存档另行一次性迁移', async () => {
    db = new TrpgDatabase(`asset-mig-${Math.random()}`)
    const snap = data()
    const hash = snapshotHash(snap)
    await db.saves.put({ id: 's1', ownerKey: 'o', ownerLabel: 'o', ruleId: 'dnd5e2014', name: '存档', note: '', kind: 'manual', createdAt: 1, updatedAt: 1, summary: { partyNames: [], partyCount: 0 }, snapshot: snap, hash, schemaVersion: 1 })
    await db.saves.put({ id: 's2', ownerKey: 'o', ownerLabel: 'o', ruleId: 'dnd5e2014', name: '旧存档', note: '', kind: 'manual', createdAt: 1, updatedAt: 1, summary: { partyNames: [], partyCount: 0 }, snapshot: data(), hash: snapshotHash(data()), schemaVersion: 1 })
    await db.workspaces.put({ ownerKey: 'o', ownerLabel: 'o', ruleId: 'dnd5e2014', currentSaveId: 's1', data: data(), savedHash: hash, schemaVersion: 1, updatedAt: 1 })

    expect(await migrateAssets(db, 'workspaces', () => 2)).toBe(1)
    const ws = (await db.workspaces.get('o'))!
    const s1 = (await db.saves.get('s1'))!
    expect(JSON.stringify(ws.data)).not.toContain('data:image')
    expect(ws.savedHash).toBe(snapshotHash(ws.data))
    expect(s1.hash).toBe(snapshotHash(s1.snapshot))
    expect(ws.savedHash).toBe(s1.hash)
    expect(await db.blobs.count()).toBe(1)
    expect(JSON.stringify((await db.saves.get('s2'))!.snapshot)).toContain('data:image')

    expect(await migrateAssets(db, 'saves', () => 3)).toBe(1)
    expect(JSON.stringify((await db.saves.get('s2'))!.snapshot)).not.toContain('data:image')
    expect(await migrateAssets(db, 'saves', () => 4)).toBe(0)
    expect(await migrateAssets(db, 'workspaces', () => 5)).toBe(0)
  })

  it('有未保存改动的当前数据迁移后仍显示有改动', async () => {
    db = new TrpgDatabase(`asset-mig-${Math.random()}`)
    const snap = data()
    const hash = snapshotHash(snap)
    await db.saves.put({ id: 's1', ownerKey: 'o', ownerLabel: 'o', ruleId: 'dnd5e2014', name: '存档', note: '', kind: 'manual', createdAt: 1, updatedAt: 1, summary: { partyNames: [], partyCount: 0 }, snapshot: snap, hash, schemaVersion: 1 })
    const dirty = data(); dirty.kernel.actors[0].doc.system.hp = 9
    await db.workspaces.put({ ownerKey: 'o', ownerLabel: 'o', ruleId: 'dnd5e2014', currentSaveId: 's1', data: dirty, savedHash: hash, schemaVersion: 1, updatedAt: 1 })
    await migrateAssets(db, 'workspaces', () => 2)
    const ws = (await db.workspaces.get('o'))!
    expect(ws.savedHash).toBe((await db.saves.get('s1'))!.hash)
    expect(ws.savedHash).not.toBe(snapshotHash(ws.data))
  })
})
