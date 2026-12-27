// 统一导出（设计 §5.4 M6）的回读：独立的战役地图（带来源原件和用户的修改）导出成地图包，空库 / 新设备直接读回，不需要预装地图库；带密钥的原件拦下。
import { describe, expect, it } from 'vitest'
import { sha256Hex } from '../../src/core/hash'
import { sliceForExport } from '../../src/core/map/library/export'
import { placeCopies } from '../../src/core/map/library/place'
import { docsOfMap } from '../../src/core/map/library/docs'
import { packMaps, unpackMaps } from '../../src/core/map/library/transfer'
import type { BaseDocs, Doc } from '../../src/core/map/overlay'
import { withDb } from '../helpers/fixtures'

const enc = (s: string): Uint8Array => new TextEncoder().encode(s)
const bytes = enc('{"type":"FeatureCollection","features":[]}')
const H = sha256Hex(bytes)
const docs = (): BaseDocs => ({
  scene: { _id: 'S1', name: '深水城', folder: 'F', width: 100, height: 100, levels: [{ _id: 'L1', name: '地面' }], flags: { 'trpg-assistant': {} } },
  layers: [{ id: 'hand', scene: 'S1', name: '手画', data: { features: [{ id: 'f1', properties: { name: '旅店' } }] } }],
  notes: [], nfolders: [],
  // 用户的修改记在来源记录的 edits 里（导入对象的改名 / 移动）；原件按哈希在资产库
  sources: [{ id: 'src1', name: 't.geojson', uses: [{ as: 'data', scene: 'S1' }], edits: { 'towns/1': { properties: { name: '我改的名字' } } }, files: [{ hash: H, path: 't.geojson', asset: `trpg-asset/${H}.json` }] }],
})
const block = (): Doc => ({ scenes: [docs().scene], layers: docs().layers, journal: [], folders: [{ _id: 'F', name: '剑湾', type: 'Scene', folder: null }], sources: docs().sources, positions: [{ who: 'party', scene: 'S1' }], groups: [] })
const picks = [{ id: 'S1', base: true, notes: true, state: false }]

describe('地图包导出再读回', () => {
  it('带上原件和修改；空库直接读回，不需要地图库；放入另一个战役仍是独立的一份且修改还在', async () => {
    await withDb(async (db) => {
      await db.blobs.put({ hash: H, bytes, mime: 'application/json', size: bytes.length, createdAt: 1 })
      const { block: out, versions } = sliceForExport(block(), picks, () => undefined)
      expect(versions).toEqual([])
      const zip = await packMaps(db, out, { bases: [], versions: [], objects: [] }, 'test')
      // 不选「队伍位置」就不带
      expect(out.positions).toBeUndefined()
      // 读回：用什么都没有的书架（lookup 恒空）
      const back = (await unpackMaps(zip, false, () => undefined))!
      expect((await back.images.get(H)!.read()).bytes).toEqual(bytes)
      const got = docsOfMap(back.block, 'S1')!
      expect((got.sources[0]!.edits as Doc)['towns/1']).toEqual({ properties: { name: '我改的名字' } })
      expect(got.layers[0]!.id).toBe('hand')
      // 放进另一个战役：换新编号、修改和原件引用都在
      const [placed] = placeCopies([{ map: 'S1', version: 'package', docs: got }], { atlas: 'A2', parent: null }, [], () => Math.random().toString(36).slice(2, 18).padEnd(16, 'x'))
      expect(placed!.docs.scene._id).not.toBe('S1')
      expect((placed!.docs.sources[0]!.edits as Doc)['towns/1']).toEqual({ properties: { name: '我改的名字' } })
      expect((placed!.docs.sources[0]!.files as Array<{ hash: string }>)[0]!.hash).toBe(H)
    })
  })
  it('选了队伍位置才带；原件里写着带密钥的地址：整个导出被拦下并点名', async () => {
    await withDb(async (db) => {
      await db.blobs.put({ hash: H, bytes, mime: 'application/json', size: bytes.length, createdAt: 1 })
      const withState = sliceForExport(block(), [{ ...picks[0]!, state: true }], () => undefined).block
      expect(withState.positions).toEqual([{ who: 'party', scene: 'S1' }])
      const bad = enc('{"url":"https://x.example/map.png?token=abc123secret"}')
      const HB = sha256Hex(bad)
      await db.blobs.put({ hash: HB, bytes: bad, mime: 'application/json', size: bad.length, createdAt: 1 })
      const b = block()
      ;(b.sources as Doc[])[0]!.files = [{ hash: HB, path: 'x.json', asset: `trpg-asset/${HB}.json` }]
      const out = sliceForExport(b, picks, () => undefined).block
      await expect(packMaps(db, out, { bases: [], versions: [], objects: [] }, 'test')).rejects.toThrow(/密钥|令牌|授权/)
    })
  })
})
