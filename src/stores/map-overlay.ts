// 地图库相关动作（P8-L0 §4）：收进地图库、从库加入本战役、存回、发布、采用新版、还原底本。U-L1–U-L6 的界面只调这些。
//   写战役 / 草稿都经 map store 的 write（合成块上改 → splitMap 拆回修正层）或 writeStored（直接改存的 map 段：refs / patches）。
//   底本版本只增不改；本战役的改动永不回写底本（补充：哪里改的归哪里）。
import type { ComputedRef, Ref } from 'vue'
import { useAppStore } from './app'
import { useMapLibraryStore } from './map-library'
import { TrpgError } from '../core/errors'
import { docId } from '../core/map/ids'
import { isObject } from '../core/saves/state'
import { patchesOf, refsOf, type BaseDocs, type Composed, type Doc, type MapPatch, type MapRef } from '../core/map/overlay'
import { docsOfMap, reIdDocs } from '../core/map/library/docs'
import { applyPushBack, applyRebase, planPushBack, planRebase, type PushChoice, type PushPlan, type RebaseChoice, type RebaseConflict } from '../core/map/library/merge'
import type { MapVersionRecord } from '../core/map/library/records'

export interface MapOverlayDeps {
  raw: ComputedRef<unknown>
  composition: ComputedRef<Composed>
  space: Ref<'campaign' | 'library'>
  write: (fn: (map: unknown) => Record<string, unknown>) => void
  /** 直接改存的 map 段（refs / patches / 本分支数组），不经合成。 */
  writeStored: (fn: (stored: Doc) => Doc) => void
  stored: () => Doc
}

const plain = <T>(v: T): T => structuredClone(v)
const arr = (d: Doc, k: string): Doc[] => (Array.isArray(d[k]) ? (d[k] as unknown[]).filter(isObject) as Doc[] : [])
const idOf = (d: unknown): string => (isObject(d) ? String(d._id ?? d.id ?? '') : '')

