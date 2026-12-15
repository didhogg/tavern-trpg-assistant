// 底本版本之间的合并（P8-L0 §4）：
//   planRebase / applyRebase：「采用现在的」——把本分支修正从旧版挪到新版，冲突逐条交用户选（补充第 8 条：新版删掉了本分支还在用的也算冲突）；
//   planPushBack / applyPushBack：「存回地图库」——战役里这张图 vs 库里目标版本，只按编号对（补充第 1 条），生成新版本的条目。
import { clone, isObject, jsonDiff, mergeDiff } from '../../saves/state'
import { baseLabel, baseOf } from '../base'
import { initialLevelOf, type SceneData } from '../data'
import { featureKey, type BaseDocs, type Doc, type MapPatch } from '../overlay'
import { personRefs } from './docs'

const idOf = (d: unknown): string => (isObject(d) ? String(d._id ?? d.id ?? '') : '')
const featuresOf = (layer: Doc): Doc[] => (isObject(layer.data) && Array.isArray(layer.data.features) ? layer.data.features as Doc[] : [])
const headOf = (layer: Doc): Doc => ({ ...layer, data: { ...(isObject(layer.data) ? layer.data : {}), features: [] } })
const nameOf = (d: Doc): string => {
  if (typeof d.name === 'string' && d.name) return d.name
  const p = isObject(d.properties) ? d.properties : {}
  return typeof p.name === 'string' ? p.name : typeof p.title === 'string' ? p.title : idOf(d)
}

export const ENTRY_KINDS = ['scene', 'layer', 'feature', 'note', 'nfolder', 'source'] as const
export type EntryKind = typeof ENTRY_KINDS[number]
export interface Entry { key: string; kind: EntryKind; doc: Doc; layer?: string }
/** 一张图的全部条目，按键排（键同修正层：scene / layer:编号 / feature:图层/要素 / note:编号 / nfolder:编号 / source:编号）。 */
export function entriesOf(d: BaseDocs): Map<string, Entry> {
  const out = new Map<string, Entry>()
  out.set('scene', { key: 'scene', kind: 'scene', doc: d.scene })
  for (const l of d.layers) {
    const lid = idOf(l)
    out.set(`layer:${lid}`, { key: `layer:${lid}`, kind: 'layer', doc: headOf(l) })
    featuresOf(l).forEach((f, i) => { const k = `feature:${lid}/${featureKey(f, i)}`; out.set(k, { key: k, kind: 'feature', doc: f, layer: lid }) })
  }
  for (const n of d.notes) out.set(`note:${idOf(n)}`, { key: `note:${idOf(n)}`, kind: 'note', doc: n })
  for (const f of d.nfolders) out.set(`nfolder:${idOf(f)}`, { key: `nfolder:${idOf(f)}`, kind: 'nfolder', doc: f })
  for (const s of d.sources ?? []) out.set(`source:${idOf(s)}`, { key: `source:${idOf(s)}`, kind: 'source', doc: s })
  return out
}
const changed = (a: Doc, b: Doc): boolean => Object.keys(jsonDiff(a, b)).length > 0
const patchKey = (key: string): string => key
const diffFor = (patch: MapPatch, key: string): Doc | undefined => (key === 'scene' ? patch.scene : patch.docs?.[patchKey(key)])

// ───────── 采用新版 ─────────
export interface RebaseConflict { key: string; kind: 'both' | 'gone'; entry: EntryKind; label: string }
/** 冲突：两边都改了同一条；或新版删掉了本分支改过 / 还在用的（inUse：局面状态引用的键，例 位置指着的要素）。 */
export function planRebase(oldBase: BaseDocs, newBase: BaseDocs, patch: MapPatch, inUse: ReadonlySet<string> = new Set()): RebaseConflict[] {
  const o = entriesOf(oldBase), n = entriesOf(newBase)
  const removed = new Set(patch.removed ?? [])
  const out: RebaseConflict[] = []
  for (const [key, e] of o) {
    if (removed.has(key)) continue
    const mine = diffFor(patch, key)
    const touched = !!mine && Object.keys(mine).length > 0
    const now = n.get(key)
    if (!now) { if (touched || inUse.has(key)) out.push({ key, kind: 'gone', entry: e.kind, label: nameOf(e.doc) }); continue }
    if (touched && changed(e.doc, now.doc)) out.push({ key, kind: 'both', entry: e.kind, label: nameOf(e.doc) })
  }
  for (const [lid, feats] of Object.entries(patch.added ?? {})) if (feats.length && !n.has(`layer:${lid}`)) out.push({ key: `layer:${lid}`, kind: 'gone', entry: 'layer', label: nameOf(o.get(`layer:${lid}`)?.doc ?? { name: lid }) })
  return out
}

