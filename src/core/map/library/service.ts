// 地图库服务（P8-L0 §4）：U-L1–U-L6 的界面都只经这里读写地图库。
//   版本 = 原始版本 + 覆盖层（layering.ts，驾驶员 12-14）：原始版本和任一版本都能被「覆盖」改写，版本 id 不变；
//   条目按内容摘要存一份；谁在用按当前数据 / 存档行上的 mapRefs 索引查（db.ts 写入钩子）。
import type { TrpgDatabase } from '../../db'
import { TrpgError } from '../../errors'
import { snapshotHash } from '../../snapshot-hash'
import { isObject } from '../../saves/state'
import { deepFreeze, type BaseDocs, type Doc, type DocLinks } from '../overlay'
import { hashesOf, type MapBaseRecord, type MapObjectRecord, type MapVersionRecord, type MapWorkRecord } from './records'
import { applyLayer, layerOf } from './layering'
import { checkLocation } from '../sources/records'
import type { SourceLocation } from '../sources/types'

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
  walk([docs.scene, docs.layers, docs.notes, docs.nfolders, docs.sources])
  return [...out].sort()
}

/** 谁在用：当前数据（某张卡）/ 存档（含自动存档、最近删除）。 */
export type MapHolder =
  | { kind: 'workspace'; ownerKey: string; ownerLabel: string; campaignName?: string; versions: string[] }
  | { kind: 'save'; id: string; ownerKey: string; ownerLabel: string; campaignName?: string; name: string; auto: boolean; deleted: boolean; versions: string[] }

export interface MapBundle { bases: MapBaseRecord[]; versions: MapVersionRecord[]; objects: MapObjectRecord[] }

export const LIBRARY_WORK = 'library'
/** 地图库专用结算小窗的身份（P8-L1 §1.1）：没开战役时地图库里新建图 / 地图集 / 笔记交它洗。 */
export const MAP_LIBRARY_KEY = 'trpg:map-library'

export class MapLibrary {
  private readonly cache = new Map<string, BaseDocs>()
  constructor(private readonly db: TrpgDatabase, private readonly now: () => number = Date.now) {}

  /** 已经读进内存的版本（同步取；没读过 = undefined）。 */
  peek(version: string): BaseDocs | undefined { return this.cache.get(version) }

