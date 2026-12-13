// 地图库服务（P8-L0 §4）：U-L1–U-L6 的界面都只经这里读写地图库。
//   版本只增不改；条目按内容摘要存一份；谁在用按当前数据 / 存档行上的 mapRefs 索引查（db.ts 写入钩子）。
import type { TrpgDatabase } from '../../db'
import { TrpgError } from '../../errors'
import { snapshotHash } from '../../snapshot-hash'
import { isObject } from '../../saves/state'
import { deepFreeze, type BaseDocs, type Doc } from '../overlay'
import type { MapBaseRecord, MapObjectRecord, MapVersionRecord, MapWorkRecord } from './records'

const idOf = (d: unknown): string => (isObject(d) ? String(d._id ?? d.id ?? '') : '')
const featuresOf = (layer: Doc): Doc[] => (isObject(layer.data) && Array.isArray(layer.data.features) ? layer.data.features as Doc[] : [])
const headOf = (layer: Doc): Doc => ({ ...layer, data: { ...(isObject(layer.data) ? layer.data : {}), features: [] } })
const CORE_FLAGS = new Set(['core', 'trpg-assistant'])

/** 这一份条目带了哪些体系的内容：flags 里除通用 / 本插件以外的键（例 dnd5e）。 */
export function systemsIn(docs: BaseDocs): string[] {
  const out = new Set<string>()
  const walk = (v: unknown): void => {
    if (Array.isArray(v)) { v.forEach(walk); return }
    if (!isObject(v)) return
    if (isObject(v.flags)) for (const k of Object.keys(v.flags)) if (!CORE_FLAGS.has(k)) out.add(k)
    for (const x of Object.values(v)) if (x && typeof x === 'object') walk(x)
  }
  walk([docs.scene, docs.layers, docs.notes, docs.nfolders])
  return [...out].sort()
}

/** 谁在用：当前数据（某张卡）/ 存档（含自动存档、最近删除）。 */
export type MapHolder =
  | { kind: 'workspace'; ownerKey: string; ownerLabel: string; versions: string[] }
  | { kind: 'save'; id: string; ownerKey: string; ownerLabel: string; name: string; auto: boolean; deleted: boolean; versions: string[] }

export interface MapBundle { bases: MapBaseRecord[]; versions: MapVersionRecord[]; objects: MapObjectRecord[] }

export const LIBRARY_WORK = 'library'
/** 地图库专用结算小窗的身份（P8-L1 §1.1）：没开战役时地图库里新建图 / 地图集 / 笔记交它洗。 */
export const MAP_LIBRARY_KEY = 'trpg:map-library'

export class MapLibrary {
  private readonly cache = new Map<string, BaseDocs>()
  constructor(private readonly db: TrpgDatabase, private readonly now: () => number = Date.now) {}

  /** 已经读进内存的版本（同步取；没读过 = undefined）。 */
  peek(version: string): BaseDocs | undefined { return this.cache.get(version) }

  /** 读一个版本的全部条目（深冻结）。库里没有 / 条目缺了 = null。 */
  async load(version: string): Promise<BaseDocs | null> {
    const hit = this.cache.get(version)
    if (hit) return hit
    const v = await this.db.mapVersions.get(version)
    if (!v) return null
    const hashes = [v.scene, ...v.layers.flatMap((l) => [l.head, ...l.features]), ...v.notes, ...v.nfolders]
    const got = await this.db.mapObjects.bulkGet([...new Set(hashes)])
    const by = new Map(got.filter((o): o is MapObjectRecord => !!o).map((o) => [o.hash, o.data]))
    if (hashes.some((h) => !by.has(h))) return null
    const docs: BaseDocs = deepFreeze({
      scene: by.get(v.scene)!,
      layers: v.layers.map((l) => { const head = by.get(l.head)!; return { ...head, data: { ...(isObject(head.data) ? head.data : {}), features: l.features.map((h) => by.get(h)!) } } }),
      notes: v.notes.map((h) => by.get(h)!),
      nfolders: v.nfolders.map((h) => by.get(h)!),
    })
    this.cache.set(version, docs)
    return docs
  }

