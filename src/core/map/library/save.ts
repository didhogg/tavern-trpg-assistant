// 存到地图库（P8-3 3B，设计 §5.4 M4 / D12，整集同款清单）：纯函数，算「哪些书架图可以更新」「每张存成什么」，不读库、不写库。
//   一张战役地图存到书架只有三种：更新（书架那张追加一份，界面只显示最新）、另存为新地图、跳过。
//   查重只列候选，绝不静默更新：候选 = 同来源（作者地图身份相同）优先，其次目标集里同名；认不出来源就只看同名，不拿名字冒充同源。
//   默认不带队伍位置和运行记录（它们不在一张图的条目里，本来就不会进来）；「绘制与要素」「地图笔记」由调用方先用 trimDocs 勾掉。
import { withoutPlayState } from '../explored'
import { renumberInstances } from '../content/ownership'
import { isObject } from '../../saves/state'
import { MAP_FLAG } from '../data'
import type { BaseDocs, Doc } from '../overlay'
import { notePairs, rekeyRefs, rekeySceneIds, type KeyPair } from '../feature-keys'
import { clonePlain, instantiateDocs } from './docs'
import { planNotes } from './note-batch'
import { uniqueName } from './place'

const flagsOf = (scene: Doc): Doc => (isObject(scene.flags) && isObject(scene.flags[MAP_FLAG]) ? scene.flags[MAP_FLAG] as Doc : {})

/** 一张图的「作者地图身份」（场景 flags 里的库图标记，【库】导入时写的）；没有 = null。 */
export function sourceKeyOf(scene: Doc): string | null {
  const m = flagsOf(scene).libraryMap
  if (!isObject(m) || typeof m.set !== 'string' || typeof m.prop !== 'string' || typeof m.corpus !== 'string' || typeof m.map !== 'string') return null
  return [m.set, m.prop, m.corpus.toLowerCase(), m.map].join('|')
}

/** 书架上一张图现在（最新一份）的样子，查重和更新时保持摆放用。 */
export interface ShelfEntry { map: string; name: string; atlas: string | null; /** 在集里的哪个文件夹（不给 = 直接在集下）。 */ folder?: string; parent: string | null; sort: unknown; updatedAt: number; sourceKey: string | null }
export interface SaveCandidate { map: string; name: string; updatedAt: number; reason: 'source' | 'name' }

/** 这张图在目标地图集里能更新哪些书架图：同来源的排前面（任何集里都算），再是目标集里同名的。按更新时间新的在前。 */
export function candidatesOf(scene: Doc, shelf: readonly ShelfEntry[], atlas: string | null): SaveCandidate[] {
  const key = sourceKeyOf(scene)
  const name = String(scene.name ?? '').trim()
  const bySource = key ? shelf.filter((e) => e.sourceKey === key) : []
  const byName = shelf.filter((e) => e.atlas === atlas && e.name.trim() === name && !bySource.includes(e))
  const row = (e: ShelfEntry, reason: SaveCandidate['reason']): SaveCandidate => ({ map: e.map, name: e.name, updatedAt: e.updatedAt, reason })
  const recent = (a: ShelfEntry, b: ShelfEntry) => b.updatedAt - a.updatedAt
  return [...bySource.sort(recent).map((e) => row(e, 'source')), ...byName.sort(recent).map((e) => row(e, 'name'))]
}

export type SaveDecision = { kind: 'update'; target: string } | { kind: 'new'; name?: string } | { kind: 'skip' }
export interface SaveRow { scene: string; name: string; candidates: SaveCandidate[]; decision: SaveDecision }
export interface SaveItem { scene: string; docs: BaseDocs }

/** 每张图的候选和默认选法：有候选 = 更新第一个候选；没有 = 新增。alwaysNew（删存档前留库）：重复的一律另存，不更新书架里已有的。 */
export function planSave(items: readonly SaveItem[], shelf: readonly ShelfEntry[], atlas: string | null, alwaysNew = false): SaveRow[] {
  return items.map((it) => {
    const candidates = candidatesOf(it.docs.scene, shelf, atlas)
    const first = candidates[0]
    return { scene: it.scene, name: String(it.docs.scene.name ?? ''), candidates, decision: !alwaysNew && first ? { kind: 'update', target: first.map } : { kind: 'new' } }
  })
}

/** 一项要写进地图库的内容：map = 书架图编号（新增 = 新编号）。 */
export interface SaveEntry { map: string; kind: 'new' | 'update'; from: string; docs: BaseDocs }

/**
 * 按选定的做法生成要写的内容。新增：整份换新编号放进目标集，批里的父子关系换成新书架编号（上级没存 = 放集顶层），同级同名自动「名（2）」；
 * 更新：整份换新编号、场景编号用被更新那张的，摆放（所属集、上级、排序）和书架里的名字保持书架现在的样子，只换内容。
 * folderOf = 每张新增的图放在集里的哪个分组（不给 / 没有 = 直接在集下）。
 * newId 可以给确定的序列（删存档前留库：重试时同一批内容得到同一批编号，库里不会多出重复的）。
 */
