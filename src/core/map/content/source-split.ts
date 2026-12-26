// 独立落点（P8-5D 步骤1，规划裁决 12-21）：同一份来源挂在好几个落点（图 / 层）上时，对原对象的修改（edits）是整份来源共用的——
//   在 A 图改了位置，B 图也跟着变。5D 要求不同独立落点各改各的：写任何一个独立对象之前先查这一处落点是不是和别处共用同一项，
//   是就把这一处落点分离成独立的来源副本（原件、文件按哈希共享，不复制字节），修改只写在副本上。
//   做法全是现成的：编号前缀换写（level-move.ts 的 rewrite，搬层级、搬用途用的同一套），来源记录整条克隆（library/docs.ts 放入本战役用的同一种做法）。
//   纯函数：交回新的地图块和「一步历史」的原样；分离和紧跟着的那次修改合成一步（stores/map.ts 组成 group），撤销换回原来的用途、去掉副本、编号换回去。
import { layerPrefix, rewrite } from '../level-move'
import { remapBackup, useKeyOf, type SourceDoc } from '../sources/records'
import type { SourceUse } from '../sources/types'
import type { DrawStep } from '../draw-history'
import { mapGeometry } from '../layers'
import type { Geometry, Position } from 'geojson'
import { DELETED, parseEditKey } from '../sources/records'

type Doc = Record<string, unknown>
const isObject = (v: unknown): v is Doc => !!v && typeof v === 'object' && !Array.isArray(v)
const clone = <T>(v: T): T => structuredClone(v)

/** 一项数据（来源里的一个子层）的身份事实：FVTT 场景的内嵌集合带 parent（原场景编号），场景本身没有 parent。 */
export interface ItemFacts { parent?: string; kind?: string }

/**
 * 这一处用途会不会把这一项画出来（views.ts sourceViews 用的同一条规则）：
 * 写了 part（FVTT 一份来源挂好几张图）的用途只出自己场景名下的内嵌集合；没写 part（旧导入）= 全出。
 */
export function usesShowItem(use: Pick<SourceUse, 'part'>, item: ItemFacts): boolean {
  if (!use.part) return true
  if (typeof item.parent === 'string' && item.parent !== use.part) return false
  if (item.parent === undefined && item.kind === 'Scene') return false
  return true
}

/** 来源修改（edits）里的子层键（FVTT 场景内嵌集合形如「原场景编号/notes」）归不归这一处用途；与 usesShowItem 同一规则。 */
export function useShowsEditItem(use: Pick<SourceUse, 'part'>, item: string): boolean {
  if (!use.part) return true
  const slash = item.indexOf('/')
  return usesShowItem(use, slash > 0 ? { parent: item.slice(0, slash) } : {})
}

const listOf = (raw: unknown): Doc[] => (isObject(raw) && Array.isArray(raw.sources) ? raw.sources.filter(isObject) : [])
const docsOf = (raw: unknown): SourceDoc[] => listOf(raw) as unknown as SourceDoc[]
const withList = (raw: unknown, sources: Doc[]): Doc => ({ ...(isObject(raw) ? raw : {}), sources })

/** 这一处用途以外，同一份来源上还有哪些数据用途会画同一项（共用同一格修改的）。 */
export function sharedLandings(raw: unknown, ref: { source: string; use: string }, item: ItemFacts): SourceUse[] {
  const s = listOf(raw).find((x) => x.id === ref.source) as SourceDoc | undefined
  if (!s) return []
  return (s.uses ?? []).filter((u) => u.as === 'data' && useKeyOf(u) !== ref.use && usesShowItem(u, item))
}

export interface SplitResult {
  map: Doc
  /** 图层编号前缀 旧 → 新（含这份来源的依赖文件记录）。 */
  pairs: Array<[string, string]>
  /** 新来源编号（主来源）。 */
  source: string
  /** 一步历史里的「分离」这一件：撤销 = 用途换回、副本去掉、编号换回。 */
  step: DrawStep
}

/**
 * 把一份来源的一处用途分离成独立的来源副本：副本只带这一处用途，克隆当前所有修改、设置和依赖文件记录；原来的记录去掉这一处用途，其余落点不变。
 * 两边的显示都和分离前一模一样（修改格整份克隆，不换算、不丢弃）。工程来源的依赖文件记录（parent）跟着一起分。
 * 原来的记录只剩这一处用途 = 没有共用，不用分，交回 null。
 */