  async bases(): Promise<MapBaseRecord[]> { return this.db.mapBases.toArray() }
  async base(map: string): Promise<MapBaseRecord | undefined> { return this.db.mapBases.get(map) }
  async versions(map: string): Promise<MapVersionRecord[]> {
    const b = await this.db.mapBases.get(map)
    const rows = await this.db.mapVersions.where('map').equals(map).toArray()
    const rank = new Map((b?.versions ?? []).map((id, i) => [id, i]))
    return rows.sort((a, c) => (rank.get(a.id) ?? a.seq) - (rank.get(c.id) ?? c.seq))
  }
  async latest(map: string): Promise<string | null> { return (await this.db.mapBases.get(map))?.versions.at(-1) ?? null }

  /** 把一张图的条目存成这张底本的一个版本。内容和已有版本完全一样 = 直接交回那个版本（不重复存）。 */
  async createVersion(map: string, docs: BaseDocs, opts: { note?: string; parent?: string } = {}): Promise<MapVersionRecord> {
    const objects = new Map<string, Doc>()
    const put = (d: Doc): string => { const h = snapshotHash(d); objects.set(h, d); return h }
    const content = {
      map,
      scene: put(docs.scene),
      layers: docs.layers.map((l) => ({ head: put(headOf(l)), features: featuresOf(l).map(put) })),
      notes: docs.notes.map(put),
      nfolders: docs.nfolders.map(put),
    }
    const id = snapshotHash(content)
    const at = this.now()
    return this.db.transaction('rw', this.db.mapObjects, this.db.mapVersions, this.db.mapBases, async () => {
      const base = await this.db.mapBases.get(map)
      const existing = await this.db.mapVersions.get(id)
      if (existing) {
        if (base && !base.versions.includes(id)) await this.db.mapBases.put({ ...base, versions: [...base.versions, id], hidden: false, updatedAt: at })
        return existing
      }
      const keys = [...objects.keys()]
      const have = new Set((await this.db.mapObjects.bulkGet(keys)).filter(Boolean).map((o) => o!.hash))
      await this.db.mapObjects.bulkPut(keys.filter((h) => !have.has(h)).map((hash) => ({ hash, data: structuredClone(objects.get(hash)!) })))
      const rec: MapVersionRecord = { id, seq: (base?.versions.length ?? 0) + 1, createdAt: at, note: opts.note ?? '', ...(opts.parent ? { parent: opts.parent } : {}), ...content }
      await this.db.mapVersions.put(rec)
      await this.db.mapBases.put({
        map, name: String(docs.scene.name ?? ''), versions: [...(base?.versions ?? []), id], hidden: false,
        systems: [...new Set([...(base?.systems ?? []), ...systemsIn(docs)])].sort(), createdAt: base?.createdAt ?? at, updatedAt: at,
      })
      return rec
    })
  }

  /** 谁在用这些版本（不给 = 这张底本的全部版本）。 */
  async holders(map: string, versions?: string[]): Promise<MapHolder[]> {
    const ids = versions ?? (await this.db.mapBases.get(map))?.versions ?? []
    if (!ids.length) return []
    const want = new Set(ids)
    const pick = (r: unknown) => (Array.isArray((r as { mapRefs?: unknown }).mapRefs) ? ((r as { mapRefs: string[] }).mapRefs).filter((v) => want.has(v)) : [])
    const ws = await this.db.workspaces.where('mapRefs').anyOf(ids).toArray()
    const saves = await this.db.saves.where('mapRefs').anyOf(ids).toArray()
    const uniq = <T extends { versions: string[] }>(rows: T[], key: (t: T) => string) => [...new Map(rows.map((r) => [key(r), r])).values()]
    return [
      ...uniq(ws.map((w) => ({ kind: 'workspace' as const, ownerKey: w.ownerKey, ownerLabel: w.ownerLabel, versions: pick(w) })), (r) => r.ownerKey),
      ...uniq(saves.map((s) => ({ kind: 'save' as const, id: s.id, ownerKey: s.ownerKey, ownerLabel: s.ownerLabel, name: s.name, auto: s.kind === 'auto', deleted: s.deletedAt !== undefined, versions: pick(s) })), (r) => r.id),
    ]
  }

  /** 从列表隐藏 / 恢复显示。 */
  async setHidden(map: string, hidden: boolean): Promise<void> {
    const b = await this.db.mapBases.get(map)
    if (!b) throw new TrpgError('E_NOT_FOUND', '地图库里没有这张图')
    await this.db.mapBases.put({ ...b, hidden, updatedAt: this.now() })
  }