export function useMapOverlay(deps: MapOverlayDeps) {
  const app = useAppStore()
  const lib = useMapLibraryStore()
  const library = () => app.svc().mapLibrary
  const block = (): Doc => (isObject(deps.raw.value) ? deps.raw.value : {})

  /** 缺底本的图（库里没有这个版本，或还在读）。 */
  const missing = (): MapRef[] => deps.composition.value.missing
  /** 这张场景来自哪张底本（本分支新建的 = null）。 */
  const baseOfScene = (sceneId: string): MapRef | null => {
    const map = deps.composition.value.baseScenes.get(sceneId)
    return map ? refsOf(deps.stored()).find((r) => r.map === map) ?? null : null
  }
  /** 本分支对这张底本图改了几处（界面「● 已改」用）。 */
  function patchCount(map: string): number {
    const p = patchesOf(deps.stored())[map] ?? {}
    // 在底本图上新加的整层（拆分时存成本分支新建的图层，不在 patches 里）也算改动
    const scenes = new Set([...deps.composition.value.baseScenes].filter(([, m]) => m === map).map(([sid]) => sid))
    const newLayers = arr(deps.stored(), 'layers').filter((l) => scenes.has(String(l.scene ?? ''))).length
    return (p.scene && Object.keys(p.scene).length ? 1 : 0) + Object.keys(p.docs ?? {}).length + (p.removed?.length ?? 0) + Object.values(p.added ?? {}).reduce((n, a) => n + a.length, 0) + (p.gone ? 1 : 0) + newLayers
  }

  /** 把地图库草稿里补上这几张底本的引用和它们的地图集（地图库空间才看得到）。 */
  async function registerInLibrary(refs: MapRef[], folders: Doc[]): Promise<void> {
    if (!lib.work) await lib.loadWork()
    const w = lib.work!.map
    const have = new Map(refsOf(w).map((r) => [r.map, r]))
    for (const r of refs) have.set(r.map, r)
    const fids = new Set(arr(w, 'folders').map(idOf))
    const fresh = [...new Map(folders.filter((f) => !fids.has(idOf(f))).map((f) => [idOf(f), f])).values()]
    lib.setWork({ ...w, refs: [...have.values()], folders: [...arr(w, 'folders'), ...fresh.map(plain)] })
  }
  const atlasFolderOf = (scene: Doc, from: Doc): Doc[] => arr(from, 'folders').filter((f) => f.type === 'Scene' && idOf(f) === scene.folder)

  /** 收进地图库：本分支新建的这几张图各存成一张底本的第一版，本战役改成引用它（编号不变，内容一样 = 没有修正）。旧存档「迁入地图库」也走这里。 */
  async function adoptIntoLibrary(sceneIds: string[], note = ''): Promise<MapRef[]> {
    const b = block()
    const out: MapRef[] = []
    for (const sid of sceneIds) {
      if (deps.composition.value.baseScenes.has(sid)) throw new TrpgError('E_BAD_CONTENT', '这张图已经来自地图库，要改底本请用「存回地图库」')
      const docs = docsOfMap(b, sid)
      if (!docs) throw new TrpgError('E_NOT_FOUND', `找不到地图：${sid}`)
      const v = await library().createVersion(sid, plain(docs), { note })
      out.push({ map: sid, version: v.id, name: String(docs.scene.name ?? '') })
    }
    await lib.ensure(out.map((r) => r.version))
    deps.write((m) => ({ ...(m as Doc), refs: [...refsOf(m), ...out] }))
    await registerInLibrary(out, sceneIds.flatMap((sid) => { const s = arr(b, 'scenes').find((x) => idOf(x) === sid); return s ? atlasFolderOf(s, b) : [] }))
    return out
  }

  /** 从地图库加入本战役（只写引用 + 复制它的地图集文件夹；atlas 给了 = 放进本战役的这个地图集，记成场景的修正）。已经在的跳过。 */
  async function addFromLibrary(items: { map: string; version: string }[], atlas?: string): Promise<MapRef[]> {
    await lib.ensure(items.map((i) => i.version))
    const have = new Set(refsOf(deps.stored()).map((r) => r.map))
    const add: MapRef[] = []
    const folders: Doc[] = []
    if (!lib.work) await lib.loadWork()
    for (const it of items) {
      if (have.has(it.map)) continue
      const docs = lib.lookup(it.version)
      if (!docs) throw new TrpgError('E_NOT_FOUND', '地图库里找不到这个版本')
      add.push({ map: it.map, version: it.version, name: String(docs.scene.name ?? '') })
      if (!atlas) folders.push(...atlasFolderOf(docs.scene, lib.work!.map))
    }
    if (!add.length) return []
    deps.writeStored((s) => {
      const fids = new Set(arr(s, 'folders').map(idOf))
      // 同一个地图集的几张图各带一份地图集文件夹：按编号只留一份
      const fresh = [...new Map(folders.filter((f) => !fids.has(idOf(f))).map((f) => [idOf(f), f])).values()]
      return { ...s, refs: [...refsOf(s), ...add], folders: [...arr(s, 'folders'), ...fresh.map(plain)] }
    })
    if (atlas) {
      const ids = new Set(add.map((r) => idOf(lib.lookup(r.version)!.scene)))
      deps.write((m) => ({ ...(m as Doc), scenes: arr(m as Doc, 'scenes').map((s) => (ids.has(idOf(s)) ? { ...s, folder: atlas } : s)) }))
    }
    return add
  }

  // ───────── 存回地图库（U-L3） ─────────
  /** target：库里的哪个版本（合进去生成它的新版）；null = 另存成新底本。 */
  async function planPush(sceneId: string, target: { map: string; version: string } | null): Promise<PushPlan> {
    const mine = docsOfMap(block(), sceneId)
    if (!mine) throw new TrpgError('E_NOT_FOUND', `找不到地图：${sceneId}`)
    const there = target ? await library().load(target.version) : null
    if (target && !there) throw new TrpgError('E_NOT_FOUND', '地图库里找不到目标版本')
    return planPushBack(mine, there)
  }
  async function pushBack(sceneId: string, target: { map: string; version: string } | null, opts: { choices?: Record<string, PushChoice>; removedSync?: string[]; note?: string; switchRef?: boolean } = {}): Promise<MapVersionRecord> {
    const b = block()
    let mine = docsOfMap(b, sceneId)
    if (!mine) throw new TrpgError('E_NOT_FOUND', `找不到地图：${sceneId}`)
    const there = target ? await library().load(target.version) : null
    if (target && !there) throw new TrpgError('E_NOT_FOUND', '地图库里找不到目标版本')
    const plan = planPushBack(mine, there)
    if (plan.blockers.length) throw new TrpgError('E_BAD_CONTENT', plan.blockers.join('；'))
    // 另存新底本：这张图的编号在库里已经被占了（它本来就来自库 / 以前收过）→ 整份换新编号
    const fresh = !target && (deps.composition.value.baseScenes.has(sceneId) || !!(await library().base(sceneId)))
    if (fresh) mine = reIdDocs(plain(mine), docId)
    const docs = applyPushBack(plain(mine), there, opts.choices ?? {}, new Set(opts.removedSync ?? []), docId)
    const map = target?.map ?? idOf(docs.scene)
    const v = await library().createVersion(map, docs, { note: opts.note ?? '', ...(target ? { parent: target.version } : {}) })
    await lib.ensure([v.id])
    await registerInLibrary([{ map, version: v.id, name: String(docs.scene.name ?? '') }], atlasFolderOf(docs.scene, b))
    // 默认不改本战役的引用；勾了「存回后改用新版」：本战役这张图改指新版（修正自动按新版重算）
    if (opts.switchRef && !fresh) {
      const ref = refsOf(deps.stored()).find((r) => r.map === map)
      if (ref) deps.write((m) => ({ ...(m as Doc), refs: refsOf(m).map((r) => (r.map === map ? { ...r, version: v.id } : r)) }))
      else deps.write((m) => ({ ...(m as Doc), refs: [...refsOf(m), { map, version: v.id, name: String(docs.scene.name ?? '') }] }))
    }
    return v
  }

  // ───────── 地图库空间：发布 / 放弃草稿 ─────────
  /** 发布：草稿里这张图的现状存成新版本，草稿改指新版（修正清空）。 */
  async function publish(sceneId: string, note = ''): Promise<MapVersionRecord> {
    if (deps.space.value !== 'library') throw new TrpgError('E_BAD_CONTENT', '发布只在地图库里做')
    const docs = docsOfMap(block(), sceneId)
    if (!docs) throw new TrpgError('E_NOT_FOUND', `找不到地图：${sceneId}`)
    const ref = baseOfScene(sceneId)
    const map = ref?.map ?? sceneId
    const v = await library().createVersion(map, plain(docs), { note, ...(ref ? { parent: ref.version } : {}) })
    await lib.ensure([v.id])
    deps.write((m) => ({ ...(m as Doc), refs: ref ? refsOf(m).map((r) => (r.map === map ? { ...r, version: v.id } : r)) : [...refsOf(m), { map, version: v.id, name: String(docs.scene.name ?? '') }] }))
    return v
  }

  // ───────── 采用新版（U-L5） ─────────
  /** 局面状态引用着的要素（位置 at），新版删了它们算冲突（补充第 8 条）。 */
  const inUse = (): Set<string> => new Set(arr(deps.stored(), 'positions').map((p) => (typeof p.at === 'string' ? `feature:${p.at}` : '')).filter(Boolean))
  async function rebasePlan(map: string, toVersion: string): Promise<RebaseConflict[]> {
    const ref = refsOf(deps.stored()).find((r) => r.map === map)
    if (!ref) throw new TrpgError('E_NOT_FOUND', '本战役没有用这张底本')
    const [o, n] = [await library().load(ref.version), await library().load(toVersion)]
    if (!o || !n) throw new TrpgError('E_NOT_FOUND', '地图库里找不到这个版本')
    return planRebase(o, n, patchesOf(deps.stored())[map] ?? {}, inUse())
  }
  async function rebase(map: string, toVersion: string, choices: Record<string, RebaseChoice> = {}): Promise<void> {
    const ref = refsOf(deps.stored()).find((r) => r.map === map)
    if (!ref) throw new TrpgError('E_NOT_FOUND', '本战役没有用这张底本')
    const [o, n] = [await library().load(ref.version), await library().load(toVersion)]
    if (!o || !n) throw new TrpgError('E_NOT_FOUND', '地图库里找不到这个版本')
    await lib.ensure([toVersion])
    const res = applyRebase(o, n, patchesOf(deps.stored())[map] ?? {}, choices, docId, inUse())
    deps.writeStored((s) => {
      const patches = { ...patchesOf(s) }
      if (Object.keys(res.patch).length) patches[map] = res.patch; else delete patches[map]
      const next: Doc = {
        ...s,
        refs: refsOf(s).map((r) => (r.map === map ? { ...r, version: toVersion, name: String(n.scene.name ?? r.name ?? '') } : r)),
        layers: [...arr(s, 'layers'), ...res.promote.layers],
        journal: [...arr(s, 'journal'), ...res.promote.notes],
        folders: [...arr(s, 'folders'), ...res.promote.nfolders],
      }
      if (Object.keys(patches).length) next.patches = patches; else delete next.patches
      return next
    })
  }

  // ───────── 还原为底本原样 ─────────
  /** key 不给 = 整张图还原（修正全清，包括「移出本战役」）；给了 = 只还原这一条（改动 / 删除标记 / 本分支新加的要素）。 */
  function restoreBase(map: string, key?: string): void {
    deps.writeStored((s) => {
      const patches: Record<string, MapPatch> = { ...patchesOf(s) }
      const p = patches[map]
      // 整张图还原：在这张底本图上新加的整层也一起去掉（它们存成本分支新建，不在 patches 里）
      const scenes = new Set([...deps.composition.value.baseScenes].filter(([, m]) => m === map).map(([sid]) => sid))
      const extra = arr(s, 'layers').filter((l) => scenes.has(String(l.scene ?? '')))
      if (!p && (key || !extra.length)) return s
      if (!key) { delete patches[map]; s = { ...s, layers: arr(s, 'layers').filter((l) => !extra.includes(l)) } }
      else {
        const q: MapPatch = structuredClone(p!)
        if (key === 'scene') delete q.scene
        if (q.docs) delete q.docs[key]
        if (q.removed) q.removed = q.removed.filter((k) => k !== key)
        const m = /^feature:([^/]+)\/(.+)$/.exec(key)
        if (m && q.added?.[m[1]!]) q.added[m[1]!] = q.added[m[1]!]!.filter((f, i) => String(f.id ?? `#${i}`) !== m[2])
        for (const k of ['docs', 'added', 'order'] as const) if (q[k] && !Object.keys(q[k]!).length) delete q[k]
        if (q.removed && !q.removed.length) delete q.removed
        if (Object.keys(q).length) patches[map] = q; else delete patches[map]
      }
      const next: Doc = { ...s }
      if (Object.keys(patches).length) next.patches = patches; else delete next.patches
      return next
    })
  }

  /** 读出某张图底本里的全部条目（界面「已在本分支删除」列表、对比页用）。 */
  const baseDocs = (version: string): BaseDocs | undefined => lib.lookup(version)

  return { missing, baseOfScene, patchCount, adoptIntoLibrary, addFromLibrary, planPush, pushBack, publish, rebasePlan, rebase, restoreBase, baseDocs }
}
