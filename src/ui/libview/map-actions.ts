// 【库】地图的读取与导入编排（P8-3 2B）：只调 map store 已有的库接口（libraryCorpusMaps / librarySetMaps / libraryMapUses / libraryLocation）
//   导入交给 map.placeBook。不取图、不新建数据格式；这里不画界面。
import { listingOf, type CorpusOutcome, type MapListing, type MapRow } from '../../library/map-view'
import type { LibraryMapRef } from '../../library/maps'
import { sameBook, type Book } from '../../core/map/book-origin'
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
/** 勾选 → 要导入的几本。whole = 用户在「全部章节、没有搜索」下点了全选的那几本（之后没再去掉过哪张、哪份玩家版）：就是要整本，不按勾了几张去猜。 */
export function picksOf(rows: readonly MapRow[], picked: ReadonlySet<string>, withPlayer: Readonly<Record<string, boolean>>, whole: ReadonlySet<string>, only?: ImportOutcome['failed']): MapPick[] {
  const out = new Map<string, MapPick>()
  for (const r of rows) {
    if (!picked.has(r.key)) continue
    const ref = r.map.ref, k = bookKey(ref), all = whole.has(k)
    // 整本再来一次只补缺的，所以重试也照整本；点名的只重试没成功的那几张
    const maps = [ref.map, ...(all || withPlayer[r.key] !== false ? r.players.map((p) => p.ref.map) : [])].filter((m) => all || !only || only.some((f) => sameBook(f.pick, ref) && f.map === m))
    if (!maps.length) continue
    const got = out.get(k) ?? { set: ref.set, prop: ref.prop, corpus: ref.corpus, corpusName: r.corpusName, maps: [], ...(all ? { whole: true } : {}) }
    got.maps.push(...maps)
    out.set(k, got)
  }
  return [...out.values()]
}
/** 哪本书 = 哪套资料、哪种、哪个编号（中文版、英文版是两本）。 */
export const bookKey = (b: Book): string => `${b.set}|${b.prop}:${b.corpus}`
export interface ImportTarget { atlas: { id: string } | { name: string }; parent: string | null; /** 和现有的图重复时怎么办。 */ again?: 'copy' | 'overwrite'; auto?: boolean }
export interface ImportOutcome {
  /** 存档有没有变（没变就没有可撤销的）。 */
  changed: boolean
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
 * 导入：这里只传「要哪些、放哪儿」，一本一次交给 map.placeBook（stores/map-book.ts：整本、点名几张、再导补缺、补墙是同一条）。
 * 第一本新建地图集（名字由调用方给），之后的本落到这个集里，不重复建集。出错 = 这一本整批记为失败，不留半成品；
 * 已落地的本不回退，调用方按 failed 重试时只传没成功的。
 */
export async function importPicks(map: MapStore, picks: readonly MapPick[], target: ImportTarget, signal?: AbortSignal): Promise<ImportOutcome> {
  const out: ImportOutcome = { changed: false, landed: 0, failed: [], firstScene: null, atlasId: 'id' in target.atlas ? target.atlas.id : null, problems: [], notes: 0, scenes: 0, walls: 0, lights: 0 }
  const since: unknown = JSON.parse(JSON.stringify(map.wholeMap ?? null))
  for (const pick of picks) {
    signal?.throwIfAborted()
    try {
      const got = await map.placeBook({ set: pick.set, prop: pick.prop, corpus: pick.corpus, maps: pick.maps, ...(pick.whole ? { whole: true } : {}), ...(target.again ? { again: target.again } : {}), ...(target.auto ? { auto: true } : {}), since }, { atlas: out.atlasId ? { id: out.atlasId } : target.atlas, parent: target.parent }, signal)
      out.changed ||= got.changed
      out.landed += got.landed.length
      out.failed.push(...got.missing.map((m) => ({ pick, map: m, reason: NOT_GIVEN })))
      out.firstScene ??= got.first
      out.atlasId ??= got.atlas
      out.notes += got.notes
      out.scenes += got.scenes.length
      for (const id of got.scenes) { const s = map.scenes?.find((x) => x._id === id) as { walls?: unknown[]; lights?: unknown[] } | undefined; out.walls += s?.walls?.length ?? 0; out.lights += s?.lights?.length ?? 0 }
      out.problems.push(...got.problems)
    } catch (e) {
      if (signal?.aborted) throw e
      for (const m of pick.maps.length ? pick.maps : ['']) out.failed.push({ pick, map: m, reason: e instanceof Error ? e.message : String(e) })
    }
  }
  return out
}

export type { LibraryMapRef }
