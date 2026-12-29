// 移动与墙门的唯一协调入口（P8-6B §1）。规则在 core/map/ 的纯函数里，写入走 map store 的窄接口，这里只做“谁、什么、一步撤销”。
import { defineStore } from 'pinia'
import { computed } from 'vue'
import { useMapStore } from './map'
import { useToastStore } from './toast'
import { asSeen, onLevel, wallProps, wallSegment } from '../core/map/wall-props'
import { sceneRectOf } from '../core/map/scene-frame'
import { chainWalls, cutOpening, deleteDoor, flipped, moveJoint, presetData, type Opening, type Pt, type Wall, type WallEdit, type WallPreset } from '../core/map/wall-edits'
import { docId } from '../core/map/ids'
import { withItem } from '../core/map/scene-view'
import { DRAWN_KEY, regionCosts, type TerrainArea } from '../core/map/move-cost'
import { areaPolygons } from '../core/map/region-shapes'
import { toScenePx } from '../core/map/base'
import { isFeatureHidden } from '../core/map/layer-draw'

export const useMapMovementStore = defineStore('map-movement', () => {
  const map = useMapStore(), toast = useToastStore()
  const wallById = (id: string): Record<string, unknown> | null => ((map.current as { walls?: Array<Record<string, unknown>> } | null)?.walls ?? []).find((w) => w._id === id) ?? null

  /** 开、关、锁、解锁：一次 = 一步撤销。限知下没公开的暗门当墙，这里也不认它是门。 */
  async function setDoor(id: string, ds: 0 | 1 | 2): Promise<boolean> {
    const wall = wallById(id)
    if (!wall) return false
    const now = wallProps(wall)
    if (!now.door || now.ds === ds || (now.door === 2 && map.local?.sight === 'limited')) return false
    if (map.readOnly) { toast.error('这个窗口只能查看，不能开关门'); return false }
    const mark = map.undoMark()
    try { await map.editWall(id, { ds }) } catch (e) { toast.error(`门没改成：${e instanceof Error ? e.message : String(e)}`); return false }
    map.undoToast(ds === 2 ? '门锁上了' : ds === 1 ? '门开了' : now.ds === 2 ? '门解锁了' : '门关上了', mark)
    return true
  }
  const grid = (): { size: number; distance: number } => { const g = (map.current as { grid?: { size?: number; distance?: number } } | null)?.grid; return { size: g?.size || 100, distance: g?.distance || 5 } }
  const limited = (): boolean => map.local?.sight === 'limited'
  /** 画布坐标和存档坐标差一个留白偏移（scene-frame.ts）：这里进出都换好，别处只认画布坐标。 */
  const shifted = (w: Wall, sign: 1 | -1): Wall => { const f = sceneRectOf(map.current as never); return { ...w, c: [w.c[0]! + sign * f.x, w.c[1]! + sign * f.y, w.c[2]! + sign * f.x, w.c[3]! + sign * f.y] } }
  /** 这一层的墙（画布坐标，别的字段原样）。 */
  const walls = (): Wall[] => ((map.current as { walls?: Wall[] } | null)?.walls ?? []).filter((w) => onLevel(w, map.level?._id) && wallSegment(w)).map((w) => shifted(w, -1))
  /** 挂着笔记或关联的墙：它们不参与自动接回。 */
  function noted(): Set<string> {
    const out = new Set<string>(), scene = map.current?._id
    const scan = (v: unknown): void => {
      if (Array.isArray(v)) { v.forEach(scan); return }
      if (!v || typeof v !== 'object') return
      const r = v as Record<string, unknown>
      if (r.kind === 'embedded' && r.field === 'walls' && r.scene === scene) out.add(String(r.id))
      else Object.values(r).forEach(scan)
    }
    scan([map.wholeMap?.noteLinks, map.wholeMap?.relLinks])
    return out
  }
  /** 一次改动 = 一步撤销，出带撤销的提示条。 */
  async function commit(change: WallEdit, label: string): Promise<boolean> {
    if (map.readOnly) { toast.error('这个窗口只能查看，不能改墙'); return false }
    if (!change.create.length && !change.update.length && !change.remove.length) return false
    const mark = map.undoMark()
    try { await map.applyWallBatch({ create: change.create.map((w) => shifted(w, 1)), update: change.update.map((w) => shifted(w, 1)), remove: change.remove }) } catch (e) { toast.error(`墙没改成：${e instanceof Error ? e.message : String(e)}`); return false }
    map.undoToast(label, mark)
    // “墙”这一类平时不显示：自己画的、改过的这几段留在画面上，不然关掉工具就像没画；别的墙照旧听左栏
    const mine = new Set([...change.create, ...change.update].map((w) => w._id))
    const hidden = map.sceneObjects.items.filter((i) => i.collection === 'walls' && mine.has(i.id) && !i.checked)
    if (hidden.length) map.setHidden(hidden.reduce<string[]>((m, i) => withItem(new Set(m), i, true), [...map.hiddenKeys]))
    return true
  }
  const change = (update: Wall[] = [], create: Wall[] = [], remove: string[] = []): WallEdit => ({ update, create, remove })

  const drawWalls = (points: readonly Pt[], preset: WallPreset): Promise<boolean> => {
    const made = chainWalls(points, preset, grid().distance, docId, (map.levels?.length ?? 0) > 1 ? map.level?._id : undefined)
    return commit(change([], made), made.length > 1 ? `画了 ${made.length} 段墙` : '画了一段墙')
  }
  /** cells = 门窗宽几格。 */
  async function cut(id: string, at: Pt, kind: Opening, cells: number): Promise<boolean> {
    const wall = walls().find((w) => w._id === id)
    if (!wall) return false
    // 限知下没公开的暗门当墙：不说“这里已经是门了”
    if (limited() && wallProps(wall).door === 2) { toast.push('info', '这一段抠不了'); return false }
    const made = cutOpening(wall, at, cells * grid().size, kind, grid().distance, docId)
    if ('error' in made) { toast.push('info', made.error); return false }
    return commit(made, kind === 'window' ? '开了一扇窗' : '开了一扇门')
  }
  function moveCorner(from: Pt, to: Pt): Promise<boolean> {
    const made = moveJoint(walls(), from, to)
    if (!made) { toast.push('info', '拖到这里会让一段墙缩没，换个地方'); return Promise.resolve(false) }
    return commit(made, '挪了拐点')
  }
  /** 删一段：门按“接回 / 变回墙 / 直接删”（wall-edits.deleteDoor），墙直接删。 */
  function removeWall(id: string): Promise<boolean> {
    const wall = walls().find((w) => w._id === id)
    if (!wall) return Promise.resolve(false)
    const door = wallProps(asSeen(wall, limited())).door
    return commit(door ? deleteDoor(walls(), id, noted()) : change([], [], [id]), door ? '删掉了门' : '删掉了一段墙')
  }
  function patch(id: string, more: (w: Wall) => Record<string, unknown>, label: string): Promise<boolean> {
    const wall = walls().find((w) => w._id === id)
    return wall ? commit(change([{ ...wall, ...more(wall) }]), label) : Promise.resolve(false)
  }
  /** 换种类：只改这种画法管的几项，别的字段原样。 */
  const setKind = (id: string, preset: WallPreset) => patch(id, () => presetData(preset, grid().distance), '换了墙的种类')
  const flip = (id: string) => patch(id, (w) => ({ dir: flipped(w).dir }), '换了挡路的一边')
  const setBlock = (id: string, key: 'move' | 'sight' | 'light' | 'sound', on: boolean) => patch(id, () => ({ [key]: on ? 20 : 0 }), '改了墙的阻挡')

  /** 这一层的困难地形（画布坐标）。限知下秘密的区域照样算步数，只是不画斜纹（shown=false）。 */
  const terrain = computed((): Array<TerrainArea & { shown: boolean }> => {
    const scene = map.current as { regions?: Array<Record<string, unknown>>; grid?: { size?: number } } | null
    if (!scene) return []
    const f = sceneRectOf(scene as never), size = scene.grid?.size || 100, level = map.level?._id, out: Array<TerrainArea & { shown: boolean }> = []
    for (const r of scene.regions ?? []) {
      const by = regionCosts(r), levels = Array.isArray(r.levels) ? r.levels as string[] : []
      if (!by || (level && levels.length && !levels.includes(level))) continue
      let polygons
      try { polygons = areaPolygons(Array.isArray(r.shapes) ? r.shapes : [], size, (x, y) => [x - f.x, y - f.y]) } catch (e) { console.warn('[trpg-assistant] 困难地形区域形状算不出，当没有', r._id, e); continue }
      out.push({ polygons, by, shown: !(limited() && r.hidden === true) })
    }
    for (const layer of map.sceneLayers) {
      const marked = layer.features.filter((x) => x.properties?.[DRAWN_KEY] === true), toPx = marked.length ? toScenePx(map.base, layer) : null
      if (!toPx) continue
      for (const x of marked) {
        const g = x.geometry
        const rings = g?.type === 'Polygon' ? [g.coordinates] : g?.type === 'MultiPolygon' ? g.coordinates : []
        if (!rings.length) continue
        const hidden = (layer.secretField && x.properties?.[layer.secretField] === true) || isFeatureHidden(map.hiddenKeys, layer, x)
        out.push({ polygons: rings.map((poly) => poly.map((ring) => ring.map((c) => toPx(c[0]!, c[1]!)))), by: null, shown: !hidden })
      }
    }
    return out
  })

  return { terrain, setDoor, wallById, walls, drawWalls, cut, moveCorner, removeWall, setKind, flip, setBlock }
})
