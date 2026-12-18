// 地图库相关动作（P8-L0 §4）：收进地图库、从库加入本战役、存回、发布、采用新版、还原底本。U-L1–U-L6 的界面只调这些。
//   写战役 / 草稿都经 map store 的 write（合成块上改 → splitMap 拆回修正层）或 writeStored（直接改存的 map 段：refs / patches）。
//   本战役的改动只写本战役修正层；只有用户主动「存到书架」才写地图库（新版本 / 覆盖原始版本或任一版本 / 另存新图，驾驶员 12-14）。
import type { ComputedRef } from 'vue'
import { useAppStore } from './app'
import { useMapLibraryStore } from './map-library'
import { TrpgError } from '../core/errors'
import { MAP_FLAG, parentOf, readMap } from '../core/map/data'
import { collectAssetHashes } from '../core/files/assets'
import { docId } from '../core/map/ids'
import { isObject } from '../core/saves/state'
import { detachRefs, patchesOf, refsOf, splitMap, type BaseDocs, type Composed, type Doc, type MapPatch, type MapRef } from '../core/map/overlay'
import { docsOfMap, reIdDocs, trimDocs, type PushInclude } from '../core/map/library/docs'
import { placeCopies, type PlaceItem } from '../core/map/library/place'
import { applyPushBack, applyRebase, planPushBack, planRebase, type PushChoice, type PushPlan, type RebaseChoice, type RebaseConflict } from '../core/map/library/merge'
import type { MapVersionRecord } from '../core/map/library/records'

export interface MapOverlayDeps {
  raw: ComputedRef<unknown>
  composition: ComputedRef<Composed>
  write: (fn: (map: unknown) => Record<string, unknown>) => void
  /** 直接改存的 map 段（refs / patches / 本分支数组），不经合成。 */
  writeStored: (fn: (stored: Doc) => Doc) => void
  stored: () => Doc
}

