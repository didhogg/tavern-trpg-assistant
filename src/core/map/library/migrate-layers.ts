// 数据库第 5 版升级（P8-L1，驾驶员 12-14）：已有的完整清单版本 → 原始版本 + 覆盖层。
//   每张图 versions[0] 原样留作原始版本；其余每个版本按编号和原始版本比，只留不一样的条目（条目本来就在条目表里，内容摘要不变）。
//   条目缺了（读不全）的版本原样留着完整清单，读取时照旧按清单读。
import type { Table } from 'dexie'
import { snapshotHash } from '../../snapshot-hash'
import { isObject } from '../../saves/state'
import type { BaseDocs, Doc } from '../overlay'
import type { MapBaseRecord, MapObjectRecord, MapVersionRecord } from './records'
import { layerOf } from './layering'

export async function layerVersions(bases: Table<MapBaseRecord, string>, versions: Table<MapVersionRecord, string>, objects: Table<MapObjectRecord, string>): Promise<void> {
  const read = async (v: MapVersionRecord): Promise<BaseDocs | null> => {
    const hashes = [v.scene, ...v.layers.flatMap((l) => [l.head, ...l.features]), ...v.notes, ...v.nfolders, ...(v.sources ?? [])]
    const got = await objects.bulkGet([...new Set(hashes)])
    const by = new Map(got.filter((o): o is MapObjectRecord => !!o).map((o) => [o.hash, o.data]))
    if (hashes.some((h) => !by.has(h))) return null
    return {
      scene: by.get(v.scene)!,
      layers: v.layers.map((l) => { const head = by.get(l.head)!; return { ...head, data: { ...(isObject(head.data) ? head.data : {}), features: l.features.map((h) => by.get(h)!) } } }),
      notes: v.notes.map((h) => by.get(h)!),
      nfolders: v.nfolders.map((h) => by.get(h)!),
      sources: (v.sources ?? []).map((h) => by.get(h)!),
    }
  }
  for (const b of await bases.toArray()) {
    if (b.versions.length < 2) continue
    const first = await versions.get(b.versions[0]!)
    const original = first && !first.layer ? await read(first) : null
    if (!original) continue
    for (const id of b.versions.slice(1)) {
      const v = await versions.get(id)
      if (!v || v.layer) continue
      const docs = await read(v)
      if (!docs) continue
      const fresh = new Map<string, Doc>()
      const layer = layerOf(original, docs, (d) => { const h = snapshotHash(d); fresh.set(h, d); return h })
      const have = new Set((await objects.bulkGet([...fresh.keys()])).filter(Boolean).map((o) => o!.hash))
      await objects.bulkPut([...fresh].filter(([h]) => !have.has(h)).map(([hash, data]) => ({ hash, data: structuredClone(data) })))
      await versions.put({ ...v, scene: '', layers: [], notes: [], nfolders: [], sources: [], layer })
    }
  }
}
