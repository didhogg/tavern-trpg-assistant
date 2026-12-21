// 地图修正层（P8-L0，执行文档 docs/handoff/P8-L0_数据地基_执行文档.md §1–§3）：
//   战役当前数据 map 段 = refs（用了哪些底本版本）+ patches（每张底本图按官方编号的修正）+ 本分支新建（scenes / layers / journal / folders 原样）+ 局面状态。
//   composeMap：底本版本 + 修正 + 本分支新建 → 和以前一模一样的「地图块」，地图模块其余代码照旧读它；
//   splitMap：改过的地图块 → 和底本按编号比 → 只把差别写回 patches。
//   差别的写法照人物状态差别（saves/state.ts jsonDiff / mergeDiff，Foundry diffObject 语义），不另起一套。
//   底本条目深冻结：谁要是原地改了它，测试里立刻报错（地图的改动都是纯函数，不该原地改）。
import { clone, isObject, jsonDiff, mergeDiff } from '../saves/state'

export type Doc = Record<string, unknown>
/** 用了哪张底本的哪个版本（name：缺底本时给界面显示用）。 */
export interface MapRef { map: string; version: string; name?: string /** 只在「放入」的返回值里有（它原来在包 / 书架里的编号），不写进存档。 */; from?: string }
/** 一个底本版本读出来的条目（场景 / 图层（含要素）/ 笔记 / 笔记文件夹），都已深冻结。 */
/** 这张图随包带的扩展关系（战役 map.noteLinks / map.relLinks 里持有者属于这张图的行；没有就不写这个键，旧版本的哈希不变）。 */
export interface DocLinks { notes: Doc[]; rels: Doc[] }
export interface BaseDocs { scene: Doc; layers: Doc[]; notes: Doc[]; nfolders: Doc[]; sources: Doc[]; links?: DocLinks }
/** 一张底本图的修正。键：layer:编号 / feature:图层/要素 / note:编号 / nfolder:编号 / source:编号（来源记录，F3）。 */
export interface MapPatch {
  /** 场景本身的差别。 */
  scene?: Doc
  /** 各条的差别。 */
  docs?: Record<string, Doc>
  /** 本分支在底本图层里新加的要素（按图层编号）。 */
  added?: Record<string, Doc[]>
  /** 本分支删掉的底本条目（删除标记，底本里还在，可还原）。 */
  removed?: string[]
  /** 底本条目在本分支换了顺序时才有：列表键（layers / notes / f:图层）→ 编号顺序。 */
  order?: Record<string, string[]>
  /** 整张图从本分支移出（还原 = 去掉这个标记）。 */
  gone?: true
}
export type BaseLookup = (version: string) => BaseDocs | undefined

const ARRAYS = ['scenes', 'layers', 'journal', 'folders', 'sources'] as const
const idOf = (d: unknown): string | null => (isObject(d) && typeof d._id === 'string' ? d._id : isObject(d) && typeof d.id === 'string' ? d.id : null)
const featuresOf = (layer: Doc): Doc[] => (isObject(layer.data) && Array.isArray(layer.data.features) ? layer.data.features as Doc[] : [])
/** 要素编号：官方 id；没有 id 的老数据按位置（同 layers.ts readLayers 的 #序号）。 */
export const featureKey = (f: Doc, i: number): string => (f.id === undefined || f.id === null ? `#${i}` : String(f.id))
const withoutFeatures = (layer: Doc): Doc => { const { data, ...rest } = layer; return isObject(data) ? { ...rest, data: { ...data, features: [] } } : rest }

export function deepFreeze<T>(v: T): T {
  if (v && typeof v === 'object' && !Object.isFrozen(v)) { Object.freeze(v); for (const x of Object.values(v as object)) deepFreeze(x) }
  return v
}

/** 存档里的 refs（坏的跳过；同一张图只认第一条）。 */
export function refsOf(stored: unknown): MapRef[] {
  const list = isObject(stored) && Array.isArray(stored.refs) ? stored.refs : []
  const seen = new Set<string>(), out: MapRef[] = []
  for (const r of list) {
    if (!isObject(r) || typeof r.map !== 'string' || typeof r.version !== 'string' || seen.has(r.map)) continue
    seen.add(r.map)
    out.push({ map: r.map, version: r.version, ...(typeof r.name === 'string' ? { name: r.name } : {}) })
  }
  return out
}
export const patchesOf = (stored: unknown): Record<string, MapPatch> => (isObject(stored) && isObject(stored.patches) ? stored.patches as Record<string, MapPatch> : {})

