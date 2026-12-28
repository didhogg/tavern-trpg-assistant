// 地图库 → 本战役的几个动作（P8-3 第三单元）：从书架放入（独立的一份）、地图包放入、旧存档里「书架引用 + 补丁」打开时转独立图。
//   不再有书架引用 / 补丁 / 发布 / 存回合并 / 采用新版（旧的强绑定写入已拆除）；存到地图库见 map-shelf-save.ts，旧档转换见 core/map/overlay.ts detachRefs。
//   写战役都经 map store 的 write（合成块上改）或 writeStored（直接改存的 map 段，只给旧档转换用）。
import { useCampaignStore } from './campaign'
import { partyIdsOf } from '../core/map/token-carry'
import type { ComputedRef } from 'vue'
import { useMapLibraryStore } from './map-library'
import { TrpgError } from '../core/errors'
import { DEFAULT_ATLAS_ID, parentOf, readMap } from '../core/map/data'
import { docId } from '../core/map/ids'
import { isObject } from '../core/saves/state'
import { detachRefs, patchesOf, refsOf, type Composed, type Doc, type MapRef } from '../core/map/overlay'
import { placeAtlases, placeCopies, planFor, uniqueName, type PlaceItem } from '../core/map/library/place'
import { atlasNameOf, atlasNames, beside, homeAtlas, matchAgain, markOf, sameNotes, stillSame, swapIn, type Again, type Hit } from '../core/map/content/again'
import { docsOfMaps, mergeNotes } from '../core/map/library/docs'
import { oneEach } from '../core/map/library/transfer'
import { countPeople, externalizeLanded, restoreExt, type Lineage } from '../core/map/lineage'
import type { NameOf } from '../core/map/lineage-names'
import { mergeNoteLinks, mergeRelLinks, readNoteLinks, readRelLinks } from '../core/map/note-links'
import { atlasOfScene } from '../core/map/atlas'
import { endSort } from '../core/map/order'

export interface MapOverlayDeps {
  raw: ComputedRef<unknown>
  composition: ComputedRef<Composed>
  write: (fn: (map: unknown) => Record<string, unknown>) => void
  /** 直接改存的 map 段（refs / patches / 本分支数组），不经合成。 */
  writeStored: (fn: (stored: Doc) => Doc) => void
  stored: () => Doc
  /** 当前战役的来源上下文（读不出 = null）：导入后把能证明的 ext 换回本地。 */
  lineage?: () => Lineage | null
  /** 重新读一遍来源上下文（刚换战役时手里那份可能还是上一个战役的）。 */
  freshLineage?: () => Promise<Lineage | null>
  /** 人物、物品现在叫什么：断链认回来要名字也一样。 */
  names?: () => NameOf
}

/** 放到哪：atlas = 已有的地图集；newAtlas = 新建一个叫这个的；都不给 = 按来源原来的地图集。 */
/** 认到哪些图、会新建哪些地图集：问话页照这个写。 */
export interface AgainIn { hits: Hit[]; made: { copy: string[]; overwrite: string[] } }
export interface CopyInto { auto?: boolean; since?: unknown; atlas?: string; newAtlas?: string; parent?: string | null; again?: Again }
const plain = <T>(v: T): T => structuredClone(v)
/** 场景上只表示「摆在哪」的字段：不算改动、不进查重、存回时用书架那边的。 */
const PLACEMENT = new Set(['folder', 'sort'])
const arr = (d: Doc, k: string): Doc[] => (Array.isArray(d[k]) ? (d[k] as unknown[]).filter(isObject) as Doc[] : [])
const idOf = (d: unknown): string => (isObject(d) ? String(d._id ?? d.id ?? '') : '')

