// 地图 store 的 [在哪几层区域里] 段（单元 2 指令 §2.1）：放着笔记的东西各在哪几块区域里，给左栏【笔记】排行用。
//   区域和右栏「所在」取同一份（regionsOn）；怎么套不一样：这里一块区域只有一个上级。要哪张图才读哪张、算哪张；一批不超过 8 毫秒就让出去，算的时候界面照样能点。只在 useMapStore 的 setup 里调用一次。
import { shallowRef, triggerRef, type ComputedRef } from 'vue'
import type { SceneData } from '../core/map/data'
import type { MapLayer } from '../core/map/layers'
import { areaPathOf } from '../core/map/relations'
import { parseKey, type HolderRef } from '../core/map/refs'
import { sceneRectOf, sceneTilesOf } from '../core/map/scene-frame'
import { centerOf } from '../core/map/tile-edit'

type Row = Record<string, unknown>
const isObject = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const num = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? v : 0)

export interface MapPlacesDeps {
  byId: ComputedRef<ReadonlyMap<string, SceneData>>
  featureAt: (key: string) => { layer: MapLayer; feature: { id: string } } | null | undefined
  pointOn: (key: string) => { x: number; y: number } | null
  regionsOn: (scene: string, level?: string | null) => MapLayer[]
  ensureSources: (scene: string) => Promise<void>
}
const BUDGET = 8
const breath = (): Promise<void> => new Promise((r) => { if (typeof requestAnimationFrame === 'function' && document.visibilityState === 'visible') requestAnimationFrame(() => setTimeout(r, 0)); else setTimeout(r, 0) })

/** 地图里一件嵌入物（图块、图钉、手画、墙）的位置，场景像素；不在了 = null。 */
export function embeddedPoint(scene: SceneData | undefined, field: string, id: string): { x: number; y: number } | null {
  const row = scene && Array.isArray((scene as Row)[field]) ? ((scene as Row)[field] as unknown[]).find((x) => isObject(x) && x._id === id) as Row | undefined : undefined
  if (!scene || !row) return null
  if (field === 'tiles') { const t = sceneTilesOf(scene as never).find((x) => x.id === id); if (!t) return null; const [x, y] = centerOf(t); return { x, y } }
  const at = sceneRectOf(scene as never)
  if (Array.isArray(row.c)) return { x: (num(row.c[0]) + num(row.c[2])) / 2 - at.x, y: (num(row.c[1]) + num(row.c[3])) / 2 - at.y }
  const s = isObject(row.shape) ? row.shape : {}
  return { x: num(row.x) + num(s.width) / 2 - at.x, y: num(row.y) + num(s.height) / 2 - at.y }
}

export function useMapPlaces(d: MapPlacesDeps) {
  /** 东西 → 在哪几层里。from = 照什么算的：那张图的区域、它自己。哪样变了就重算。 */
  const paths = shallowRef(new Map<string, { regions: MapLayer[]; from: unknown; x: number; y: number; path: string[] }>())
  const sceneOf = (h: HolderRef): string | null => (h.kind === 'embedded' ? h.scene : h.kind === 'feature' ? d.featureAt(`${h.layer}/${h.feature}`)?.layer.scene ?? null : null)
  /** 照什么算：区域那组图层、它自己这一条、位置。 */
  function basis(key: string): { regions: MapLayer[]; from: unknown; at: { x: number; y: number } | null; self?: string } | null {
    const h = parseKey(key) as HolderRef | null
    if (h?.kind === 'feature') {
      const k = `${h.layer}/${h.feature}`, hit = d.featureAt(k)
      return hit ? { regions: d.regionsOn(hit.layer.scene, hit.layer.level ?? null), from: hit.feature, at: d.pointOn(k), ...(hit.layer.spatial?.chain ? { self: k } : {}) } : null
    }
    if (h?.kind !== 'embedded') return null
    const s = d.byId.value.get(h.scene)
    return s ? { regions: d.regionsOn(h.scene), from: null, at: embeddedPoint(s, h.field, h.id) } : null
  }
  /** 大的在外；没算过 = null。算过、但照的东西变了：先交旧的，等下一次算完换新。 */
  const areaPath = (key: string): string[] | null => paths.value.get(key)?.path ?? null

  let queue: Promise<void> = Promise.resolve(), turn = 0
  const loaded = new Set<string>()
  /** 算这张图上这些东西各在哪几层里。没读进来的图层先读。交回用时（毫秒）：读图层、算、最长的一批。 */
  function askAreas(scene: string, keys: readonly string[]): Promise<{ read: number; work: number; longest: number; done: number }> {
    const mine = turn, run = async (): Promise<{ read: number; work: number; longest: number; done: number }> => {
      const out = { read: 0, work: 0, longest: 0, done: 0 }, t0 = performance.now()
      if (mine !== turn) return out
      if (!loaded.has(scene)) { await d.ensureSources(scene); loaded.add(scene) }
      out.read = performance.now() - t0
      let start = performance.now(), dirty = false
      const rest = (): void => { const n = performance.now() - start; out.work += n; out.longest = Math.max(out.longest, n) }
      for (const key of keys) {
        if (mine !== turn) return out
        const b = basis(key)
        if (!b) continue
        const x = b.at?.x ?? NaN, y = b.at?.y ?? NaN, old = paths.value.get(key)
        if (!old || old.regions !== b.regions || old.from !== b.from || !Object.is(old.x, x) || !Object.is(old.y, y)) {
          paths.value.set(key, { regions: b.regions, from: b.from, x, y, path: b.at && b.regions.length ? areaPathOf(b.regions, b.at, b.self) : [] }); dirty = true; out.done++
        }
        if (performance.now() - start > BUDGET) { rest(); await breath(); start = performance.now() }
      }
      rest()
      if (dirty) triggerRef(paths)
      return out
    }
    const p = queue.then(run, run)
    queue = p.then(() => undefined, () => undefined)
    return p
  }
  /** 换了战役、换了存档：没算完的都不要了。 */
  function dropAreas(): void { turn++; loaded.clear(); paths.value = new Map() }
  return { areaPath, askAreas, dropAreas, holderScene: sceneOf }
}