export function buildSave(items: readonly SaveItem[], rows: readonly SaveRow[], shelf: readonly ShelfEntry[], atlasOf: string | ((scene: string) => string), newId: () => string, folderOf?: (scene: string) => string | undefined): SaveEntry[] {
  const by = new Map(items.map((i) => [i.scene, i]))
  const chosen = rows.filter((r) => r.decision.kind !== 'skip' && by.has(r.scene))
  // 战役图编号 → 它在书架上的编号（更新 = 被更新那张，新增 = 新编号），批里的子图靠它找上级
  const baseOf = new Map(chosen.map((r) => [r.scene, r.decision.kind === 'update' ? r.decision.target : newId()]))
  // 同一批里已经起好的名字；书架上已有的名字查重时跳过「就是这一张自己」（同一批内容重试 = 同样的编号，名字不能因为上次已经存进去了就变成（2））
  const inBatch = new Map<string, Set<string>>()
  const key = (a: string | null, p: string | null): string => `${a ?? ''}|${p ?? ''}`
  const namesAt = (a: string | null, p: string | null, self: string): Set<string> => new Set([...shelf.filter((e) => e.map !== self && key(e.atlas, e.parent) === key(a, p)).map((e) => e.name.trim()), ...(inBatch.get(key(a, p)) ?? [])])
  // 图和图之间的入口、传送点、关联：这一批里的跟着换成书架编号
  const pairs: KeyPair[] = [...baseOf].map(([a, b]) => [`scene:${a}`, `scene:${b}`])
  // 几张图都带着的同一篇笔记、同一个文件夹：存进去也用同一个编号，以后一起放出来才认得出是一份
  const presets = planNotes(chosen.map((r) => by.get(r.scene)!.docs), newId).presets
  const renumbered = renumberInstances(chosen.map((r) => ({ scene: String(by.get(r.scene)!.docs.scene._id), sources: by.get(r.scene)!.docs.sources })), newId)
  return chosen.map((r, n) => {
    const atlas = typeof atlasOf === 'function' ? atlasOf(r.scene) : atlasOf // 给函数 = 每张图各自的地图集（按包里原来的地图集放入）
    const it = by.get(r.scene)!
    const map = baseOf.get(r.scene)!
    const made = instantiateDocs(clonePlain({ ...it.docs, sources: renumbered[n]! }) as BaseDocs, newId, { sceneId: map, preset: presets[n] })
    const copy = rekeyRefs(made, [...pairs, ...notePairs(it.docs, made)])
    const docs = { ...copy, scene: withoutPlayState(rekeySceneIds(copy.scene, baseOf)) }
    const { parent: _old, ...pf } = flagsOf(docs.scene)
    const flags = isObject(docs.scene.flags) ? docs.scene.flags : {}
    if (r.decision.kind === 'update') {
      const was = shelf.find((e) => e.map === map)
      const scene = { ...docs.scene, ...(was ? { name: was.name, folder: was.folder ?? was.atlas, sort: was.sort } : {}), flags: { ...flags, [MAP_FLAG]: { ...pf, ...(was?.parent ? { parent: was.parent } : {}) } } }
      return { map, kind: 'update' as const, from: r.scene, docs: { ...docs, scene } }
    }
    const oldParent = flagsOf(it.docs.scene).parent
    const parent = typeof oldParent === 'string' && baseOf.has(oldParent) ? baseOf.get(oldParent)! : null
    const name = uniqueName(((r.decision.kind === 'new' ? r.decision.name : undefined) ?? String(docs.scene.name ?? '')).trim() || '新地图', namesAt(atlas, parent, map))
    inBatch.set(key(atlas, parent), (inBatch.get(key(atlas, parent)) ?? new Set<string>()).add(name))
    const scene = { ...docs.scene, name, folder: folderOf?.(r.scene) ?? atlas, flags: { ...flags, [MAP_FLAG]: { ...pf, ...(parent ? { parent } : {}) } } }
    return { map, kind: 'new' as const, from: r.scene, docs: { ...docs, scene } }
  })
}

/**
 * 分组跟着存（规划 §4.11）：这几张图原来在地图集里的哪一级文件夹，书架的目标集里照样有一级；集里同一级已有同名的就沿用，不重复建。
 * scenes = 要新增的图（带原来的 folder）；from = 原来的场景文件夹；shelf = 书架现有的场景文件夹。最顶层那个是地图集，由 atlasOf 定。
 */
export function planGroups(scenes: ReadonlyArray<{ scene: string; folder: unknown }>, from: readonly Doc[], atlasOf: (scene: string) => string, shelf: ReadonlyArray<{ _id: string; name: string; folder?: string | null }>, newId: () => string): { folders: Doc[]; of: Map<string, string> } {
  const byId = new Map(from.filter((f) => f.type === 'Scene').map((f) => [String(f._id ?? ''), f]))
  const made = new Map<string, string>(), folders: Doc[] = [], of = new Map<string, string>()
  for (const s of scenes) {
    const chain: Doc[] = []
    for (let f = byId.get(String(s.folder ?? '')); f && typeof f.folder === 'string' && byId.has(f.folder) && !chain.includes(f); f = byId.get(f.folder)) chain.unshift(f)
    let up = atlasOf(s.scene)
    for (const f of chain) {
      const key = `${up}|${String(f._id)}`, name = String(f.name ?? '').trim()
      let id = made.get(key) ?? shelf.find((x) => (x.folder ?? null) === up && x.name.trim() === name)?._id
      if (!id) { id = newId(); folders.push({ ...clonePlain(f), _id: id, folder: up }) }
      made.set(key, id)
      up = id
    }
    if (chain.length) of.set(s.scene, up)
  }
  return { folders, of }
}

/** 确定的编号序列（官方 16 位字母数字格式）：同一个种子 + 同样的调用顺序 = 同样的编号，重试时同一批内容得到同一批编号，库里不会多出重复的。 */
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
export function seededIds(seed: string): () => string {
  let n = 0
  return () => {
    n++
    let out = ''
    for (let i = 0; i < 16; i++) {
      let h = 2166136261
      for (const ch of `${seed}#${n}#${i}`) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) }
      out += ALPHABET[(h >>> 0) % 62]
    }
    return out
  }
}