// ───────── 合成：读 ─────────
// 同一个底本条目 + 同一个差别对象 → 同一个合成结果（对象不变，下游 computed 不白算；拆分时按对象认出「没改」）。
const composed = new WeakMap<Doc, WeakMap<Doc, Doc>>()
const NO_DIFF: Doc = Object.freeze({})
function applyDoc(base: Doc, diff: Doc | undefined): Doc {
  if (!diff || !Object.keys(diff).length) return base
  let byDiff = composed.get(base)
  if (!byDiff) { byDiff = new WeakMap(); composed.set(base, byDiff) }
  const hit = byDiff.get(diff)
  if (hit) return hit
  const out = clone(base) as Doc
  mergeDiff(out, diff)
  deepFreeze(out)
  byDiff.set(diff, out)
  remember(out, base, diff)
  return out
}
// 拆分时用：合成出来的对象 → 它来自哪个底本、带的哪个差别（对象没被改过就直接沿用这份差别）。
const origin = new WeakMap<Doc, { base: Doc; diff: Doc }>()
const remember = (out: Doc, base: Doc, diff: Doc): void => { origin.set(out, { base, diff }) }
function diffOf(base: Doc, now: Doc): Doc {
  if (now === base) return NO_DIFF
  const o = origin.get(now)
  if (o && o.base === base) return o.diff
  return jsonDiff(base, now)
}

function ordered<T>(items: T[], key: (t: T) => string, order: string[] | undefined): T[] {
  if (!order) return items
  const rank = new Map(order.map((k, i) => [k, i]))
  return items.map((t, i) => ({ t, i })).sort((a, b) => (rank.get(key(a.t)) ?? 1e9 + a.i) - (rank.get(key(b.t)) ?? 1e9 + b.i)).map((x) => x.t)
}

/** 一张底本图合成后的条目。 */
function composeOne(base: BaseDocs, patch: MapPatch): { scene: Doc; layers: Doc[]; notes: Doc[]; nfolders: Doc[]; sources: Doc[] } {
  const docs = patch.docs ?? {}
  const removed = new Set(patch.removed ?? [])
  const scene = applyDoc(base.scene, patch.scene)
  const layers = ordered(base.layers.filter((l) => !removed.has(`layer:${idOf(l)}`)), (l) => idOf(l) ?? '', patch.order?.layers).map((l) => {
    const lid = idOf(l) ?? ''
    const head = applyDoc(l, docs[`layer:${lid}`])
    const baseFeatures = featuresOf(l)
    const kept = baseFeatures.map((f, i) => ({ f, k: featureKey(f, i) })).filter(({ k }) => !removed.has(`feature:${lid}/${k}`))
    const list = [...kept.map(({ f, k }) => ({ k, f: applyDoc(f, docs[`feature:${lid}/${k}`]) })), ...(patch.added?.[lid] ?? []).map((f, i) => ({ k: featureKey(f, baseFeatures.length + i), f }))]
    const features = ordered(list, (x) => x.k, patch.order?.[`f:${lid}`]).map((x) => x.f)
    const changedFeatures = features.length !== baseFeatures.length || features.some((f, i) => f !== baseFeatures[i])
    if (!changedFeatures) return head
    return layerWith(head, features)
  })
  const notes = ordered(base.notes.filter((n) => !removed.has(`note:${idOf(n)}`)), (n) => idOf(n) ?? '', patch.order?.notes).map((n) => applyDoc(n, docs[`note:${idOf(n)}`]))
  const nfolders = base.nfolders.filter((f) => !removed.has(`nfolder:${idOf(f)}`)).map((f) => applyDoc(f, docs[`nfolder:${idOf(f)}`]))
  const sources = (base.sources ?? []).filter((x) => !removed.has(`source:${idOf(x)}`)).map((x) => applyDoc(x, docs[`source:${idOf(x)}`]))
  return { scene, layers, notes, nfolders, sources }
}
// 图层头 + 要素清单 → 合成的图层（同样按对象缓存，要素清单的每一项都相同就沿用上次的结果）
const layerCache = new WeakMap<Doc, { features: Doc[]; out: Doc }>()
function layerWith(head: Doc, features: Doc[]): Doc {
  const hit = layerCache.get(head)
  if (hit && hit.features.length === features.length && hit.features.every((f, i) => f === features[i])) return hit.out
  const out = Object.freeze({ ...head, data: Object.freeze({ ...(isObject(head.data) ? head.data : {}), features: Object.freeze([...features]) }) }) as Doc
  layerCache.set(head, { features, out })
  // 拆分时认得出图层头没改：沿用图层头的来历（底本图层 + 差别；图层头没改 = 底本图层本身）
  origin.set(out, origin.get(head) ?? { base: head, diff: NO_DIFF })
  return out
}

export interface Composed {
  /** 合成好的地图块（和以前的 map 段同形状；refs 原样带着，patches 不带）。 */
  block: Doc
  /** 缺底本的图（版本还没读到 / 库里没有）。 */
  missing: MapRef[]
  /** 来自底本的场景编号 → 底本图编号。 */
  baseScenes: Map<string, string>
}