  /** 读一个版本的全部条目（深冻结）。库里没有 / 条目缺了 = null。覆盖层版本 = 原始版本 + 覆盖层。 */
  async load(version: string): Promise<BaseDocs | null> {
    const hit = this.cache.get(version)
    if (hit) return hit
    const v = await this.db.mapVersions.get(version)
    if (!v) return null
    let docs: BaseDocs | null
    if (v.layer) {
      const first = (await this.db.mapBases.get(v.map))?.versions[0]
      const original = first && first !== v.id ? await this.load(first) : null
      if (!original) return null
      const hashes = [...new Set(v.layer.set.map(([, h]) => h))]
      const got = await this.db.mapObjects.bulkGet(hashes)
      const by = new Map(got.filter((o): o is MapObjectRecord => !!o).map((o) => [o.hash, o.data]))
      docs = applyLayer(original, v.layer, (h) => by.get(h))
    } else docs = await this.manifest(v)
    if (!docs) return null
    const frozen = deepFreeze(docs)
    this.cache.set(version, frozen)
    return frozen
  }
  private async manifest(v: MapVersionRecord): Promise<BaseDocs | null> {
    const hashes = [v.scene, ...v.layers.flatMap((l) => [l.head, ...l.features]), ...v.notes, ...v.nfolders, ...(v.sources ?? []), ...(v.links ? [v.links] : [])]
    const got = await this.db.mapObjects.bulkGet([...new Set(hashes)])
    const by = new Map(got.filter((o): o is MapObjectRecord => !!o).map((o) => [o.hash, o.data]))
    if (hashes.some((h) => !by.has(h))) return null
    return {
      scene: by.get(v.scene)!,
      layers: v.layers.map((l) => { const head = by.get(l.head)!; return { ...head, data: { ...(isObject(head.data) ? head.data : {}), features: l.features.map((h) => by.get(h)!) } } }),
      notes: v.notes.map((h) => by.get(h)!),
      nfolders: v.nfolders.map((h) => by.get(h)!),
      sources: (v.sources ?? []).map((h) => by.get(h)!),
      ...(v.links ? { links: by.get(v.links)! as unknown as DocLinks } : {}),
    }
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

  /** 条目存进条目表（按内容摘要，已有的不重复存），交回 put 函数和要写的条目。 */
  private collector(): { put: (d: Doc) => string; flush: () => Promise<void> } {
    const objects = new Map<string, Doc>()
    return {
      put: (d) => { const h = snapshotHash(d); objects.set(h, d); return h },
      flush: async () => {
        const keys = [...objects.keys()]
        const have = new Set((await this.db.mapObjects.bulkGet(keys)).filter(Boolean).map((o) => o!.hash))
        await this.db.mapObjects.bulkPut(keys.filter((h) => !have.has(h)).map((hash) => ({ hash, data: structuredClone(objects.get(hash)!) })))
      },
    }
  }
  private manifestOf(docs: BaseDocs, put: (d: Doc) => string) {
    return {
      scene: put(docs.scene),
      layers: docs.layers.map((l) => ({ head: put(headOf(l)), features: featuresOf(l).map(put) })),
      notes: docs.notes.map(put),
      nfolders: docs.nfolders.map(put),
      sources: docs.sources.map(put),
      ...(docs.links ? { links: put(docs.links as unknown as Doc) } : {}),
    }
  }

  /** 存成这张图的一个版本：库里还没有这张图 = 原始版本（完整清单）；已有 = 新加一个覆盖层版本。内容和已有版本完全一样 = 直接交回那个版本（不重复存）。 */
  async createVersion(map: string, docs: BaseDocs, opts: { note?: string; parent?: string } = {}): Promise<MapVersionRecord> {
    // 书架会被导出 / 分享：来源位置同存档、地图包一样不许带密钥（P8-1 架构 §3 第 8 条）
    for (const s of docs.sources) if (s && typeof s === 'object' && s.location && typeof s.location === 'object') checkLocation(s.location as SourceLocation)
    const first = (await this.db.mapBases.get(map))?.versions[0]
    const original = first ? await this.load(first) : null
    if (first && !original) throw new TrpgError('E_NOT_FOUND', '这张图的原始版本在本机缺了，没法存新版本')
    const c = this.collector()
    const at = this.now()
    const body = original
      ? { layer: layerOf(original, docs, c.put), scene: '', layers: [], notes: [], nfolders: [], sources: [] }
      : this.manifestOf(docs, c.put)
    const base0 = await this.db.mapBases.get(map)
    const latestId = base0?.versions.at(-1)
    // 和原始版本一模一样 = 就是原始版本（原始版本正好是最新一份时）；原始版本之后又更新过、这次内容回到原始版本的样子 = 照样追加一份，让「最新一份」确实是这次的内容
    if (original && 'layer' in body && !body.layer.set.length && !body.layer.drop.length && (!latestId || latestId === first)) return (await this.db.mapVersions.get(first!))!
    let id = snapshotHash(original ? { map, layer: (body as { layer: unknown }).layer } : { map, ...body })
    // 内容和某个较早的版本一样、但不是最新一份：作为新的一份追加（身份带上「接在谁后面」），不把最新一份原地改回去
    if (original && base0 && latestId && id !== latestId && base0.versions.includes(id)) id = snapshotHash({ map, layer: (body as { layer: unknown }).layer, after: latestId })
    return this.db.transaction('rw', this.db.mapObjects, this.db.mapVersions, this.db.mapBases, async () => {
      const base = await this.db.mapBases.get(map)
      const existing = await this.db.mapVersions.get(id)
      if (existing) {
        if (base && !base.versions.includes(id)) await this.db.mapBases.put({ ...base, versions: [...base.versions, id], hidden: false, updatedAt: at })
        return existing
      }
      await c.flush()
      const rec: MapVersionRecord = { id, map, seq: (base?.versions.length ?? 0) + 1, createdAt: at, note: opts.note ?? '', ...(opts.parent ? { parent: opts.parent } : {}), ...body }
      await this.db.mapVersions.put(rec)
      await this.db.mapBases.put({
        map, name: base?.name || String(docs.scene.name ?? ''), versions: [...(base?.versions ?? []), id], hidden: false,
        systems: [...new Set([...(base?.systems ?? []), ...systemsIn(docs)])].sort(), createdAt: base?.createdAt ?? at, updatedAt: at,
      })
      return rec
    })
  }

  /**
   * 一批图一起存（存到地图库 D12 / 删存档前留库 S3）：全部写成功才算，中途任何一张失败整批回滚（库里一个字节都不多）。
   * 每项 = 这张书架图的新一份内容：库里没有这个编号 = 新增一张；已有 = 追加一份（旧的不删）。
   */
  async saveBatch(entries: ReadonlyArray<{ map: string; docs: BaseDocs; note?: string }>): Promise<MapVersionRecord[]> {
    return this.db.transaction('rw', this.db.mapObjects, this.db.mapVersions, this.db.mapBases, async () => {
      const out: MapVersionRecord[] = []
      for (const e of entries) out.push(await this.createVersion(e.map, e.docs, e.note ? { note: e.note } : {}))
      return out
    })
  }

  /** 覆盖：把这一版（原始版本或任一版本）的内容改写成 docs，版本 id 不变。改原始版本 = 各版本的覆盖层不动、以后盖在新原始版本上。 */
  async overwrite(map: string, version: string, docs: BaseDocs, opts: { note?: string } = {}): Promise<MapVersionRecord> {
    const base = await this.db.mapBases.get(map)
    const v = await this.db.mapVersions.get(version)
    if (!base || !v || v.map !== map || !base.versions.includes(version)) throw new TrpgError('E_NOT_FOUND', '地图库里没有这个版本')
    const isOriginal = base.versions[0] === version
    const original = isOriginal ? null : await this.load(base.versions[0]!)
    if (!isOriginal && !original) throw new TrpgError('E_NOT_FOUND', '这张图的原始版本在本机缺了，没法覆盖')
    const c = this.collector()
    const at = this.now()
    const body = isOriginal ? { ...this.manifestOf(docs, c.put), layer: undefined } : { layer: layerOf(original!, docs, c.put), scene: '', layers: [], notes: [], nfolders: [], sources: [] }
    const rec: MapVersionRecord = { ...v, ...body, editedAt: at, ...(opts.note !== undefined ? { note: opts.note } : {}) }
    if (!rec.layer) delete rec.layer
    if (!('links' in body)) delete rec.links // 这次的内容没有关联：不留着上次那一格
    await this.db.transaction('rw', this.db.mapObjects, this.db.mapVersions, this.db.mapBases, async () => {
      await c.flush()
      await this.db.mapVersions.put(rec)
      await this.db.mapBases.put({ ...base, ...(isOriginal ? { name: String(docs.scene.name ?? base.name) } : {}), systems: [...new Set([...(base.systems ?? []), ...systemsIn(docs)])].sort(), updatedAt: at })
    })
    // 改原始版本 = 这张图所有版本读出来都变了
    for (const id of isOriginal ? base.versions : [version]) this.cache.delete(id)
    return rec
  }

  /** 谁在用这些版本（不给 = 这张底本的全部版本）。 */
  async holders(map: string, versions?: string[]): Promise<MapHolder[]> {
    const ids = versions ?? (await this.db.mapBases.get(map))?.versions ?? []
    if (!ids.length) return []
    const want = new Set(ids)
    const pick = (r: unknown) => (Array.isArray((r as { mapRefs?: unknown }).mapRefs) ? ((r as { mapRefs: string[] }).mapRefs).filter((v) => want.has(v)) : [])
    const ws = await this.db.workspaces.where('mapRefs').anyOf(ids).toArray()
    const saves = await this.db.saves.where('mapRefs').anyOf(ids).toArray()
    const campaigns = await this.db.saves.bulkGet([...new Set([...ws,...saves].map(x=>x.campaignId).filter((v):v is string=>!!v))])
    const names=new Map(campaigns.map(c=>[c?.id,c?.name]))
    const uniq = <T extends { versions: string[] }>(rows: T[], key: (t: T) => string) => [...new Map(rows.map((r) => [key(r), r])).values()]
    return [
      ...uniq(ws.map((w) => ({ kind: 'workspace' as const, ownerKey: w.ownerKey, ownerLabel: w.ownerLabel, campaignName:names.get(w.campaignId), versions: pick(w) })), (r) => r.ownerKey),
      ...uniq(saves.map((s) => ({ kind: 'save' as const, id: s.id, ownerKey: s.ownerKey, ownerLabel: s.ownerLabel, campaignName:names.get(s.campaignId), name: s.name, auto: s.kind === 'auto', deleted: s.deletedAt !== undefined, versions: pick(s) })), (r) => r.id),
    ]
  }

  /** 从列表隐藏 / 恢复显示。 */
  async setHidden(map: string, hidden: boolean): Promise<void> {
    const b = await this.db.mapBases.get(map)
    if (!b) throw new TrpgError('E_NOT_FOUND', '地图库里没有这张图')
    await this.db.mapBases.put({ ...b, hidden, updatedAt: this.now() })
  }

  /**
   * 从书架移除一张图（D14-A / S2）：只动书架，不连删战役，也不因为「来源」记录锁住。
   * 还有旧存档的「书架引用」读着它的版本 = 只从列表隐藏（数据留着，旧档照常打开）；没人读 = 删掉这张图在书架上的记录。
   * 底层图片等共用文件一个字节都不动（回收另有共用核查入口，本轮只列候选）。
   */
  async removeFromShelf(map: string): Promise<'purged' | 'hidden' | 'absent'> {
    if (!(await this.db.mapBases.get(map))) return 'absent'
    if ((await this.holders(map)).length) { await this.setHidden(map, true); return 'hidden' }
    await this.purge(map)
    return 'purged'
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
    const asked = (await this.db.mapVersions.bulkGet([...new Set(versions)])).filter((v): v is MapVersionRecord => !!v)
    // 覆盖层版本要连着它的原始版本一起带（不然到了别的设备盖不上去）；按本机版本顺序排，原始版本在前
    const firsts = (await this.db.mapBases.bulkGet([...new Set(asked.map((v) => v.map))])).filter((b): b is MapBaseRecord => !!b)
    const order = new Map(firsts.flatMap((b) => b.versions.map((id, i) => [id, i] as const)))
    const extra = firsts.map((b) => b.versions[0]!).filter((id) => id && !asked.some((v) => v.id === id))
    const vs = [...asked, ...(await this.db.mapVersions.bulkGet(extra)).filter((v): v is MapVersionRecord => !!v)].sort((a, b) => (order.get(a.id) ?? a.seq) - (order.get(b.id) ?? b.seq))
    const objects = (await this.db.mapObjects.bulkGet([...new Set(vs.flatMap(hashesOf))])).filter((o): o is MapObjectRecord => !!o)
    const bases = (await this.db.mapBases.bulkGet([...new Set(vs.map((v) => v.map))])).filter((b): b is MapBaseRecord => !!b)
      .map((b) => ({ ...b, versions: b.versions.filter((id) => vs.some((v) => v.id === id)) }))
    return { bases, versions: vs, objects }
  }
  /** 收下一个包：版本身份一样的不重复存（包里那版被覆盖改写过、且比本机的新 = 用包里的内容更新本机这一版）；本机没有的版本接在这张图后面（显示序号按本机排，补充第 3 条）。 */
  async absorb(b: MapBundle): Promise<{ added: string[]; skipped: string[]; updated: string[] }> {
    const added: string[] = [], skipped: string[] = [], updated: string[] = []
    const stamp = (v: MapVersionRecord) => v.editedAt ?? v.createdAt
    const at = this.now()
    await this.db.transaction('rw', this.db.mapObjects, this.db.mapVersions, this.db.mapBases, async () => {
      const have = new Set((await this.db.mapObjects.bulkGet(b.objects.map((o) => o.hash))).filter(Boolean).map((o) => o!.hash))
      // 条目按内容摘要校验：摘要对不上的不收（包被改坏了）
      const good = b.objects.filter((o) => !have.has(o.hash) && snapshotHash(o.data) === o.hash)
      await this.db.mapObjects.bulkPut(good)
      for (const v of b.versions) {
        const mine = await this.db.mapVersions.get(v.id)
        if (mine) {
          if (v.editedAt && stamp(v) > stamp(mine) && hashesOf(v).every((h) => have.has(h) || good.some((o) => o.hash === h))) {
            const next: MapVersionRecord = { ...v, seq: mine.seq }
            if (!v.layer) delete next.layer
            await this.db.mapVersions.put(next)
            updated.push(v.id)
          } else skipped.push(v.id)
          continue
        }
        const base = await this.db.mapBases.get(v.map)
        const src = b.bases.find((x) => x.map === v.map)
        await this.db.mapVersions.put({ ...v, seq: (base?.versions.length ?? 0) + 1 })
        await this.db.mapBases.put({ map: v.map, name: base?.name ?? src?.name ?? '', versions: [...(base?.versions ?? []), v.id], hidden: false, systems: [...new Set([...(base?.systems ?? []), ...(src?.systems ?? [])])].sort(), createdAt: base?.createdAt ?? at, updatedAt: at })
        added.push(v.id)
      }
    })
    // 原始版本被更新 = 这张图所有版本都要重读
    const touched = new Set(b.versions.filter((v) => updated.includes(v.id)).map((v) => v.map))
    if (touched.size) for (const map of touched) for (const id of (await this.db.mapBases.get(map))?.versions ?? []) this.cache.delete(id)
    return { added, skipped, updated }
  }
}

export { idOf as docId }
