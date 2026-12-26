// 【库】地图的读取与导入编排（P8-3 2B）：只调 map store 已有的库接口（libraryCorpusMaps / librarySetMaps / libraryMapUses / libraryLocation）
//   和 2A 同一条导入管线（analyzeFrom → buildPlan → validatePlan → placePlan）。不取图、不新建数据格式；这里不画界面。
import { NOTES_ONLY } from '../../core/map/book-cut'
import { listingOf, type CorpusOutcome, type MapListing, type MapRow } from '../../library/map-view'
import type { LibraryMapRef } from '../../library/maps'
import { uniqueMapNames } from '../../core/map/content/plan-edit'
import type { useMapStore } from '../../stores/map'
import { useCampaignStore } from '../../stores/campaign'
import { useAppStore } from '../../stores/app'

type MapStore = ReturnType<typeof useMapStore>
export interface Reader { set: string; prop: string; id: string; name: string }
const isCorpus = (prop: string): prop is 'adventure' | 'book' => prop === 'adventure' || prop === 'book'

/** 一个包里的各本（阅读器条目）逐本取地图目录；每取完一本交一次中间结果（药丸计数、列表边取边显）。 */
export async function loadPackListing(map: MapStore, readers: readonly Reader[], onPart: (l: MapListing) => void, alive: () => boolean): Promise<MapListing> {
  const list = readers.filter((r) => isCorpus(r.prop))
  const outcomes: CorpusOutcome[] = []
  let last = listingOf(outcomes, list.length)
  for (const r of list) {
    if (!alive()) return last
    const state = await map.libraryCorpusMaps(r.set, r.prop as 'adventure' | 'book', r.id)
    outcomes.push({ prop: r.prop as 'adventure' | 'book', corpus: r.id, name: r.name, state })
    last = listingOf(outcomes, list.length)
    onPart(last)
  }
  return last
}

/** 一整套资料已装的全部书 / 冒险（全局搜索 / 页签④ 用；已算过的读后端版本缓存，没算过的算一次并记下）。官方包和这套资料对应的自制包一起列，格式正确的地图数据不分来源都读得出来。 */
export async function loadSetListing(map: MapStore, set: string | readonly string[]): Promise<MapListing> {
  const parts = await Promise.all((Array.isArray(set) ? set : [set]).map((id) => map.librarySetMaps(id).catch((e: unknown) => [{ prop: 'book' as const, corpus: '*', result: { state: 'failed' as const, message: e instanceof Error ? e.message : String(e), maps: [] as [] } }])))
  return listingOf(parts.flat().map((g) => ({ prop: g.prop, corpus: g.corpus, name: g.result.state === 'ok' || g.result.state === 'no-maps' ? g.result.head.name : g.corpus, state: g.result })))
}

/** 一批行的使用状态：按存档里记着的身份查，只查当前战役与已读进来的书架（范围由后端 usesScope 写明）；原图是否已缓存分开报。 */
export async function rowStatuses(map: MapStore, rows: readonly MapRow[]): Promise<Record<string, { uses: Array<{ where: 'campaign' | 'library-draft' | 'shelf' }>; cached: boolean }>> {
  const content = useAppStore().svc().mapContent
  const out: Record<string, { uses: Array<{ where: 'campaign' | 'library-draft' | 'shelf' }>; cached: boolean }> = {}
  for (const r of rows) {
    const uses = (await map.libraryMapUses(r.map.ref)).uses
    const cached = r.map.urls[0] && content ? await content.linkedCached(r.map.urls[0]) : false
    out[r.key] = { uses, cached }
  }
  return out
}

export const NOT_GIVEN = '这一版资料里没有给出这张图，这次没导入'
/** 能不能把库里的图导进当前战役（不能 = 原因；按钮灰禁并写这句，不隐藏）。 */
export function importBlocker(): string | null {
  const camp = useCampaignStore()
  if (!camp.workspace) return '请先打开一个战役后再导入地图'
  if (camp.readOnly) return '当前窗口为只读状态，不能导入地图'
  return null
}

/** 要导入的一批：同一本里的若干张图（身份用目录里的 ref.map，含玩家版）。 */
export interface MapPick { set: string; prop: 'adventure' | 'book'; corpus: string; corpusName: string; maps: string[]; /** 整本导：只补缺的图，书的全部正文进笔记。 */ whole?: boolean }
export interface ImportTarget { atlas: { id: string } | { name: string }; parent: string | null }
export interface ImportOutcome {
  /** 落地的图（含并进主图的玩家版）张数。 */
  landed: number
  /** 没能导入的图（作者这一版没给出 / 本批读取失败）。 */
  failed: Array<{ pick: MapPick; map: string; reason: string }>
  firstScene: string | null
  atlasId: string | null
  problems: string[]
  /** 新放进来的笔记篇数、新图里存下的墙和灯。 */
  notes: number
  /** 新放进战役的图（玩家版并在主图上，不另算）。 */
  scenes: number
  walls: number
  lights: number
}

/**
 * 导入：逐本走 libraryLocation → analyzeFrom → buildPlan → validatePlan → placePlan，一本一次落地（后端一次确认的同一条管线）。
 * 第一本新建地图集（名字由调用方给），之后的本落到这个集里，不重复建集。出错（读不到资料、计划不合法）= 这一本整批记为失败，不留半成品；
 * 已落地的本不回退，调用方按 failed 重试时只传没成功的。
 */