  /** 真删一张底本：还有存档在用就拒绝（只能隐藏）。别的版本还用着的条目留着。 */
  async purge(map: string): Promise<void> {
    if ((await this.holders(map)).length) throw new TrpgError('E_SAVE_IN_USE', '还有存档在用这张图，只能从列表隐藏')
    await this.db.transaction('rw', this.db.mapObjects, this.db.mapVersions, this.db.mapBases, async () => {
      const gone = await this.db.mapVersions.where('map').equals(map).toArray()
      const keep = new Set<string>()
      await this.db.mapVersions.where('map').notEqual(map).each((v) => { for (const h of hashesOf(v)) keep.add(h) })
      const drop = [...new Set(gone.flatMap(hashesOf))].filter((h) => !keep.has(h))
      await this.db.mapObjects.bulkDelete(drop)
      await this.db.mapVersions.bulkDelete(gone.map((v) => v.id))
      await this.db.mapBases.delete(map)
    })
    for (const v of [...this.cache.keys()]) if (!(await this.db.mapVersions.get(v))) this.cache.delete(v)
  }

  // ───────── 地图库空间的草稿（补充第 6 条：修订号防两个窗口互相覆盖） ─────────
  async work(): Promise<MapWorkRecord> {
    return (await this.db.mapWork.get(LIBRARY_WORK)) ?? { key: LIBRARY_WORK, map: { refs: [], scenes: [], layers: [], journal: [], folders: [], positions: [], groups: [] }, rev: 0, updatedAt: 0 }
  }
  async saveWork(map: Doc, expectRev: number): Promise<MapWorkRecord> {
    return this.db.transaction('rw', this.db.mapWork, async () => {
      const cur = await this.db.mapWork.get(LIBRARY_WORK)
      if ((cur?.rev ?? 0) !== expectRev) throw new TrpgError('E_REVISION_CONFLICT', '地图库在另一个窗口里改过了，请刷新后再改')
      const rec: MapWorkRecord = { key: LIBRARY_WORK, map, rev: expectRev + 1, updatedAt: this.now() }
      await this.db.mapWork.put(rec)
      return rec
    })
  }

  // ───────── 导出时带上、导入时去重（补充第 2、3 条） ─────────
  async bundle(versions: string[]): Promise<MapBundle> {
    const vs = (await this.db.mapVersions.bulkGet([...new Set(versions)])).filter((v): v is MapVersionRecord => !!v)
    const objects = (await this.db.mapObjects.bulkGet([...new Set(vs.flatMap(hashesOf))])).filter((o): o is MapObjectRecord => !!o)
    const bases = (await this.db.mapBases.bulkGet([...new Set(vs.map((v) => v.map))])).filter((b): b is MapBaseRecord => !!b)
      .map((b) => ({ ...b, versions: b.versions.filter((id) => vs.some((v) => v.id === id)) }))
    return { bases, versions: vs, objects }
  }
  /** 收下一个包：版本身份一样的不重复存；本机没有的版本接在这张底本后面（显示序号按本机排，补充第 3 条）。 */
  async absorb(b: MapBundle): Promise<{ added: string[]; skipped: string[] }> {
    const added: string[] = [], skipped: string[] = []
    const at = this.now()
    await this.db.transaction('rw', this.db.mapObjects, this.db.mapVersions, this.db.mapBases, async () => {
      const have = new Set((await this.db.mapObjects.bulkGet(b.objects.map((o) => o.hash))).filter(Boolean).map((o) => o!.hash))
      // 条目按内容摘要校验：摘要对不上的不收（包被改坏了）
      const good = b.objects.filter((o) => !have.has(o.hash) && snapshotHash(o.data) === o.hash)
      await this.db.mapObjects.bulkPut(good)
      for (const v of b.versions) {
        if (await this.db.mapVersions.get(v.id)) { skipped.push(v.id); continue }
        const base = await this.db.mapBases.get(v.map)
        const src = b.bases.find((x) => x.map === v.map)
        await this.db.mapVersions.put({ ...v, seq: (base?.versions.length ?? 0) + 1 })
        await this.db.mapBases.put({ map: v.map, name: base?.name ?? src?.name ?? '', versions: [...(base?.versions ?? []), v.id], hidden: false, systems: [...new Set([...(base?.systems ?? []), ...(src?.systems ?? [])])].sort(), createdAt: base?.createdAt ?? at, updatedAt: at })
        added.push(v.id)
      }
    })
    return { added, skipped }
  }
}

const hashesOf = (v: MapVersionRecord): string[] => [v.scene, ...v.layers.flatMap((l) => [l.head, ...l.features]), ...v.notes, ...v.nfolders]
export { idOf as docId }