/** 底本版本 + 修正 + 本分支新建 → 地图块。没有 refs 的（旧存档）原样交回。 */
export function composeMap(stored: unknown, lookup: BaseLookup): Composed {
  const src = isObject(stored) ? stored : {}
  const refs = refsOf(src)
  const baseScenes = new Map<string, string>()
  if (!refs.length) { const { patches: _p, ...rest } = src; return { block: rest, missing: [], baseScenes } }
  const patches = patchesOf(src)
  const missing: MapRef[] = []
  const scenes: Doc[] = [], layers: Doc[] = [], notes: Doc[] = [], nfolders: Doc[] = [], sources: Doc[] = []
  for (const ref of refs) {
    const base = lookup(ref.version)
    if (!base) { missing.push(ref); continue }
    const patch = patches[ref.map] ?? {}
    if (patch.gone) continue
    const one = composeOne(base, patch)
    baseScenes.set(idOf(one.scene) ?? ref.map, ref.map)
    scenes.push(one.scene); layers.push(...one.layers); notes.push(...one.notes); nfolders.push(...one.nfolders); sources.push(...one.sources)
  }
  // 本分支里和底本同编号的条目不再重复列（例：整张图移出时笔记留成了本分支的，之后又还原了这张图）
  const taken = new Set([...scenes, ...layers, ...notes, ...sources].map(idOf))
  const arr = (k: string): unknown[] => (Array.isArray(src[k]) ? (src[k] as unknown[]).filter((d) => k === 'folders' || !taken.has(idOf(d))) : [])
  const { patches: _p, ...rest } = src
  const branchFolderIds = new Set(arr('folders').map(idOf))
  const block: Doc = {
    ...rest,
    scenes: [...scenes, ...arr('scenes')],
    layers: [...layers, ...arr('layers')],
    journal: [...notes, ...arr('journal')],
    folders: [...arr('folders'), ...nfolders.filter((f) => !branchFolderIds.has(idOf(f)))],
    ...(sources.length || Array.isArray(src.sources) ? { sources: [...sources, ...arr('sources')] } : {}),
  }
  return { block, missing, baseScenes }
}

/**
 * 旧存档里「书架引用 + 补丁」的图转成独立图（P8-3 3A，兼容只放在读存档的边界）：版本读得到的，底本 + 修正合成后直接当本战役自己的图（引用、补丁去掉）；
 * 版本读不到（缺底本）的保持原样：引用和补丁都留着、不丢修改，交回清单让界面说明缺什么。没有 refs 的存档原样交回。不改传进来的对象。
 */
export function detachRefs(stored: unknown, lookup: BaseLookup): { stored: Doc; detached: MapRef[]; missing: MapRef[] } {
  const src = isObject(stored) ? stored : {}
  const refs = refsOf(src)
  if (!refs.length) return { stored: src, detached: [], missing: [] }
  const { block, missing } = composeMap(src, lookup)
  const gone = new Set(missing.map((r) => r.map))
  const detached = refs.filter((r) => !gone.has(r.map))
  const patches = patchesOf(src)
  const keepPatches = Object.fromEntries(Object.entries(patches).filter(([m]) => gone.has(m)))
  // 缺底本的图：合成块里没有它们，引用 + 补丁继续放在存档里；其余全部变成块里的独立条目
  const { refs: _r, patches: _p, ...rest } = block
  const out: Doc = { ...rest, ...(missing.length ? { refs: missing } : {}), ...(Object.keys(keepPatches).length ? { patches: keepPatches } : {}) }
  return { stored: out, detached, missing }
}

// ───────── 拆分：写 ─────────
const sameOrder = (a: string[], b: string[]): boolean => a.length === b.length && a.every((x, i) => x === b[i])