export function splitUse(raw: unknown, ref: { source: string; use: string }, newId: () => string): SplitResult | null {
  const list = listOf(raw)
  const main = list.find((x) => x.id === ref.source) as SourceDoc | undefined
  if (!main) return null
  const recs = [main, ...list.filter((x) => x.parent === main.id)] as SourceDoc[]
  const holding = recs.filter((r) => (r.uses ?? []).some((u) => useKeyOf(u) === ref.use))
  if (!holding.length) return null
  if (!(main.uses ?? []).some((u) => useKeyOf(u) !== ref.use)) return null
  const ids = new Map(holding.map((r) => [r.id, newId()]))
  const pairs: Array<[string, string]> = []
  const clones: SourceDoc[] = []
  const usesBefore: Record<string, SourceUse[]> = {}
  const usesAfter: Record<string, SourceUse[]> = {}
  for (const r of holding) {
    const at = r.uses.find((u) => useKeyOf(u) === ref.use)!
    const id = ids.get(r.id)!
    pairs.push([layerPrefix(r.id, at), layerPrefix(id, at)])
    clones.push({ ...clone(r), id, uses: [remapBackup(clone(at), (x) => ids.get(x))], ...(typeof r.parent === 'string' && ids.has(r.parent) ? { parent: ids.get(r.parent)! } : {}) })
    usesBefore[r.id] = clone(r.uses)
    usesAfter[r.id] = r.uses.filter((u) => useKeyOf(u) !== ref.use)
  }
  const changed = new Set(holding.map((r) => r.id))
  const next = list.flatMap((x): Doc[] => {
    const id = typeof x.id === 'string' ? x.id : ''
    if (!changed.has(id)) return [x]
    const uses = usesAfter[id]!
    return uses.length ? [{ ...x, uses }] : [] // 依赖文件记录一处都不剩 = 跟着去掉（同 file-ops dropUse）
  })
  const droppedBefore = holding.filter((r) => !usesAfter[r.id]!.length).map((r) => clone(r))
  const map = rewrite(withList(raw, [...next, ...(clones as unknown as Doc[])]), pairs) as Doc
  const step: DrawStep = {
    target: { type: 'split', pairs },
    before: { uses: usesBefore, dropped: droppedBefore as unknown as Doc[] },
    after: { uses: usesAfter, clones: clones as unknown as Doc[] },
  }
  return { map, pairs, source: ids.get(main.id)!, step }
}

/** 撤销 / 重做一步「分离」（which = before 换回原来的用途并去掉副本、编号换回；after 再分一次）。 */
export function applySplit(raw: unknown, step: DrawStep, which: 'before' | 'after'): Doc {
  if (step.target.type !== 'split') throw new Error('不是分离这一步')
  const before = step.before as { uses: Record<string, SourceUse[]>; dropped: SourceDoc[] }
  const after = step.after as { uses: Record<string, SourceUse[]>; clones: SourceDoc[] }
  const pairs = step.target.pairs
  const cloneIds = new Set(after.clones.map((c) => c.id))
  if (which === 'before') {
    // 先把编号换回去（写着新前缀的地方换回旧前缀），再整理来源记录：去掉副本、原记录的用途换回、被去光用途的依赖记录放回
    const back = rewrite(raw, pairs.map(([a, b]) => [b, a] as [string, string])) as Doc
    const kept = listOf(back).filter((x) => !cloneIds.has(String(x.id)))
    const present = new Set(kept.map((x) => String(x.id)))
    const restored = kept.map((x) => (before.uses[String(x.id)] ? { ...x, uses: clone(before.uses[String(x.id)]!) } : x))
    return withList(back, [...restored, ...before.dropped.filter((d) => !present.has(d.id)).map((d) => clone(d) as unknown as Doc)])
  }
  const list = listOf(raw)
  const present = new Set(list.map((x) => String(x.id)))
  const updated = list.flatMap((x): Doc[] => {
    const uses = after.uses[String(x.id)]
    if (!uses) return [x]
    return uses.length ? [{ ...x, uses: clone(uses) }] : []
  })
  const withClones = [...updated, ...after.clones.filter((c) => !present.has(c.id)).map((c) => clone(c) as unknown as Doc)]
  return rewrite(withList(raw, withClones), pairs) as Doc
}