/** mine = 留本分支的（新版删了的就留成本分支自己的）；theirs = 用新版的（丢掉本分支这条修正）；copy = 新版的留着，本分支的另存一份（新编号）。 */
export type RebaseChoice = 'mine' | 'theirs' | 'copy'
export interface RebaseResult {
  patch: MapPatch
  /** 要变成本分支自己的条目（新版里已经没有了的、或另存的副本）：调用方追加进本分支数组。 */
  promote: { layers: Doc[]; notes: Doc[]; nfolders: Doc[]; sources: Doc[] }
}
export function applyRebase(oldBase: BaseDocs, newBase: BaseDocs, patch: MapPatch, choices: Record<string, RebaseChoice>, newId: () => string, inUse: ReadonlySet<string> = new Set()): RebaseResult {
  const o = entriesOf(oldBase), n = entriesOf(newBase)
  const promote: RebaseResult['promote'] = { layers: [], notes: [], nfolders: [], sources: [] }
  const next: MapPatch = {}
  const docs: Record<string, Doc> = {}
  const added: Record<string, Doc[]> = {}
  const composedOld = (key: string): Doc => { const e = o.get(key)!; const out = clone(e.doc) as Doc; const d = diffFor(patch, key); if (d) mergeDiff(out, d); return out }
  const promoteDoc = (key: string, doc: Doc): void => {
    const e = o.get(key)!
    if (e.kind === 'note') promote.notes.push(doc)
    else if (e.kind === 'nfolder') promote.nfolders.push(doc)
    else if (e.kind === 'source') promote.sources.push(doc)
    else if (e.kind === 'feature' && e.layer && n.has(`layer:${e.layer}`)) (added[e.layer] ??= []).push(doc)
    else if (e.kind === 'layer') {
      const lid = key.slice('layer:'.length)
      const feats = [...o.values()].filter((x) => x.kind === 'feature' && x.layer === lid && !(patch.removed ?? []).includes(x.key)).map((x) => composedOld(x.key))
      promote.layers.push({ ...doc, data: { ...(isObject(doc.data) ? doc.data : {}), features: [...feats, ...(patch.added?.[lid] ?? []).map((f) => clone(f) as Doc)] } })
    }
  }
  const withNewId = (doc: Doc): Doc => ('_id' in doc ? { ...doc, _id: newId() } : { ...doc, id: newId() })
  for (const [key] of o) {
    const mine = diffFor(patch, key)
    const touched = !!mine && Object.keys(mine).length > 0
    const choice = choices[key] ?? 'mine'
    if (!n.has(key)) {
      // 新版删了：本分支改过或还在用 → 默认留成本分支自己的
      if ((touched || inUse.has(key) || choices[key]) && choice !== 'theirs' && !(patch.removed ?? []).includes(key)) promoteDoc(key, composedOld(key))
      continue
    }
    if (!touched) continue
    if (choice === 'theirs') continue
    if (choice === 'copy' && (o.get(key)!.kind === 'note' || o.get(key)!.kind === 'feature')) { promoteDoc(key, withNewId(composedOld(key))); continue }
    if (key === 'scene') next.scene = mine; else docs[key] = mine!
  }
  if (Object.keys(docs).length) next.docs = docs
  for (const [lid, feats] of Object.entries(patch.added ?? {})) if (n.has(`layer:${lid}`)) (added[lid] ??= []).push(...feats)
  if (Object.keys(added).length) next.added = added
  const removed = (patch.removed ?? []).filter((k) => n.has(k))
  if (removed.length) next.removed = removed
  if (patch.order) next.order = patch.order
  if (patch.gone) next.gone = true
  return { patch: next, promote }
}

// ───────── 存回地图库 ─────────
export type PushStatus = 'new' | 'changed' | 'same' | 'removed'
export interface PushItem { key: string; kind: EntryKind; label: string; status: PushStatus; persons: string[] }
export interface PushPlan { items: PushItem[]; blockers: string[] }

/** 底图种类 / 尺寸对不上 = 不能合进去（坐标会错位），只能另存新底本。 */
export function pushBlockers(mine: BaseDocs, target: BaseDocs | null): string[] {
  const invalid = (d:BaseDocs)=>d.layers.some(l=>!isObject(l.data)||!Array.isArray(l.data.features)||l.data.features.some(f=>!isObject(f)||f.type!=='Feature'||!('geometry' in f)))
  if(invalid(mine)||target&&invalid(target))return ['要素图层的 GeoJSON 格式损坏']
  if (!target) return []
  const kind = (d: BaseDocs) => baseLabel(baseOf(initialLevelOf(d.scene as SceneData)))
  const out: string[] = []
  const levels=(d:BaseDocs)=>Array.isArray(d.scene.levels)?d.scene.levels.filter(isObject).map(idOf).sort():[]
  if(levels(mine).length!==levels(target).length || (levels(mine).length>1 && levels(mine).join()!==levels(target).join()))out.push('楼层编号或层数不一致')
  const a = kind(mine), b = kind(target)
  if (a !== b) out.push(`底图种类不同：本战役是「${a}」，目标是「${b}」，要素坐标没法合到一起`)
  const w = (d: BaseDocs) => Number(d.scene.width) || 0, h = (d: BaseDocs) => Number(d.scene.height) || 0
  if (a === b && w(mine) && w(target) && Math.abs(w(mine) / h(mine) - w(target) / h(target)) > 0.01) out.push(`底图长宽比例不同（${w(mine)}×${h(mine)} 和 ${w(target)}×${h(target)}），坐标会错位`)
  return out
}