export async function importPicks(map: MapStore, picks: readonly MapPick[], target: ImportTarget, signal?: AbortSignal): Promise<ImportOutcome> {
  const out: ImportOutcome = { landed: 0, failed: [], firstScene: null, atlasId: 'id' in target.atlas ? target.atlas.id : null, problems: [], notes: 0, scenes: 0, walls: 0, lights: 0 }
  /** 一批图（maps = null：整本的图；只要笔记 = [NOTES_ONLY]）走一遍导入管线。asked = 这次要看有没有给出来的图。 */
  async function one(pick: MapPick, maps: string[] | undefined, asked: readonly string[]): Promise<void> {
    const atlas = out.atlasId ? { id: out.atlasId } : target.atlas
    const a = await map.analyzeFrom(map.libraryLocation(pick.set, pick.prop, pick.corpus, maps), undefined, signal).catch((e: unknown) => e as Error)
    if (a instanceof Error) {
      if (signal?.aborted) throw a
      for (const m of asked.length ? asked : ['']) out.failed.push({ pick, map: m, reason: a.message })
      return
    }
    try {
      // 落点同一集同一上级下同名的自动改成「名（2）」（设计 §5.4 M3，和页签③ 同一条规则）
      const notesOnly = maps?.[0] === NOTES_ONLY
      const plan = notesOnly || (pick.whole && a.book && !Object.keys(a.vtt).length) ? { atlases: [], maps: [], levels: [], puts: [] } : uniqueMapNames(map.buildPlan(a, { mode: 'new', atlas, parent: target.parent, name: '' }), map.mapView)
      const bad = map.validatePlan(a, plan)
      if (bad.length) throw new Error(bad.join('；'))
      const placed = await map.placePlan(a, plan, { open: false, ...(signal ? { signal } : {}) })
      const got = new Set(Object.values(a.vtt).flatMap((v) => v.scenes.map((s) => s.library?.map)).filter((x): x is string => !!x))
      for (const m of asked) if (!got.has(m)) out.failed.push({ pick, map: m, reason: NOT_GIVEN })
      out.landed += asked.filter((m) => got.has(m)).length
      out.firstScene ??= placed.first
      out.atlasId ??= Object.values(placed.atlases)[0] ?? null
      out.notes += placed.notes ?? 0
      out.scenes += Object.keys(placed.maps ?? {}).length
      for (const id of Object.values(placed.maps ?? {})) { const s = map.scenes?.find((x) => x._id === id) as { walls?: unknown[]; lights?: unknown[] } | undefined; out.walls += s?.walls?.length ?? 0; out.lights += s?.lights?.length ?? 0 }
      out.problems.push(...placed.problems, ...(a.problems ?? []))
    } catch (e) {
      await map.discardAnalysis(a)
      for (const m of asked.length ? asked : ['']) out.failed.push({ pick, map: m, reason: e instanceof Error ? e.message : String(e) })
    }
  }
  for (const pick of picks) {
    signal?.throwIfAborted()
    if (!pick.whole) { await one(pick, pick.maps, pick.maps); continue }
    const here = await map.bookHere(pick.set, pick.prop, pick.corpus), outline = await map.libraryBookOutline(pick.set, pick.prop, pick.corpus)
    // 载具平面图不在书目里，也算这本书的图
    const all = [...new Set([...pick.maps, ...outline.vehicles])], missing = all.filter((m) => !here.maps.has(m))
    // 一张都还没有 = 整本一次（连书目外跟着书的图）；有过一部分 = 只补缺的图，再补缺的笔记
    if (missing.length && missing.length === all.length) { await one(pick, undefined, missing); continue }
    if (outline.lost) out.problems.push('载具平面图这次没取到，联网后再导一次会补')
    // 补的图进这本书原来在的地图集（选了现成的集照选的放），和一次导成的一样
    if ('name' in target.atlas && !out.atlasId) out.atlasId = map.bookAtlas(pick.set, pick.prop, pick.corpus)
    // 分两步写（补图、补笔记）：后一步没成，前一步一起退回，什么都不留
    const back = missing.length ? map.beforeImport() : null, had = { ...out, failed: out.failed.length }
    if (missing.length) await one(pick, missing, missing)
    if (missing.length) await map.linkBookMaps(pick.set, pick.prop, pick.corpus, outline.under, new Set(missing))
    const before = out.failed.length
    try { await one(pick, [NOTES_ONLY], []) } catch (e) { back?.rollback(); throw e }
    if (back && out.failed.length > before) { back.rollback(); Object.assign(out, { landed: had.landed, scenes: had.scenes, notes: had.notes, walls: had.walls, lights: had.lights, firstScene: had.firstScene, atlasId: had.atlasId }) }
    if (here.noWalls.length) {
      const got = await map.refillWalls(pick.set, pick.prop, pick.corpus, here.noWalls, signal).catch((e: unknown) => { if (signal?.aborted) throw e; out.problems.push(`墙和灯这次没补上：${e instanceof Error ? e.message : String(e)}`); return null })
      if (got?.filled) out.problems.push(`补上了 ${got.filled} 张图的墙和灯`)
      if (got?.left) out.problems.push(`还有 ${got.left} 张图的墙和灯没取到，联网后再导一次会补`)
    }
  }
  return out
}

export type { LibraryMapRef }