const plain = <T>(v: T): T => structuredClone(v)
/** 场景上只表示「摆在哪」的字段：不算改动、不进查重、存回时用书架那边的。 */
const PLACEMENT = new Set(['folder', 'sort'])
const placedLike = (mine: BaseDocs, there: BaseDocs | null): BaseDocs => (there ? { ...mine, scene: { ...mine.scene, folder: there.scene.folder ?? null, sort: there.scene.sort ?? mine.scene.sort } } : mine)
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
    // 放在本战役哪个地图集（folder / sort）是摆放，不是内容改动（书架上的集和本战役的集编号本来就不同）
    const sceneKeys = Object.keys(p.scene ?? {}).filter((k) => !PLACEMENT.has(k))
    return (sceneKeys.length ? 1 : 0) + Object.keys(p.docs ?? {}).length + (p.removed?.length ?? 0) + Object.values(p.added ?? {}).reduce((n, a) => n + a.length, 0) + (p.gone ? 1 : 0) + newLayers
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
  async function adoptIntoLibrary(sceneIds: string[], note = '', policy:'new'|'merge'='merge'): Promise<MapRef[]> {
    const b = block()
    const out: MapRef[] = []
    if (!lib.work) await lib.loadWork()
    const folders=arr(lib.work!.map,'folders').filter(f=>f.type==='Scene')
    const targets=new Map<string,Doc>()
    for (const sid of sceneIds) {
      if(note!=='迁移' && lib.baseOf(sid))throw new TrpgError('E_BAD_CONTENT','地图库书架上已有这张图，请在「地图管理」里用「存到书架」')

      if (deps.composition.value.baseScenes.has(sid)) throw new TrpgError('E_BAD_CONTENT', '这张图已经来自地图库书架，要改书架上的图请用「存到书架」')
      const docs = docsOfMap(b, sid)
      if (!docs) throw new TrpgError('E_NOT_FOUND', `找不到地图：${sid}`)
      const source=atlasFolderOf(docs.scene,b)[0]
      if(source){
        let target=targets.get(idOf(source))
        if(!target){
          const same=folders.find(f=>f.name===source.name)
          target=source
          if(same && policy==='merge')target=same
          else if(same||folders.some(f=>idOf(f)===idOf(source))){
            let name=source.name,n=2
            while(folders.some(f=>f.name===name))name=String(source.name)+' ('+(n++)+')'
            target={...source,_id:docId(),name}
          }
          targets.set(idOf(source),target)
          folders.push(target)
        }
        docs.scene={...docs.scene,folder:idOf(target)}
      }
      if(note==='迁移'){
        docs.notes=docs.notes.filter(n=>!!(n.flags as Record<string,Doc>)?.[MAP_FLAG]?.origin)
        const keep=new Set(docs.notes.map(n=>n._id))
        if(!keep.has(docs.scene.journal)) docs.scene={...docs.scene,journal:null}
        docs.layers=docs.layers.map(l=>{
          const data=isObject(l.data)?l.data:{}
          return {...l,data:{...data,features:Array.isArray(data.features)?data.features.map(f=>{
            if(!isObject(f)||!isObject(f.properties)||!f.properties.note)return f
            const held=f.properties.note
            return {...f,properties:{...f.properties,note:(Array.isArray(held)?held:[held]).filter(k=>keep.has(k))}}
          }):[]}}
        })
      }
      const v = await library().createVersion(sid, plain(docs), { note })
      out.push({ map: sid, version: v.id, name: String(docs.scene.name ?? '') })
    }
    await lib.ensure(out.map((r) => r.version))
    deps.write((m) => ({ ...(m as Doc), refs: [...refsOf(m), ...out] }))
    await registerInLibrary(out,[...targets.values()])
    return out
  }

  /**
   * 从地图库书架放入本战役（P8-3 3A，D09 页签③ / M3）：读出选定版本的完整内容，整份换新编号放进本战役 = 一份独立副本（不写 refs、不留补丁，不跟书架挂钩）。
   * 同一张书架图可以反复放，各份互不串改；放入不动书架、不复制图片文件（哈希原样）。
   * target.atlas = 放进本战役的这个地图集（没给 = 把书架那个地图集的文件夹带过来）；target.parent = 批里没有上级的图放在哪张图下面（没给 = 集顶层）。
   * 批里的父子关系保留；落点同一集同一上级下同名时自动改名「名（2）」。交回每张新图的 { map: 新图编号, version: 来自书架哪个版本 }。
   */
  async function addFromLibrary(items: { map: string; version: string }[], target: { atlas?: string; parent?: string | null } = {}): Promise<MapRef[]> {
    await lib.ensure(items.map((i) => i.version))
    if (!lib.work) await lib.loadWork()
    const picked: PlaceItem[] = []
    for (const it of items) {
      const docs = lib.lookup(it.version)
      if (!docs) throw new TrpgError('E_NOT_FOUND', '地图库里找不到这个版本')
      picked.push({ map: it.map, version: it.version, docs })
    }
    return addCopies(picked, target, lib.work!.map)
  }

  /**
   * 一批地图条目放进本战役 = 各自独立的一份（书架来的、地图包来的同一条路）：整份换新编号、父子关系保留、同名自动（2）。
   * from = 带着地图集文件夹的那份地图块（书架整理记录 / 地图包的地图块）：没给 target.atlas 时，把原来的地图集文件夹带过来。
   */
  function addCopies(picked: PlaceItem[], target: { atlas?: string; parent?: string | null }, from: Doc): MapRef[] {
    if (!picked.length) return []
    const folders: Doc[] = []
    if (!target.atlas) for (const it of picked) folders.push(...atlasFolderOf(it.docs.scene, from))
    const view = readMap(block()).view
    const existing = view.scenes.map((s) => ({ name: s.name, atlas: typeof s.folder === 'string' ? s.folder : null, parent: parentOf(s) }))
    // 没指定地图集：各图沿用原来那个地图集的编号（上面把它的文件夹一起带过来）；同一个集的图一起落点，批里的父子关系才对得上
    const groups = new Map<string, PlaceItem[]>()
    for (const it of picked) {
      const atlas = target.atlas ?? (typeof it.docs.scene.folder === 'string' ? it.docs.scene.folder : '')
      groups.set(atlas, [...(groups.get(atlas) ?? []), it])
    }
    const copies = [...groups].flatMap(([atlas, group]) => placeCopies(group, { atlas, parent: target.parent ?? null }, existing, docId))
    const out: MapRef[] = copies.map((c) => ({ map: idOf(c.docs.scene), version: c.from.version, name: String(c.docs.scene.name ?? '') }))
    deps.write((m) => {
      const b = m as Doc
      const fids = new Set(arr(b, 'folders').map(idOf))
      // 同一个地图集的几张图各带一份地图集文件夹：按编号只留一份
      const fresh = [...new Map(folders.filter((f) => !fids.has(idOf(f))).map((f) => [idOf(f), f])).values()]
      return {
        ...b,
        scenes: [...arr(b, 'scenes'), ...copies.map((c) => plain(c.docs.scene))],
        layers: [...arr(b, 'layers'), ...copies.flatMap((c) => c.docs.layers.map(plain))],
        journal: [...arr(b, 'journal'), ...copies.flatMap((c) => c.docs.notes.map(plain))],
        folders: [...arr(b, 'folders'), ...fresh.map(plain), ...copies.flatMap((c) => c.docs.nfolders.map(plain)).filter((f) => !fids.has(idOf(f)))],
        ...(copies.some((c) => c.docs.sources.length) || Array.isArray(b.sources) ? { sources: [...arr(b, 'sources'), ...copies.flatMap((c) => c.docs.sources.map(plain))] } : {}),
      }
    })
    return out
  }

  /**
   * 旧存档里「书架引用 + 补丁」的图转成本战役自己的独立图（3A 兼容边界）：版本读得到的整份变独立（修改带着）；缺底本的原样留着引用和补丁、不丢修改，交回缺的清单。
   * 没有引用 = 什么都不做。一次写入（撤销栈照旧）。
   */
  async function detachFromShelf(): Promise<{ detached: MapRef[]; missing: MapRef[] }> {
    const refs = refsOf(deps.stored())
    if (!refs.length) return { detached: [], missing: [] }
    await lib.ensure(refs.map((r) => r.version))
    const r = detachRefs(deps.stored(), (v) => lib.lookup(v))
    if (r.detached.length) deps.writeStored(() => r.stored)
    return { detached: r.detached, missing: r.missing }
  }

  // ───────── 存回地图库（U-L3） ─────────
  /** target：库里的哪个版本（合进去生成它的新版）；null = 另存成新底本。 */
  /** include：勾掉的部分不存回（P8-L1 L-B）；勾掉而目标里有的条目不算「本分支删了」，原样留在目标里。 */
  const ALL: PushInclude = { features: true, notes: true }
  const mineOf = (sceneId: string, include: PushInclude): BaseDocs => {
    const d = docsOfMap(block(), sceneId)
    if (!d) throw new TrpgError('E_NOT_FOUND', `找不到地图：${sceneId}`)
    return trimDocs(d, include)
  }
  function pushCounts(ids:string[]){
    const docs=ids.flatMap(id=>docsOfMap(block(),id)??[])
    return {features:docs.flatMap(d=>d.layers).reduce((n,l)=>n+(isObject(l.data)?arr(l.data,'features').length:0),0),
      notes:new Set(docs.flatMap(d=>d.notes).map(idOf)).size,images:collectAssetHashes(docs.flatMap(d=>d.notes)).size}
  }
  async function planPush(sceneId: string, target: { map: string; version: string } | null, include: PushInclude = ALL): Promise<PushPlan> {
    const there = target ? await library().load(target.version) : null
    const mine = placedLike(mineOf(sceneId, include), there)
    if (target && !there) throw new TrpgError('E_NOT_FOUND', '地图库里找不到目标版本')
    const plan = planPushBack(mine, there)
    const out = (k: string) => (k === 'feature' || k === 'layer' ? !include.features : (k === 'note' || k === 'nfolder') && !include.notes)
    return { ...plan, items: plan.items.filter((i) => !(i.status === 'removed' && out(i.kind))) }
  }
  /** atlas：新版本放进地图库的哪个地图集（库地图集编号）；不给 = 合进去时沿用目标的、另存时带上本战役的地图集（库里没有 = 新建同名）。 */
  /** 存回地图库（驾驶员 12-14，照【库】的覆盖做法）：永远用当前数据的最新样子（没点「保存」也一样）。
   *  target = 拿来查重比对的库版本；mode：new = 存成这张图的新版本（覆盖层）；overwrite = 把 target 这一版改写成现在的样子（原始版本或任一版本）。
   *  target null = 另存成库里一张新图（name 给了就改名）。
   *  存完以后本战役画面不变：用到这张图的话，修正层按新内容重新拆一次（覆盖了正在用的那版 = 修正清空、显示原样）。 */
  async function pushBack(sceneId: string, target: { map: string; version: string } | null, opts: { mode?: 'new' | 'overwrite'; choices?: Record<string, PushChoice>; removedSync?: string[]; note?: string; switchRef?: boolean; include?: PushInclude; atlas?: string; name?: string } = {}): Promise<MapVersionRecord> {
    const b = block()
    const there = target ? await library().load(target.version) : null
    let mine = placedLike(mineOf(sceneId, opts.include ?? ALL), there)
    if (target && !there) throw new TrpgError('E_NOT_FOUND', '地图库里找不到目标版本')
    const plan = planPushBack(mine, there)
    if (plan.blockers.length) throw new TrpgError('E_BAD_CONTENT', plan.blockers.join('；'))
    // 另存成新地图：这张图的编号在库里已经被占了（它本来就来自库 / 以前收过）→ 整份换新编号
    const fresh = !target && (deps.composition.value.baseScenes.has(sceneId) || !!(await library().base(sceneId)))
    if (fresh) mine = reIdDocs(plain(mine), docId)
    const docs = applyPushBack(plain(mine), there, opts.choices ?? {}, new Set(opts.removedSync ?? []), docId)
    if (!target && opts.name) docs.scene = { ...docs.scene, name: opts.name }
    const folder = opts.atlas ?? (there && typeof there.scene.folder === 'string' ? there.scene.folder : undefined)
    if (folder) docs.scene = { ...docs.scene, folder }
    const map = target?.map ?? idOf(docs.scene)
    const before = deps.composition.value.block
    const v = target && opts.mode === 'overwrite'
      ? await library().overwrite(map, target.version, docs, opts.note ? { note: opts.note } : {})
      : await library().createVersion(map, docs, { note: opts.note ?? '', ...(target ? { parent: target.version } : {}) })
    await lib.ensure([...new Set([v.id, ...refsOf(deps.stored()).filter((r) => r.map === map).map((r) => r.version)])])
    await registerInLibrary([{ map, version: v.id, name: String(docs.scene.name ?? '') }], folder ? [] : atlasFolderOf(docs.scene, b))
    const using = refsOf(deps.stored()).some((r) => r.map === map)
    // 勾了「存完后让本战役切换引用此新版本」：本战役这张图改指它（本分支自己的图 = 改成引用这张新进库的图）
    if (opts.switchRef && !fresh) {
      const name = String(docs.scene.name ?? '')
      deps.writeStored((s) => {
        const next = using ? refsOf(s).map((r) => (r.map === map ? { ...r, version: v.id } : r)) : [...refsOf(s), { map, version: v.id, name }]
        return splitMap({ ...before, refs: next }, lib.lookup, patchesOf(s))
      })
    } else if (using) deps.writeStored((s) => splitMap(before, lib.lookup, patchesOf(s)))
    return v
  }

  /** 本战役不再用这几张图（只去掉引用和它们的修正；书架上的图不动）。「导入到书架」在战役里导入时用：图收进书架以后不留在本战役。 */
  function unrefMaps(maps: string[]): void {
    const drop = new Set(maps)
    deps.writeStored((s) => {
      const patches = { ...patchesOf(s) }
      for (const m of drop) delete patches[m]
      const next: Doc = { ...s, refs: refsOf(s).filter((r) => !drop.has(r.map)) }
      if (Object.keys(patches).length) next.patches = patches; else delete next.patches
      return next
    })
  }

  // ───────── 没开战役时往书架导入（P8-L1：导进地图库的内部工作区，马上存成库里的原始版本） ─────────
  async function publish(sceneId: string, note = ''): Promise<MapVersionRecord> {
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
    if (!ref) throw new TrpgError('E_NOT_FOUND', '本战役没有用这张图')
    const [o, n] = [await library().load(ref.version), await library().load(toVersion)]
    if (!o || !n) throw new TrpgError('E_NOT_FOUND', '地图库里找不到这个版本')
    return planRebase(o, n, patchesOf(deps.stored())[map] ?? {}, inUse())
  }
  async function rebase(map: string, toVersion: string, choices: Record<string, RebaseChoice> = {}): Promise<void> {
    const ref = refsOf(deps.stored()).find((r) => r.map === map)
    if (!ref) throw new TrpgError('E_NOT_FOUND', '本战役没有用这张图')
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

  return { unrefMaps, publish, pushCounts, missing, baseOfScene, patchCount, adoptIntoLibrary, addFromLibrary, addCopies, detachFromShelf, planPush, pushBack, rebasePlan, rebase, restoreBase, baseDocs }
}