export function planPushBack(mine: BaseDocs, target: BaseDocs | null): PushPlan {
  const m = entriesOf(mine), t = target ? entriesOf(target) : new Map<string, Entry>()
  const items: PushItem[] = []
  for (const [key, e] of m) {
    const there = t.get(key)
    items.push({ key, kind: e.kind, label: nameOf(e.doc), status: !there ? 'new' : changed(there.doc, e.doc) ? 'changed' : 'same', persons: personRefs(e.doc) })
  }
  for (const [key, e] of t) if (!m.has(key)) items.push({ key, kind: e.kind, label: nameOf(e.doc), status: 'removed', persons: [] })
  return { items, blockers: pushBlockers(mine, target) }
}

/** 每条怎么处理：overwrite 用本战役的；skip 留目标的；both 目标的留着、本战役的另存一份（新编号，只对笔记 / 要素）。removedSync：同步删掉的（默认都不删）。 */
export type PushChoice = 'overwrite' | 'skip' | 'both'
export function applyPushBack(mine: BaseDocs, target: BaseDocs | null, choices: Record<string, PushChoice>, removedSync: ReadonlySet<string>, newId: () => string): BaseDocs {
  if (!target) return clone(mine) as BaseDocs
  const m = entriesOf(mine), t = entriesOf(target)
  const pick = new Map<string, Doc>()
  const extra: Entry[] = []
  for (const [key, e] of t) if (!removedSync.has(key)) pick.set(key, e.doc)
  for (const [key, e] of m) {
    const there = t.get(key)
    if (!there) { pick.set(key, e.doc); continue }
    const c = choices[key] ?? 'overwrite'
    if (c === 'skip') continue
    if (c === 'both' && (e.kind === 'note' || e.kind === 'feature')) { extra.push({ ...e, doc: '_id' in e.doc ? { ...e.doc, _id: newId() } : { ...e.doc, id: newId() } }); continue }
    pick.set(key, e.doc)
  }
  // 按目标的顺序排，本战役新加的跟在后面
  const order = [...t.keys(), ...[...m.keys()].filter((k) => !t.has(k))].filter((k) => pick.has(k))
  const entries: Entry[] = order.map((k) => ({ ...(m.get(k) ?? t.get(k))!, doc: pick.get(k)! })).concat(extra)
  const pickedScene = entries.find((e) => e.kind === 'scene')!.doc
  // 合入另一张图时，必须沿用目标的场景和楼层编号。
  const foreign = mine.scene._id !== target.scene._id
  const levels = Array.isArray(target.scene.levels) ? target.scene.levels.filter(isObject) : []
  const scene = foreign ? {...pickedScene,_id:target.scene._id,levels:target.scene.levels,flags:target.scene.flags} : pickedScene
  const layers = entries.filter((e) => e.kind === 'layer').map((e) => {
    const lid = e.key.slice('layer:'.length)
    const owner = foreign ? {scene:target.scene._id,...(e.doc.level && levels.length===1 ? {level:idOf(levels[0])} : {})} : {}
    return { ...e.doc, ...owner, data: { ...(isObject(e.doc.data) ? e.doc.data : {}), features: entries.filter((x) => x.kind === 'feature' && x.layer === lid).map((x) => x.doc) } }
  })
  // 来源记录：合入另一张图时，挂在这张图上的用途改挂目标图（楼层只有一层时挂到那层）
  const sources = entries.filter((e) => e.kind === 'source').map((e) => (foreign ? { ...e.doc, uses: (Array.isArray(e.doc.uses) ? e.doc.uses as Doc[] : []).map((u) => (u.scene === mine.scene._id ? { ...u, scene: target.scene._id, ...(u.level && levels.length === 1 ? { level: idOf(levels[0]) } : {}) } : u)) } : e.doc))
  return clone({ scene, layers, notes: entries.filter((e) => e.kind === 'note').map((e) => e.doc), nfolders: entries.filter((e) => e.kind === 'nfolder').map((e) => e.doc), sources }) as BaseDocs
}
