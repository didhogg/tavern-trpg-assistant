import { computed, type Ref } from 'vue'
import { composeMap, refsOf, patchesOf, type Doc, type BaseDocs } from '../core/map/overlay'
import { list, installDocs, sliceMaps, packMaps, unpackMaps, refsInPackage } from '../core/map/library/transfer'
import { docsOfMap } from '../core/map/library/docs'
import { applyPushBack, planPushBack, type PushPlan, type PushChoice } from '../core/map/library/merge'
import { MAP_FLAG } from '../core/map/data'
import { mapViewOf } from './map-view'
import { docId } from '../core/map/ids'
import { sniffImageMime } from '../core/files/images'
import { collectAssetHashes } from '../core/files/assets'
import { APP_VERSION } from '../core/services'
import { useAppStore } from './app'
import { useCampaignStore } from './campaign'
import { useMapLibraryStore } from './map-library'
import { isObject } from '../core/saves/state'

/** 还没有地图段时的空地图段（同一个对象：收图前后比对「目标变没变」靠它）。 */
const EMPTY: Doc = Object.freeze({}) as Doc
interface Deps {
  raw: Ref<unknown>
  space: Ref<string>
  readOnly: Ref<boolean>
  write: (fn: (m: unknown) => Doc) => void
}
export type Incoming = { block: Doc; images: Map<string, Uint8Array> }
export type ImportJob = { id: string; mine: BaseDocs; there: BaseDocs | null; plan: PushPlan }
const id = (d: Doc) => String(d._id ?? d.id)
export function useMapTransfers(d: Deps) {
  const app = useAppStore(),
    lib = useMapLibraryStore(),
    camp = useCampaignStore()
  /** 地图段（新战役还没建过图时存档里没有地图段：当空的地图段，收地图包不因此出错）。 */
  const raw = (): Doc => (isObject(d.raw.value) ? d.raw.value as Doc : EMPTY)
  async function exportMaps(ids: string[], state: boolean) {
    const b = sliceMaps(raw(), ids, state && d.space.value === 'campaign', lib.lookup)
    const bundle = await app.svc().mapLibrary.bundle(refsOf(b).map((r) => r.version))
    return packMaps(app.svc().db, b, bundle, APP_VERSION)
  }
  /** 从其他战役同步（设计稿 §8.5.2 页签②，补充第 1 条）：按书架地图编号跨全部角色卡找引用了同一张书架图的其他战役存档，逐图写改动数和改过的笔记数。 */
  async function sources() {
    const db = app.svc().db
    const names = new Map(refsOf(raw()).map((r) => [r.map, r.name ?? r.map]))
    const versions = lib.bases.filter((b) => names.has(b.map)).flatMap((b) => b.versions)
    if (!versions.length) return []
    const rows = (await db.saves.where('mapRefs').anyOf(versions).distinct().toArray())
      .filter((s) => !s.deletedAt && (s.campaignId ?? s.id) !== (camp.workspace?.campaignId ?? camp.currentSave?.id))
    const roots = new Map((await db.saves.bulkGet([...new Set(rows.map((s) => s.campaignId).filter((v): v is string => !!v))])).filter(Boolean).map((r) => [r!.id, r!.name]))
    return rows.map((s) => {
      const patches = patchesOf(s.snapshot.map)
      const maps = refsOf(s.snapshot.map).filter((r) => names.has(r.map)).map((r) => {
        const p = patches[r.map] ?? {}
        return {
          map: r.map,
          name: names.get(r.map) ?? r.map,
          changes: Object.keys(p.docs ?? {}).length + (p.removed?.length ?? 0) + Number(!!p.scene) + Object.values(p.added ?? {}).flat().length,
          notes: Object.keys(p.docs ?? {}).filter((k) => k.startsWith('note:')).length,
        }
      })
      return { id: s.id, card: s.ownerLabel, campaign: (s.campaignId && roots.get(s.campaignId)) || '', save: s.name, maps }
    }).filter((x) => x.maps.length)
  }
  /** 把地图数据文件（.trpgsave，format: 'trpg-map'）里的地图收进书架（导入到书架；不碰战役）。 */
  async function absorbToShelf(file: File): Promise<number> {
    const input = unpackMaps(new Uint8Array(await file.arrayBuffer()))!
    await storeImages(input.images)
    const r = await app.svc().mapLibrary.absorb(input.bundle)
    if (!lib.work) await lib.loadWork()
    const w = lib.work!.map
    const have = new Set(refsOf(w).map((x) => x.map))
    const add = input.bundle.bases.filter((b) => !have.has(b.map) && b.versions.length).map((b) => ({ map: b.map, version: b.versions.at(-1)!, name: b.name }))
    const fids = new Set(list(w, 'folders').map(id))
    const folders = list(input.block, 'folders').filter((f) => f.type === 'Scene' && !fids.has(id(f)))
    lib.setWork({ ...w, refs: [...refsOf(w), ...add], folders: [...list(w, 'folders'), ...folders] })
    await lib.flush()
    await lib.refreshBases()
    return r.added.length + r.updated.length
  }
  async function storeImages(images: Incoming['images']) {
    const db = app.svc().db
    for (const [hash, bytes] of images)
      if (!(await db.blobs.get(hash)))
        await db.blobs.put({ hash, bytes, mime: sniffImageMime(bytes) ?? 'application/octet-stream', size: bytes.length, createdAt: app.svc().now() })
  }
  async function recoverMapFile(file: File) {
    const input = unpackMaps(new Uint8Array(await file.arrayBuffer()), true)
    if (!input) return false
    const wanted = refsOf(camp.workspace?.data.map).filter((r) => !lib.lookup(r.version))
    if (!input.bundle.versions.some((v) => wanted.some((r) => r.map === v.map && r.version === v.id))) throw Error('文件里没有本战役缺少的地图原始版本')
    // 缺的版本是覆盖层版本时，要连它那张图的原始版本一起收（不然盖不上去）：同一张图的版本全收，已有的会自动跳过
    const versions = input.bundle.versions.filter((v) => wanted.some((r) => r.map === v.map))
    const hashes = new Set<string>(versions.flatMap((v) => [v.scene, ...v.layers.flatMap((l) => [l.head, ...l.features]), ...v.notes, ...v.nfolders, ...(v.layer?.set.map(([, h]) => h) ?? [])].filter(Boolean)))
    const objects = input.bundle.objects.filter((o) => hashes.has(o.hash))
    const needed = collectAssetHashes(objects)
    if (d.readOnly.value || d.space.value !== 'campaign') throw Error('请先打开可编辑的战役')
    await storeImages(new Map([...input.images].filter(([k]) => needed.has(k))))
    await app.svc().mapLibrary.absorb({ versions, objects, bases: input.bundle.bases.filter((b) => versions.some((v) => v.map === b.map)) })
    await lib.ensure(versions.map((v) => v.id))
    await lib.refreshBases()
    return true
  }
  async function incoming(source: File | string): Promise<Incoming> {
    if (typeof source !== 'string') {
      const bytes = new Uint8Array(await source.arrayBuffer())
      await lib.ensure(refsInPackage(bytes))
      return unpackMaps(bytes, false, lib.lookup)!
    }
    const s = await app.svc().campaign.getSave(source)
    if (!s) throw Error('来源存档不存在')
    await lib.ensure(refsOf(s.snapshot.map).map((r) => r.version))
    const result = composeMap(s.snapshot.map, lib.lookup)
    if (result.missing.length) throw Error('来源存档缺少地图原始版本')
    const shared=new Set(refsOf(raw()).map(r=>r.map))
    const scenes=list(result.block,'scenes').filter(s=>shared.has(id(s)))
    return { block: {...result.block,scenes}, images: new Map() }
  }
  function planIncoming(b: Doc): ImportJob[] {
    return list(b, 'scenes').map((s) => {
      const mine = docsOfMap(b, id(s))!,
        there = docsOfMap(raw(), id(s))
      const plan = planPushBack(mine, there)
      if (!there && d.space.value === 'library') plan.blockers.push('书架上没有同编号的地图，请先把原图导入书架再合并')
      return { id: id(s), mine, there, plan }
    })
  }
  async function acceptIncoming(data: Incoming, jobs: ImportJob[], picks: Record<string, PushChoice>, removed: string[], state: boolean) {
    const before = raw()
    if (!jobs.length || d.readOnly.value || jobs.some((j) => j.plan.blockers.length || j.there?.scene !== docsOfMap(before, j.id)?.scene))
      throw Error('地图已变化或格式不兼容，请重新检查')
    await storeImages(data.images)
    if (raw() !== before || d.readOnly.value) throw Error('目标已切换')
    d.write((m) => {
      let b = (isObject(m) ? m : {}) as Doc // 新战役还没有地图段
      for (const j of jobs) {
        const prefix = j.id + '|'
        // 没逐条选的重复项按界面上显示的默认「覆盖」处理（MapConflictList 默认值，和存到书架一致）
        const choices = Object.fromEntries(j.plan.items.map((i) => [i.key, picks[prefix + i.key] ?? 'overwrite']))
        const merged = applyPushBack(j.mine, j.there, choices, new Set(removed.filter((k) => k.startsWith(prefix)).map((k) => k.slice(prefix.length))), docId)
        if (j.there) merged.scene = { ...merged.scene, folder: j.there.scene.folder }
        b = installDocs(b, merged)
      }
      const folders = list(b, 'folders')
      const needed = new Set(jobs.map((j) => j.mine.scene.folder))
      b = { ...b, folders: [...folders, ...list(data.block, 'folders').filter((f) => needed.has(id(f)) && !folders.some((g) => id(g) === id(f)))] }
      if (state && d.space.value === 'campaign') {
        const positions = list(data.block, 'positions').filter((p) => jobs.some((j) => j.id === p.scene))
        const groups = list(data.block, 'groups').filter((g) => positions.some((p) => p.who === 'group:' + id(g)))
        b.positions = [...list(b, 'positions').filter((p) => !positions.some((q) => q.who === p.who)), ...positions]
        b.groups = [...list(b, 'groups').filter((g) => !groups.some((h) => id(h) === id(g))), ...groups]
      }
      return b
    })
  }
  const migrationKey = computed(() => camp.workspace?.campaignId ?? camp.workspace?.currentSaveId ?? '')
  const migrationPref = computed(() => mapViewOf('migration:' + migrationKey.value))
  const legacy = computed(() => {
    if (d.space.value !== 'campaign' || !migrationKey.value) return []
    const stored = camp.workspace?.data.map as Doc | undefined
    if (!stored) return []
    // 还没存进书架的图 = 存档里的独立地图（引自书架的图只记 refs/patches，不在 scenes 里）。不再区分「旧版内嵌」（驾驶员 12-14 选 A）
    return list(stored, 'scenes').map((s) => {
      const docs = docsOfMap(raw(), id(s))!
      const notes = docs.notes.filter((n) => !!(n.flags as Record<string, Doc>)?.[MAP_FLAG]?.origin).length
      return {
        id: id(s),
        name: String(s.name),
        atlas: String(list(raw(), 'folders').find((f) => id(f) === s.folder)?.name ?? '未归类'),
        notes,
        docs,
      }
    })
  })
  async function backupMigration() {
    const ws = camp.workspace
    if (!ws || d.readOnly.value || d.space.value !== 'campaign') throw Error('当前不可迁移')
    await camp.flush()
    if (camp.workspace !== ws) throw Error('战役已变更，请重新打开')
    return app.svc().campaign.writeAutoSave(ws, '迁移前')
  }
  return { storeImages, absorbToShelf, recoverMapFile, legacy, migrationKey, migrationPref, backupMigration, exportMaps, sources, incoming, planIncoming, acceptIncoming }
}