export function useMapOverlay(deps: MapOverlayDeps) {
  const lib = useMapLibraryStore()
  const block = (): Doc => (isObject(deps.raw.value) ? deps.raw.value : {})

  /** 缺底本的图（库里没有这个版本，或还在读）。 */
  const missing = (): MapRef[] => deps.composition.value.missing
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

  /**
   * 从地图库书架放入本战役（P8-3 3A，D09 页签③ / M3）：读出选定版本的完整内容，整份换新编号放进本战役 = 一份独立副本（不写 refs、不留补丁，不跟书架挂钩）。
   * 同一张书架图可以反复放，各份互不串改；放入不动书架、不复制图片文件（哈希原样）。
   * target.atlas = 放进本战役的这个地图集（没给 = 把书架那个地图集的文件夹带过来）；target.parent = 批里没有上级的图放在哪张图下面（没给 = 集顶层）。
   * 批里的父子关系保留；落点同一集同一上级下同名时自动改名「名（2）」。交回每张新图的 { map: 新图编号, version: 来自书架哪个版本 }。
   */
  async function addFromLibrary(items: { map: string; version: string }[], target: CopyInto = {}): Promise<MapRef[]> {
    const since = structuredClone(deps.raw.value), { picked, from } = await shelfItems(items)
    return addCopies(picked, { since, ...target }, from)
  }
  async function shelfItems(items: { map: string; version: string }[]): Promise<{ picked: PlaceItem[]; from: Doc }> {
    await Promise.all([lib.ensure(items.map((i) => i.version)), deps.freshLineage?.()])
    if (!lib.work) await lib.loadWork()
    const picked: PlaceItem[] = []
    for (const it of items) {
      const docs = lib.lookup(it.version)
      if (!docs) throw new TrpgError('E_NOT_FOUND', '地图库里找不到这个版本')
      // 书架上挪过集 / 分组的，按现在放的位置算
      const at = patchesOf(lib.work!.map)[it.map]?.scene?.folder
      picked.push({ map: it.map, version: it.version, docs: typeof at === 'string' ? { ...docs, scene: { ...docs.scene, folder: at } } : docs })
    }
    return { picked, from: lib.work!.map }
  }

  /** 这些要放进来的图和战役里现有的哪几张重复（问用户那一页用；写入时还会按当时的战役再认一次）。 */
  function hitsOf(given: readonly PlaceItem[], target: CopyInto, from: Doc, among: unknown = block()): Hit[] {
    const view = readMap(from).view
    return matchAgain(among, given.map((it, i) => {
      const own = view.folders.find((f) => f._id === atlasOfScene(view, it.docs.scene as never))?.name ?? ''
      return { key: String(i), name: String(it.docs.scene.name ?? ''), mark: markOf(it.docs.scene, it.docs.sources), atlas: target.atlas ? { id: target.atlas } : { name: target.newAtlas?.trim() || own } }
    }))
  }

  /** 刚放进来的图里，人物、物品是别的战役的有几处：接在完成提示后面；没有 = 空。 */
  const awaySaid = (placed: readonly MapRef[]): string => { const n = countPeople([...docsOfMaps(block(), placed.map((p) => p.map)).values()], true); return n ? `，有 ${n} 处是别的战役的人物、物品，先留着` : '' }

  /**
   * 一批地图条目放进本战役 = 各自独立的一份（书架来的、地图包来的同一条路）：整份换新编号、父子关系保留、同名自动（2）。
   * from = 带着地图集文件夹的那份地图块（书架整理记录 / 地图包的地图块）：没给 target.atlas 时，按原来的地图集各新建一个同名集（编号换新、重名「（2）」，不并进已有的集）。
   */
  /** 这批放到哪（和现有的图重复时按另存 / 覆盖改落点）。 */
  function landing(given: PlaceItem[], into: CopyInto, source: Doc, before: unknown, hits: readonly Hit[], again: Again) {
    let picked = given, from = source, target: { atlas?: string; parent?: string | null } = into
    let newName = into.newAtlas?.trim(), loose = false
    if (hits.length && again === 'overwrite') {
      // 缺的补进原来的地图集；认到的全在未归类里、又有缺的，才新建一个
      const home = homeAtlas(before, hits)
      if (home) { newName = undefined; target = { atlas: home, parent: null } }
      else if (hits.length < given.length) newName ??= String(given.find((_, i) => !hits.some((h) => h.key === String(i)))!.docs.scene.name ?? '')
      else { newName = undefined; target = { atlas: DEFAULT_ATLAS_ID } }
    } else if (hits.length && given.length === 1 && (!into.atlas || into.auto)) {
      const near = beside(before, hits[0]!.target, String(given[0]!.docs.scene.name ?? ''))
      // 原图在「未归类」：先放进临时的新地图集，写完再拿出来
      loose = !near.atlas
      newName = loose ? near.name : undefined; target = { atlas: near.atlas, parent: near.parent }
    } else if (hits.length && into.atlas && into.auto) newName = uniqueName(atlasNameOf(before, hits[0]!.atlas), atlasNames(before))
    else if (hits.length && newName) newName = uniqueName(newName, atlasNames(before))
    // 要新建一个地图集放：当成「来源里原来就在这个集」，名字撞了自动加编号
    if (newName) {
      from = { folders: [{ _id: 'trpg-new-atlas', name: newName, type: 'Scene', folder: null, sorting: 'a', sort: 0, color: null, description: '', flags: {} }] }
      picked = given.map((it) => ({ ...it, docs: { ...it.docs, scene: { ...it.docs.scene, folder: 'trpg-new-atlas' } } }))
      target = { parent: null }
    }
    return { picked, from, target, loose }
  }
  /** 问话页要的：认到哪些图；这次会新建出哪几个地图集（和落盘同一个算法，另存、覆盖各算一次）。 */
  function copiesAgain(given: readonly PlaceItem[], into: CopyInto, source: Doc): AgainIn {
    const before = block(), view = readMap(before).view, hits = hitsOf(given, into, source)
    const of = (again: Again): string[] => {
      const l = landing([...given], into, source, before, hits, again)
      return l.loose ? [] : placeAtlases(l.picked, l.from, view.folders.filter((f) => f.type === 'Scene'), docId, l.target.atlas).folders.filter((f) => !f.folder).map((f) => String(f.name))
    }
    return { hits, made: { copy: of('copy'), overwrite: of('overwrite') } }
  }
  function addCopies(given: PlaceItem[], into: CopyInto, source: Doc): MapRef[] {
    if (!given.length) return []
    const before = block(), hits = hitsOf(given, into, source), again = into.again ?? 'copy'
    // 点下导入以后、开写以前改了要覆盖的那张：也停下
    if (again === 'overwrite' && into.since) stillSame(into.since, before, hitsOf(given, into, source, into.since).map((h) => h.target))
    const { picked, from, target, loose } = landing(given, into, source, before, hits, again)
    // 没指定地图集 = 按包里原来的地图集：每个原集在本战役新建一个同名集（重名「（2）」，编号一律换新，绝不并进已有的集）
    const view = readMap(block()).view
    const existing = view.scenes.map((s) => ({ name: s.name, atlas: atlasOfScene(view, s), parent: parentOf(s) }))
    // 指定了地图集：包里的集不新建，集下面的多级文件夹在它里面重建
    const made = placeAtlases(picked, from, view.folders.filter((f) => f.type === 'Scene'), docId, target.atlas)
    const folders: Doc[] = made.folders
    const oldFolder = (it: PlaceItem): string => (typeof it.docs.scene.folder === 'string' ? it.docs.scene.folder : '')
    const atlasFor = (it: PlaceItem): string => made.atlases.get(oldFolder(it)) ?? target.atlas ?? oldFolder(it)
    const folderFor = (it: PlaceItem): string => made.renamed.get(oldFolder(it)) ?? atlasFor(it)
    const atlasByFolder = new Map(picked.map((it) => [folderFor(it), atlasFor(it)]))
    // 笔记身份表在按地图集拆批之前对整批算一次：跨集共用的同一篇只会落成一份（规划 §4.1）
    const plan = planFor(picked, docId).presets
    // 战役里已经有的笔记：接上同一篇，下面不再放一份
    const known = sameNotes(before, picked.map((it) => it.docs)), there = new Set(known.values())
    for (const it of picked) for (const n of it.docs.notes) { const id = known.get(String(n._id)); if (id) (plan.get(it)!.notes as Map<string, string>).set(String(n._id), id) }
    // 整批一次处理（每件各自落到自己的集）：场景、普通图层、来源用途、对象身份的新旧对照在整批里建一次，跨集的关系才不会变成失联
    const placed0 = placeCopies(picked, { atlas: '', atlasOf: atlasFor, folderOf: folderFor, parent: target.parent ?? null }, existing, docId, plan)
    // 指向这一批以外的裸旧编号不留（旧版本的包没有来源身份）：改成来源不明的 ext，永不碰巧认领本战役的对象
    const lands = externalizeLanded(placed0.map((c) => c.docs))
    // 认到的笔记不再写；它们才用得着的文件夹也不建
    const copies = placed0.map((c, i) => {
      const d = lands[i]!, notes = d.notes.filter((n) => !there.has(idOf(n))), used = new Set(notes.map((n) => String(n.folder ?? '')))
      for (let more = true; more;) { more = false; for (const f of d.nfolders) if (used.has(idOf(f)) && f.folder && !used.has(String(f.folder))) { used.add(String(f.folder)); more = true } }
      return { ...c, docs: notes.length === d.notes.length ? d : { ...d, notes, nfolders: d.nfolders.filter((f) => used.has(idOf(f))) } }
    })
    const pairs = again === 'overwrite' ? hits.map((h) => [idOf(copies[Number(h.key)]!.docs.scene), h.target] as const) : []
    const out: MapRef[] = copies.map((c) => ({ map: idOf(c.docs.scene), version: c.from.version, name: String(c.docs.scene.name ?? ''), from: c.from.map }))
    deps.write((m) => {
      const b = (isObject(m) ? m : {}) as Doc // 空战役还没有地图块时 m 是 undefined
      // 放进来的图在同级排最后（设计 B3）：落在目标上级名下的顶层图，按它们原来的先后接在现有同级后面；批里的子图保持原来的相对顺序
      const tail = new Map<string, number>()
      const rank = (c: typeof copies[number]): number => (typeof c.docs.scene.sort === 'number' ? c.docs.scene.sort : 0)
      // 先后看原来的排序值，不看在包里的先后（手动排过的次序才留得住）
      const placed = [...copies].sort((x, y) => rank(x) - rank(y)).map((c) => {
        const sc = plain(c.docs.scene)
        const atlas = typeof sc.folder === 'string' ? atlasByFolder.get(sc.folder) ?? sc.folder : null
        const parent = parentOf(sc as never)
        if (parent !== (target.parent ?? null)) return sc
        const key = `${atlas ?? ''}\n${parent ?? ''}`
        const next = tail.get(key) ?? endSort(b, atlas, parent)
        tail.set(key, next + 100)
        return { ...sc, sort: next }
      })
      const fids = new Set(arr(b, 'folders').map(idOf))
      const here = deps.lineage?.() ?? null
      // 同一个地图集的几张图各带一份地图集文件夹：按编号只留一份
      const fresh = [...new Map(folders.filter((f) => !fids.has(idOf(f))).map((f) => [idOf(f), f])).values()]
      const next = restoreExt({
        ...b,
        scenes: [...arr(b, 'scenes'), ...placed],
        layers: [...arr(b, 'layers'), ...copies.flatMap((c) => c.docs.layers.map(plain))],
        journal: mergeNotes([...arr(b, 'journal'), ...copies.flatMap((c) => c.docs.notes.map(plain))]),
        folders: [...arr(b, 'folders'), ...fresh.map(plain), ...oneEach(copies.flatMap((c) => c.docs.nfolders.map(plain))).filter((f) => !fids.has(idOf(f)))],
        ...(copies.some((c) => c.docs.sources.length) || Array.isArray(b.sources) ? { sources: [...arr(b, 'sources'), ...oneEach(copies.flatMap((c) => c.docs.sources.map(plain)))] } : {}),
        // 随图带来的扩展挂接 / 手动关联（持有者已跟着换成新编号）并进战役的 map.noteLinks / map.relLinks
        ...(copies.some((c) => c.docs.links?.notes.length) ? { noteLinks: mergeNoteLinks(readNoteLinks(b.noteLinks), copies.flatMap((c) => readNoteLinks(c.docs.links?.notes))) } : {}),
        ...(copies.some((c) => c.docs.links?.rels.length) ? { relLinks: mergeRelLinks(readRelLinks(b.relLinks), copies.flatMap((c) => readRelLinks(c.docs.links?.rels))) } : {}),
      }, here, deps.names?.())
      return swapIn(b, next, pairs, loose ? copies.map((c) => idOf(c.docs.scene)) : [], partyIdsOf(useCampaignStore().workspace?.data.kernel))
    })
    const landed = new Map(pairs)
    return out.map((r) => ({ ...r, map: landed.get(r.map) ?? r.map }))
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

  return { missing, patchCount, addFromLibrary, shelfItems, copiesAgain, addCopies, awaySaid, detachFromShelf }
}