/** 改过的地图块 → 存档 map 段（refs + patches + 本分支新建 + 其余原样）。prevPatches：缺底本的图原样留着它们的修正。 */
export function splitMap(block: unknown, lookup: BaseLookup, prevPatches: Record<string, MapPatch> = {}): Doc {
  const src = isObject(block) ? block : {}
  const refs = refsOf(src)
  if (!refs.length) { const { patches: _p, ...rest } = src; return rest }
  const arr = (k: string): Doc[] => (Array.isArray(src[k]) ? (src[k] as unknown[]).filter(isObject) as Doc[] : [])
  const byId = (list: Doc[]) => new Map(list.map((d) => [idOf(d) ?? '', d]))
  const scenes = byId(arr('scenes')), layers = byId(arr('layers')), notes = byId(arr('journal')), folders = byId(arr('folders')), sources = byId(arr('sources'))
  const claimed = new Set<Doc>()
  const patches: Record<string, MapPatch> = {}
  for (const ref of refs) {
    const base = lookup(ref.version)
    if (!base) { if (prevPatches[ref.map]) patches[ref.map] = prevPatches[ref.map]!; continue }
    const p: MapPatch = {}
    const docs: Record<string, Doc> = {}, removed: string[] = [], added: Record<string, Doc[]> = {}, order: Record<string, string[]> = {}
    const sid = idOf(base.scene) ?? ref.map
    const scene = scenes.get(sid)
    if (!scene) { patches[ref.map] = { gone: true }; continue }
    claimed.add(scene)
    const sd = diffOf(base.scene, scene)
    if (Object.keys(sd).length) p.scene = sd
    // 图层（头 + 要素分开比）
    const layerSeq: string[] = []
    for (const bl of base.layers) {
      const lid = idOf(bl) ?? ''
      const now = layers.get(lid)
      if (!now) { removed.push(`layer:${lid}`); continue }
      claimed.add(now); layerSeq.push(lid)
      const baseHead = headOf(bl)
      const d = diffOf(baseHead, headOf(now))
      if (Object.keys(d).length) docs[`layer:${lid}`] = d
      const bf = featuresOf(bl), nf = featuresOf(now)
      const baseByKey = new Map(bf.map((f, i) => [featureKey(f, i), f]))
      const nowKeys: string[] = []
      nf.forEach((f, i) => {
        const k = featureKey(f, i)
        nowKeys.push(k)
        const b = baseByKey.get(k)
        if (!b) { (added[lid] ??= []).push(f); return }
        const fd = diffOf(b, f)
        if (Object.keys(fd).length) docs[`feature:${lid}/${k}`] = fd
      })
      const nowSet = new Set(nowKeys)
      for (const k of baseByKey.keys()) if (!nowSet.has(k)) removed.push(`feature:${lid}/${k}`)
      // 合成时的自然顺序 = 留下的底本要素（底本顺序）+ 新加的（加入顺序）；不一样才记顺序
      const natural = [...[...baseByKey.keys()].filter((k) => nowSet.has(k)), ...nowKeys.filter((k) => !baseByKey.has(k))]
      if (!sameOrder(nowKeys, natural)) order[`f:${lid}`] = nowKeys
    }
    const baseLayerIds = base.layers.map((l) => idOf(l) ?? '').filter((id) => layers.has(id))
    const nowLayerSeq = arr('layers').map((l) => idOf(l) ?? '').filter((id) => baseLayerIds.includes(id))
    if (!sameOrder(nowLayerSeq, baseLayerIds)) order.layers = nowLayerSeq
    // 笔记、笔记文件夹
    const noteIds: string[] = []
    for (const bn of base.notes) {
      const id = idOf(bn) ?? ''
      const now = notes.get(id)
      if (!now) { removed.push(`note:${id}`); continue }
      claimed.add(now); noteIds.push(id)
      const d = diffOf(bn, now)
      if (Object.keys(d).length) docs[`note:${id}`] = d
    }
    const nowNoteSeq = arr('journal').map((n) => idOf(n) ?? '').filter((id) => noteIds.includes(id))
    if (!sameOrder(nowNoteSeq, noteIds)) order.notes = nowNoteSeq
    for (const bf of base.nfolders) {
      const id = idOf(bf) ?? ''
      const now = folders.get(id)
      if (!now) { removed.push(`nfolder:${id}`); continue }
      claimed.add(now)
      const d = diffOf(bf, now)
      if (Object.keys(d).length) docs[`nfolder:${id}`] = d
    }
    // 来源记录（F3）：子层设置、对原对象的修改都在记录里，按差别写
    for (const bs of base.sources ?? []) {
      const id = idOf(bs) ?? ''
      const now = sources.get(id)
      if (!now) { removed.push(`source:${id}`); continue }
      claimed.add(now)
      const d = diffOf(bs, now)
      if (Object.keys(d).length) docs[`source:${id}`] = d
    }
    if (Object.keys(docs).length) p.docs = docs
    if (removed.length) p.removed = removed
    if (Object.keys(added).length) p.added = added
    if (Object.keys(order).length) p.order = order
    if (Object.keys(p).length) patches[ref.map] = p
  }
  const { patches: _p, ...rest } = src
  const out: Doc = { ...rest }
  for (const k of ARRAYS) if (Array.isArray(src[k])) out[k] = (src[k] as unknown[]).filter((d) => !(isObject(d) && claimed.has(d)))
  if (Object.keys(patches).length) out.patches = patches
  return out
}
// 图层头（不含要素）：同一个图层对象只算一次
const heads = new WeakMap<Doc, Doc>()
function headOf(layer: Doc): Doc {
  let h = heads.get(layer)
  if (!h) { h = withoutFeatures(layer); heads.set(layer, h); const o = origin.get(layer); if (o) origin.set(h, { base: headOf(o.base), diff: o.diff }) }
  return h
}