/**
 * 写任何独立对象之前先过这一关：这一处落点和别处共用同一项 → 分离（一步历史里带上分离），交回「写之后该用的图层编号」；不共用 = 原样。
 * layerId 是来源图层编号（src.<来源>.<用途>.<子层>）；非来源图层（手画、旧导入）本来就只属于一处，不用分。
 */
export function isolateLayer(raw: unknown, layerId: string, ref: { source: string; use: string; item: string }, facts: ItemFacts, newId: () => string): { map: Doc; layerId: string; split: SplitResult | null } {
  if (!sharedLandings(raw, ref, facts).length) return { map: raw as Doc, layerId, split: null }
  const split = splitUse(raw, ref, newId)
  if (!split) return { map: raw as Doc, layerId, split: null }
  const main = list0(raw, ref.source)
  const at = main?.uses.find((u) => useKeyOf(u) === ref.use)
  const next = at ? layerId.split(layerPrefix(ref.source, at)).join(layerPrefix(split.source, at)) : layerId
  return { map: split.map, layerId: next, split }
}
const list0 = (raw: unknown, id: string): SourceDoc | undefined => listOf(raw).find((x) => x.id === id) as SourceDoc | undefined

/**
 * 空白图第一次放底图、场景尺寸变了（sx、sy 倍）：按原图像素换算的数据（pixelFrame）原件坐标是自动跟着场景缩放的，对它的位置修改记的是场景像素，也要同比例缩放，
 * 不然改过的和没改的会错开。只缩这张图这一处落点的修改：这一项和别的落点共用同一格修改时，先把这一处分离成独立副本再缩（别的落点的显示不动）。
 * framed = 要缩放的项（来源编号 + 子层 → 这一项的身份事实）。只在这个场景从空白变成有底图的那一次调用（之后不是空白，不会再缩，不会重复缩放）。
 * 交回新的地图块和各次分离的编号前缀对照（调用方用来换选中、历史里的编号）。
 */
export function scaleSceneSourceEdits(raw: unknown, scene: string, sx: number, sy: number, framed: ReadonlyMap<string, ItemFacts>, newId: () => string): { map: Doc; pairs: Array<[string, string]> } {
  const pairs: Array<[string, string]> = []
  if (!Number.isFinite(sx) || !Number.isFinite(sy) || (sx === 1 && sy === 1)) return { map: raw as Doc, pairs }
  let map = raw as Doc
  const keyOf = (source: string, item: string): string => `${source}\u0000${item}`
  const fn = (p: Position): Position => [p[0]! * sx, p[1]! * sy, ...p.slice(2)]
  for (const s0 of docsOf(raw)) {
    if (s0.parent) continue
    for (const use of s0.uses.filter((u) => u.as === 'data' && u.scene === scene)) {
      const itemsHere = Object.keys(s0.edits ?? {}).map(parseEditKey).filter((k): k is { item: string; id: string } => !!k && framed.has(keyOf(s0.id, k.item)))
      if (!itemsHere.some((k) => { const e = docsOf(map).find((x) => x.id === s0.id)?.edits?.[JSON.stringify([k.item, k.id])]; return !!e && !e[DELETED] && 'geometry' in e })) continue
      let id = s0.id
      const shared = [...new Set(itemsHere.map((k) => k.item))].some((item) => sharedLandings(map, { source: s0.id, use: useKeyOf(use) }, framed.get(keyOf(s0.id, item))!).length > 0)
      if (shared) { const sp = splitUse(map, { source: s0.id, use: useKeyOf(use) }, newId); if (sp) { map = sp.map; pairs.push(...sp.pairs); id = sp.source } }
      const cur = docsOf(map).find((x) => x.id === id)!
      const edits = { ...(cur.edits ?? {}) }
      for (const k of itemsHere) {
        const ek = JSON.stringify([k.item, k.id])
        const e = edits[ek]
        if (e && !e[DELETED] && isObject(e.geometry)) edits[ek] = { ...e, geometry: mapGeometry(e.geometry as unknown as Geometry, fn) as unknown as Doc }
      }
      map = withList(map, listOf(map).map((x) => (x.id === id ? { ...x, edits } : x)))
    }
  }
  return { map, pairs }
}
