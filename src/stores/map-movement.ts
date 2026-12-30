// 移动与墙门的唯一协调入口（P8-6B §1）。规则在 core/map/ 的纯函数里，写入走 map store 的窄接口，这里只做“谁、什么、一步撤销”。
import { defineStore } from 'pinia'
import { computed, shallowRef, watch } from 'vue'
import { useMapStore } from './map'
import { useMapTokensStore } from './map-tokens'
import { useCampaignStore } from './campaign'
import { useAppStore } from './app'
import { useRosterStore } from './roster'
import { useToastStore } from './toast'
import { DOOR_WHY, doorway, resizeDoorway, type DoorAsk, type DoorOptions, type DoorWhy, type Doorway } from '../core/map/wall-door'
import { asSeen, onLevel, wallKind, wallProps, wallSegment } from '../core/map/wall-props'
import { sceneRectOf } from '../core/map/scene-frame'
import { chainWalls, deleteDoor, deleteWindow, flipped, mergeAt, moveJoint, orientOneway, presetData, splitWall, type Opening, type Pt, type Wall, type WallEdit, type WallPreset } from '../core/map/wall-edits'
import { docId } from '../core/map/ids'
import { withItem } from '../core/map/scene-view'
import { DRAWN_KEY, regionCosts, type TerrainArea } from '../core/map/move-cost'
import { areaPolygons } from '../core/map/region-shapes'
import { toScenePx } from '../core/map/base'
import { isFeatureHidden } from '../core/map/layer-draw'
import { terrainMultiplierAt } from '../core/map/move-cost'
import { chosenMove, isFeet, moveOptions, speedBand, type MoveOption, type SpeedBand } from '../core/map/movement'
import { blockersOf, clearTo, crossedDoors, forMover, restPoint, sweep, vaultCount, type Blocker } from '../core/map/wall-collision'
import { facingOf } from '../core/map/facing'
import { bandOf, moverOf, withBand } from '../core/map/wall-height'
import { systemExplore } from '../rules/system-modules'
import { pathCost, spaceCells, type DiagonalRule, type PathCost } from '../core/map/path-cost'
import { routeSearch, type RouteSearch } from '../core/map/route'
import { followRoute, trailOf } from '../core/map/party-follow'
import { leaderAmong } from '../core/map/party-effective'
import { cellCenter, gridOf, type GridSpec } from '../core/map/grid'
import { findPlacementCells, occupiedCells, staticBlockingWalls, tokenFootprint } from '../core/map/space-place'
import { tokenCentre } from '../core/map/party-effective'
import { allTokens, tokenFlags, type LinkPatch, type TokenDoc } from '../core/map/token-data'
import { blockedSide } from '../core/map/wall-props'
import { carried, groundOf } from '../core/map/elevation'
import type { TokenLook } from '../core/map/token-look'
import { applyLinkPatch, moveLinks, tokenRef } from '../core/map/token-data'
import type { Blocked, MoveActorResult, MoveIntent, MoveNotice, MoveResult, MoveSubject, Observer } from '../core/map/move-state'

/** 写墙要写到哪张图、哪一层（起笔时记下的）。 */
export interface WallAt { scene: string; level: string | null }
const said = (e: unknown): string => (e instanceof Error ? e.message : String(e))

export const useMapMovementStore = defineStore('map-movement', () => {
  const map = useMapStore(), toast = useToastStore(), campaign = useCampaignStore(), app = useAppStore()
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
    notify({ kind: 'door' })
    // 这扇门正挡着谁：开了就接着走完，不用再拖一次。开门和走过去并成一步撤销
    const go = ds === 1 ? stuck.value?.actions.find((a) => a.door === id)?.go : undefined
    if (go) {
      const opened = map.undoMark(), move = await go()
      map.joinSteps(opened)
      const step = map.undoMark()
      if (step && step !== opened && move) moveOfStep.set(step, move)
    }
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
  /** 指定那张图、那一层的墙（画布坐标）。 */
  function wallsAt(at: WallAt): Wall[] {
    const scene = map.scenes.find((s) => s._id === at.scene)
    if (!scene) return []
    const f = sceneRectOf(map.asWritten(scene) as never)
    return ((scene as { walls?: Wall[] }).walls ?? []).filter((w) => onLevel(w, at.level) && wallSegment(w)).map((w) => ({ ...w, c: [w.c[0]! - f.x, w.c[1]! - f.y, w.c[2]! - f.x, w.c[3]! - f.y] }))
  }
  /** 一次改动 = 一步撤销，出带撤销的提示条。change 用画布坐标；scene = 写到哪张图。 */
  async function commit(change: WallEdit, label: string | null, scene?: string): Promise<boolean> {
    if (map.readOnly) { toast.error('这个窗口只能查看，不能改墙'); return false }
    if (!change.create.length && !change.update.length && !change.remove.length) return false
    const mark = map.undoMark()
    try { await map.applyWallBatch(change, { canvas: true, ...(scene ? { scene } : {}) }) } catch (e) { toast.error(`墙没改成：${e instanceof Error ? e.message : String(e)}`); return false }
    notify({ kind: 'walls' })
    if (label) map.undoToast(label, mark) // 画墙、放门窗不弹横幅，撤销用 Ctrl+Z
    // “墙”这一类平时不显示：自己画的、改过的这几段留在画面上，不然关掉工具就像没画；别的墙照旧听左栏
    const mine = new Set([...change.create, ...change.update].map((w) => w._id))
    const hidden = map.sceneObjects.items.filter((i) => i.collection === 'walls' && mine.has(i.id) && !i.checked)
    if (hidden.length) map.setHidden(hidden.reduce<string[]>((m, i) => withItem(new Set(m), i, true), [...map.hiddenKeys]))
    return true
  }
  const change = (update: Wall[] = [], create: Wall[] = [], remove: string[] = []): WallEdit => ({ update, create, remove })

  /** 写到哪一层：多层图的墙只属于那一层；单层图照旧不写。 */
  const onlyLevel = (at?: WallAt): string | undefined => {
    const scene = at ? map.scenes.find((s) => s._id === at.scene) : map.current
    return ((scene as { levels?: unknown[] } | null | undefined)?.levels?.length ?? 0) > 1 ? (at ? at.level : map.level?._id) ?? undefined : undefined
  }
  /** 离地高度换成绝对高度（本层地面之上）。 */
  const groundFor = (at?: WallAt): number => groundOf(at ? map.scenes.find((s) => s._id === at.scene) : map.current, at ? at.level : map.level?._id)
  const raised = (h: { bottom: number; top: number }, at?: WallAt) => ({ bottom: h.bottom + groundFor(at), top: h.top + groundFor(at) })
  const distanceOf = (at?: WallAt): number => (at ? (map.scenes.find((s) => s._id === at.scene) as { grid?: { distance?: number } } | undefined)?.grid?.distance || 5 : grid().distance)
  /** 画一串墙。at = 起笔时记下的图和层（不给 = 现在这张）；side = 单向墙挡哪边；locked = 门画好就锁着。 */
  const drawWalls = (points: readonly Pt[], preset: WallPreset, o: { at?: WallAt; side?: Parameters<typeof orientOneway>[1]; locked?: boolean; height?: { bottom: number; top: number } | null } = {}): Promise<boolean> => {
    let made = chainWalls(points, preset, distanceOf(o.at), docId, onlyLevel(o.at))
    if (o.side) made = orientOneway(made, o.side)
    if (o.locked) made = made.map((w) => (wallProps(w).door ? { ...w, ds: 2 } : w))
    if (o.height) made = made.map((w) => withBand(w, raised(o.height!, o.at)))
    return commit(change([], made), null, o.at?.scene)
  }
  /** 在图上放门窗：at = 写到哪张图哪一层；tolerance = 场景像素；grid = 切口停在格线上。 */
  interface DoorPlace { at: WallAt; tolerance: number; grid?: boolean }
  function doorOptions(o: DoorPlace, newId: () => string): DoorOptions {
    const scene = map.scenes.find((x) => x._id === o.at.scene), g = scene ? gridOf(scene) : null
    return { tolerance: o.tolerance, width: g?.size || 100, distance: g?.distance || 5, noted: noted(), limited: limited(), grid: o.grid && g ? g : null, newId }
  }
  /** 影子：和真正写进去的是同一个计算。null = 附近没有墙。 */
  const previewDoorway = (ask: DoorAsk, kind: Opening, o: DoorPlace): Doorway | null => doorway(wallsAt(o.at), ask, kind, doorOptions(o, () => 'preview'))
  async function writeDoorway(made: Doorway | null, o: { at: WallAt; locked?: boolean }, label?: string): Promise<{ id: string } | { error: DoorWhy | 'failed' } | null> {
    if (!made) return null
    if ('error' in made) return { error: made.error }
    const level = onlyLevel(o.at), { from, to } = made.door
    const isThis = (w: Wall): boolean => w.c[0] === from.x && w.c[1] === from.y && w.c[2] === to.x && w.c[3] === to.y
    const flip = (w: Wall): boolean => w.c[0] === to.x && w.c[1] === to.y && w.c[2] === from.x && w.c[3] === from.y
    const piece = [...made.edit.create, ...made.edit.update].find((w) => isThis(w) || flip(w))
    // “画好后锁着”只管门那一截；单独的门补上所在楼层
    const fix = (w: Wall): Wall => ({ ...w, ...(o.locked && w === piece && wallProps(w).door ? { ds: 2 } : {}), ...(level && !w.levels && made.edit.create.includes(w) ? { levels: [level] } : {}) })
    const edit = { ...made.edit, create: made.edit.create.map(fix), update: made.edit.update.map(fix) }
    return (await commit(edit, label ?? null, o.at.scene)) ? { id: piece?._id ?? '' } : { error: 'failed' }
  }
  const addDoorway = (ask: DoorAsk, kind: Opening, o: DoorPlace & { locked?: boolean }) => writeDoorway(doorway(wallsAt(o.at), ask, kind, doorOptions(o, docId)), o)
  /** 拖门的圆点：previewResize 和 resizeDoor 是同一个计算。 */
  const previewResize = (id: string, fixed: Pt, to: Pt, o: DoorPlace): Doorway | null => resizeDoorway(wallsAt(o.at), id, fixed, to, doorOptions(o, () => 'preview'))
  const resizeDoor = (id: string, fixed: Pt, to: Pt, o: DoorPlace) => writeDoorway(resizeDoorway(wallsAt(o.at), id, fixed, to, doorOptions(o, docId)), o, '改了门的宽度')
  function moveCorner(from: Pt, to: Pt): Promise<boolean> {
    const made = moveJoint(walls(), from, to)
    if (!made) { toast.push('info', '拖到这里会让一段墙缩没，换个地方'); return Promise.resolve(false) }
    return commit(made, '挪了拐点')
  }
  /** 删一段：门按“接回 / 变回墙 / 直接删”，窗按“接回 / 换成实墙 / 删”（wall-edits），墙直接删。 */
  function removeWall(id: string): Promise<boolean> {
    const wall = walls().find((w) => w._id === id)
    if (!wall) return Promise.resolve(false)
    const seen = asSeen(wall, limited()), door = wallProps(seen).door, win = !door && wallKind(seen) === 'window'
    return commit(door ? deleteDoor(walls(), id, noted()) : win ? deleteWindow(walls(), id, noted()) : change([], [], [id]), door ? '删掉了门' : win ? '删掉了窗' : '删掉了一段墙')
  }
  // ───── 【选择】里成批做的事：一次一步撤销 ─────
  const picked = (ids: readonly string[]): Wall[] => { const want = new Set(ids); return walls().filter((w) => want.has(w._id)) }
  /** 只写真的变了的那几段。 */
  const patchMany = (ids: readonly string[], more: (w: Wall) => Record<string, unknown>, label: string): Promise<boolean> =>
    commit(change(picked(ids).flatMap((w) => { const next = { ...w, ...more(w) }; return JSON.stringify(next) === JSON.stringify(w) ? [] : [next] })), ids.length > 1 ? `${label}（${ids.length} 段）` : label)
  /** 换成：整段换、编号不变。换成门窗时，连着的几小段合成一扇；一处放不了就整批不写。 */
  function setPreset(ids: readonly string[], preset: WallPreset): Promise<boolean> {
    const plain = (list: readonly string[]) => patchMany(list, () => presetData(preset, grid().distance), '换了墙的种类')
    if (ids.length < 2 || !(preset === 'door' || preset === 'secret' || preset === 'window')) return plain(ids)
    const groups = connected(picked(ids))
    if (groups.every((g) => g.length === 1)) return plain(ids)
    let now = walls()
    const touched = new Map<string, Wall>(), made = new Map<string, Wall>(), gone = new Set<string>()
    for (const g of groups) {
      const edit = g.length === 1
        ? change(now.filter((w) => w._id === g[0]).map((w) => ({ ...w, ...presetData(preset, grid().distance) })))
        : (() => { const r = doorway(now, { run: g }, preset, { tolerance: 0, width: 0, distance: grid().distance, noted: noted(), limited: limited(), grid: null, newId: docId }); if (!r || 'error' in r) return r ? r.error : 'unclear'; return r.edit })()
      if (typeof edit === 'string') { toast.push('info', DOOR_WHY[edit]); return Promise.resolve(false) }
      for (const w of edit.create) made.set(w._id, w)
      for (const w of edit.update) (made.has(w._id) ? made : touched).set(w._id, w)
      for (const r of edit.remove) { gone.add(r); touched.delete(r); made.delete(r) }
      const after = new Map([...edit.update, ...edit.create].map((w) => [w._id, w]))
      now = [...now.filter((w) => !edit.remove.includes(w._id) && !after.has(w._id)), ...after.values()]
    }
    return commit({ create: [...made.values()], update: [...touched.values()], remove: [...gone] }, `换了墙的种类（${ids.length} 段）`)
  }
  /** 选中的墙按端点连不连分组。 */
  function connected(list: readonly Wall[]): string[][] {
    const at = (w: Wall): string[] => [`${w.c[0]},${w.c[1]}`, `${w.c[2]},${w.c[3]}`], left = new Set(list), out: string[][] = []
    for (const first of list) {
      if (!left.delete(first)) continue
      const group = [first]
      for (let i = 0; i < group.length; i++) for (const w of [...left]) if (at(w).some((p) => at(group[i]!).includes(p))) { left.delete(w); group.push(w) }
      out.push(group.map((w) => w._id))
    }
    return out
  }
  /** 挡不挡移动 / 视线、光、声音的五档。选了近距、远距而这段没写距离：补两格，写过的不动。 */
  const setSense = (ids: readonly string[], key: 'move' | 'sight' | 'light' | 'sound', value: number) => patchMany(ids, (w) => {
    const near = (value === 30 || value === 40) && (key === 'sight' || key === 'light'), old = (w.threshold ?? {}) as Record<string, unknown>
    return { [key]: value, ...(near && old[key] == null ? { threshold: { attenuation: true, ...old, [key]: 2 * grid().distance } } : {}) }
  }, '改了墙的阻挡')
  /** 墙高：null = 整层高（删掉那一项）。填的是离地高度。 */
  const setHeight = (ids: readonly string[], h: { bottom: number; top: number } | null) => patchMany(ids, (w) => ({ flags: withBand(w, h && raised(h)).flags }), '改了墙高')
  /** 这面墙的高度（离地）；整层高 = null。 */
  const heightOf = (w: Record<string, unknown>): { bottom: number; top: number } | null => { const band = bandOf(w), g = groundFor(); return band ? { bottom: band[0] - g, top: band[1] - g } : null }
  const flipWalls = (ids: readonly string[]) => patchMany(ids, (w) => (wallProps(w).dir ? { dir: flipped(w).dir } : {}), '换了挡路的一边')
  const setDoors = (ids: readonly string[], ds: 0 | 1 | 2) => patchMany(ids, (w) => (wallProps(asSeen(w, limited())).door ? { ds } : {}), ds === 2 ? '门锁上了' : ds === 1 ? '门开了' : '门关上了')
  /** 从切口断开；给了 to = 顺手把切口拖到那儿（拉出一个拐点）。 */
  function split(id: string, at: Pt, to?: Pt): Promise<boolean> {
    const wall = walls().find((w) => w._id === id)
    if (!wall) return Promise.resolve(false)
    const made = splitWall(wall, at, docId)
    if ('error' in made) { toast.push('info', '切口太靠端头了'); return Promise.resolve(false) }
    if (!to) return commit(made, '断开了墙')
    const two = [...made.update, ...made.create], corner = made.create[0]!, joint = corner.c[0] === wall.c[0] && corner.c[1] === wall.c[1] ? { x: corner.c[2]!, y: corner.c[3]! } : { x: corner.c[0]!, y: corner.c[1]! }
    const moved = moveJoint(two, joint, to)
    if (!moved) { toast.push('info', '拖到这里会让一段墙缩没，换个地方'); return Promise.resolve(false) }
    const after = new Map(moved.update.map((w) => [w._id, w]))
    return commit({ create: made.create.map((w) => after.get(w._id) ?? w), update: made.update.map((w) => after.get(w._id) ?? w), remove: [] }, '拉出了一个拐点')
  }
  const MERGE_WHY = { junction: '这里不是正好两段，并不了', differs: '两边设置不一样（种类、阻挡、楼层或朝向），没有并', noted: '两边都挂着笔记或关联，没有并' } as const
  function merge(at: Pt): Promise<boolean> {
    const made = mergeAt(walls(), at, noted())
    if ('error' in made) { toast.push('info', MERGE_WHY[made.error]); return Promise.resolve(false) }
    return commit(made, '并成了一段')
  }
  /** 删几段：门窗两边的墙不在这批里 = 照单段删的规矩接回；其余直接删。 */
  function removeWalls(ids: readonly string[]): Promise<boolean> {
    if (ids.length === 1) return removeWall(ids[0]!)
    let now = walls()
    const gone = new Set(ids), out = change(), touched = new Map<string, Wall>()
    for (const id of ids) {
      const wall = now.find((w) => w._id === id)
      if (!wall) continue
      const seen = asSeen(wall, limited()), door = wallProps(seen).door, win = !door && wallKind(seen) === 'window'
      // 邻居也在删的：不接回，直接删
      const step = door || win ? (door ? deleteDoor : deleteWindow)(now.filter((w) => w._id === id || !gone.has(w._id)), id, noted()) : change([], [], [id])
      const edit = step.update.some((w) => gone.has(w._id)) ? change([], [], [id]) : step
      for (const w of edit.update) touched.set(w._id, w)
      for (const r of edit.remove) { out.remove.push(r); touched.delete(r) }
      now = now.filter((w) => !edit.remove.includes(w._id)).map((w) => touched.get(w._id) ?? w)
    }
    out.update = [...touched.values()]
    return commit(out, `删掉了 ${ids.length} 段墙`)
  }
  /** 复制：偏一格放一份，新编号，笔记不带。 */
  const copyWalls = (ids: readonly string[]) => { const d = grid().size; return commit(change([], picked(ids).map((w) => ({ ...structuredClone(w), _id: docId(), c: w.c.map((n) => n + d) }))), '复制了墙') }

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

  // ───────── 移动方式和步速（指令 §3） ─────────
  const tokens = useMapTokensStore(), roster = useRosterStore()
  const spec = computed(() => tokens.specs?.movement ?? null)
  function movesOf(token: TokenDoc): Record<string, number> | null {
    const flags = tokenFlags(token)
    if (!flags.personId) return flags.runtime?.moves ?? null
    const row = roster.rows.find((r) => r.id === flags.personId)
    return row?.moves ?? (row?.speed != null ? { [spec.value?.modes[0]?.id ?? '']: row.speed } : null)
  }
  const optionsOf = (token: TokenDoc): MoveOption[] => moveOptions(spec.value, movesOf(token))
  const modeOf = (token: TokenDoc): MoveOption | null => chosenMove(optionsOf(token), spec.value, token.movementAction)
  const here = (id: string): TokenDoc | null => (map.current ? tokens.spot(map.current._id, id)?.token ?? null : null)
  /** 这几枚都有的移动方式（多选一起换）。 */
  function sharedOptions(ids: readonly string[]): MoveOption[] {
    const lists = ids.flatMap((id) => { const t = here(id); return t ? [optionsOf(t)] : [] })
    return (lists[0] ?? []).filter((o) => lists.every((l) => l.some((x) => x.id === o.id)))
  }
  /** 换移动方式（官方 token.movementAction）：几枚一起改，一步撤销。 */
  async function setMode(ids: readonly string[], mode: string): Promise<boolean> {
    const scene = map.current?._id
    const changes = ids.flatMap((id) => { const t = here(id); return t && scene && modeOf(t)?.id !== mode ? [{ scene, id, token: { ...t, movementAction: mode } }] : [] })
    if (!changes.length) return true
    try { await map.writeTokens(changes); return true } catch (e) { toast.error(`没改成：${said(e)}`); return false }
  }

  // ───────── 两种移动 ─────────
  const style = computed((): 'free' | 'tactical' => map.local?.moveStyle[map.current?._id ?? ''] ?? (walls().length ? 'tactical' : 'free'))
  function setStyle(v: 'free' | 'tactical'): void { const id = map.current?._id; if (map.local && id) map.local.moveStyle[id] = v }
  /** 这一层挡路的墙（画布坐标）。墙、图、楼层、限知变了才重建：内容一样就交出原来那一个。 */
  let built: { key: string; list: Blocker[] } = { key: '', list: [] }
  const blockers = computed((): Blocker[] => {
    const list = map.current ? blockersOf(walls(), map.level?._id, limited()) : []
    const key = `${map.current?._id}|${map.level?._id}|${limited()}|${JSON.stringify(list)}`
    if (key !== built.key) built = { key, list }
    return built.list
  })
  const diagonals = computed((): DiagonalRule => map.gridOn?.diagonals ?? 'equidistant')

  type Box = { width: number; height: number; shape?: number }
  const boxOf = (t: TokenDoc): Box => ({ width: Number(t.width ?? 1), height: Number(t.height ?? 1), ...(typeof t.shape === 'number' ? { shape: t.shape } : {}) })
  /** 中心在这一点时脚下的倍率：占地各格里取最大的。 */
  const multiplier = (g: GridSpec, box: Box, mode: MoveOption | null) => (centre: Pt): number => {
    const f = tokenFootprint({ x: 0, y: 0, ...box }, g)
    const cells = occupiedCells({ x: centre.x - f.width / 2, y: centre.y - f.height / 2, ...box }, g)
    const under = cells.map((c) => terrainMultiplierAt(terrain.value, cellCenter(g, c), mode?.id ?? spec.value?.modes[0]?.id ?? '', mode?.airborne ?? false))
    return under.length ? Math.max(...under) : 1
  }
  const sizeOfBox = (box: Box) => tokenFootprint({ x: 0, y: 0, ...box }, gridOf(map.current))
  /** 想让中心落在 want：吸附、夹进图里以后的中心。 */
  function centreOfDrop(want: Pt, box: Box, snap: boolean): Pt {
    const scene = map.current!, frame = sceneRectOf(scene as never), at = tokens.placeAt(scene._id, want, box, snap), f = sizeOfBox(box)
    return { x: at.x - frame.x + f.width / 2, y: at.y - frame.y + f.height / 2 }
  }

  /** 路上的一点；up = 走到这里时比起步高了多少（地图单位）。 */
  type Way = Pt & { up?: number }
  /** tactical = 撞墙算步数；route = false 时不绕路（键盘走格）；deadline = 拖的过程中找路到这个时刻先停。 */
  interface MoveOpts { tactical: boolean; snap: boolean; route?: boolean; deadline?: number }

  // ───────── 自动绕路（§11.2） ─────────
  const autoRoute = computed({ get: (): boolean => map.local?.route !== false, set: (v: boolean) => { if (map.local) map.local.route = v } })
  /** 同样的起点终点接着用同一次搜索：画的那条就是走的那条。墙、地形、网格一变全丢。 */
  let searches: { for: unknown[]; byKey: Map<string, RouteSearch> } = { for: [], byKey: new Map() }
  /** 这一位过墙：挡他的是哪些、翻哪些要多花几格。elevation = 这一段走在多高。 */
  function wallsFor(box: Box, elevation: number): { hard: readonly Blocker[]; toll?: (a: Pt, b: Pt) => number } {
    const family = campaign.workspace ? app.svc().rules.get(campaign.workspace.ruleId)?.family ?? null : null, g = map.gridOn
    const who = moverOf(systemExplore(family), g?.units ?? '', elevation, Math.max(box.width, box.height)), { hard, vaults } = forMover(blockers.value, who)
    if (!vaults.length || !who.vault || !g?.distance) return { hard }
    const each = who.vault.cost / g.distance
    return { hard, toll: (a, b) => vaultCount(vaults, a, b) * each }
  }
  function searchOf(from: Pt, to: Pt, box: Box, mode: MoveOption | null, elevation: number, doorPass: 0 | 1 | 2 = 0): RouteSearch {
    const now = [blockers.value, terrain.value, diagonals.value, map.gridOn, map.current?._id, map.local?.sight, map.fogNow, map.fogGate]
    if (now.some((v, i) => v !== searches.for[i]) || searches.byKey.size > 200) searches = { for: now, byKey: new Map() }
    const f = sizeOfBox(box), key = [from.x, from.y, to.x, to.y, f.width, f.height, mode?.id, elevation, doorPass].join()
    let search = searches.byKey.get(key)
    if (!search) {
      const g = map.gridOn, frame = sceneRectOf(map.current as never), own = wallsFor(box, elevation)
      const walls = doorPass === 0 ? own.hard : own.hard.filter((b) => !(doorSeen(b) && (doorPass === 2 || b.ds === 0)))
      search = routeSearch({ from, to, grid: g, cell: Math.max(1, Math.min(f.width, f.height)), rule: diagonals.value, blockers: walls, ...(own.toll ? { toll: own.toll } : {}), width: frame.width, height: frame.height, multiplier: g ? multiplier(g, box, mode) : () => 1 })
      searches.byKey.set(key, search)
    }
    return search
  }
  /** 是门，而且限知下探到过：没探到的门和墙一样说，不亮、不开。 */
  const doorSeen = (b: Blocker): boolean => b.door !== 0 && (!limited() || map.knownAt({ x: (b.seg[0] + b.seg[2]) / 2, y: (b.seg[1] + b.seg[3]) / 2 }))
  /** 挡住他的是什么。 */
  const blockText = (b: Blocker): string => (doorSeen(b) ? (b.ds === 2 ? '前面的门锁着' : '前面的门关着') : limited() ? '前方受阻' : '被墙挡住了')
  /** 路线最后一小段不为零的方向（不吸 15 度）；一步没动 = null。 */
  function lastHeading(path: readonly Pt[]): number | null {
    for (let i = path.length - 1; i > 0; i--) {
      const a = path[i - 1]!, b = path[i]!
      if (Math.hypot(b.x - a.x, b.y - a.y) > 0.5) return Math.round(facingOf(a, b))
    }
    return null
  }
  /** 停在 wall/door 前且身子不压墙（吸附开着优先用附近空格）。 */
  function stopBefore(hard: readonly Blocker[], from: Pt, at: Pt, box: Box, snap: boolean): Pt {
    const f = sizeOfBox(box), size = map.gridOn?.size ?? 0, cells: Pt[] = []
    if (snap && size) {
      for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const c = centreOfDrop({ x: at.x + i * size / 2, y: at.y + j * size / 2 }, box, true); if (!cells.some((o) => o.x === c.x && o.y === c.y)) cells.push(c) }
      cells.sort((p, q) => Math.hypot(p.x - at.x, p.y - at.y) - Math.hypot(q.x - at.x, q.y - at.y))
    }
    return restPoint(hard, from, at, Math.min(f.width, f.height) / 2, cells)
  }

  /** 沿着这些点走：先找开着的路；走不到再放行关着的门、最后放行锁着的门（限知下不放行暗门和没探过的门）。找到要开门的路就停在第一扇门前。 */
  function walk(from: Way, targets: readonly Way[], box: Box, mode: MoveOption | null, opts: MoveOpts, ground: number): { path: Way[]; by: Blocker | null; pending?: boolean; previewPath?: Way[]; previewTail?: Way[]; doorsToOpen?: number } {
    const path = [from]
    let pending = false
    for (const to of targets) {
      const start = path.at(-1)!, elevation = ground + (to.up ?? 0), { hard } = wallsFor(box, elevation)
      if (clearTo(hard, start, to)) { path.push(to); continue }
      if (autoRoute.value && opts.route !== false) {
        const found = searchOf({ x: start.x, y: start.y }, { x: to.x, y: to.y }, box, mode, elevation, 0).run(opts.deadline)
        if (found === undefined) pending = true
        else if (found) {
          path.push(...found.slice(1, -1).map((p) => ({ ...p, ...(start.up ? { up: start.up } : {}) })), to)
          continue
        }
        // 找不到开着的路：再试放行关着的门（pass 1）、锁着的门（pass 2）
        if (!pending) {
          if (hard.some(doorSeen)) {
            for (const pass of [1, 2] as const) {
              const via = searchOf({ x: start.x, y: start.y }, { x: to.x, y: to.y }, box, mode, elevation, pass).run(opts.deadline)
              if (via === undefined) { pending = true; break }
              if (!via) continue
              const full: Way[] = [start, ...via.slice(1, -1).map((p) => ({ ...p, ...(start.up ? { up: start.up } : {}) })), to]
              const crossed = crossedDoors(hard, full)
              if (!crossed.length) { path.push(...full.slice(1)); break }
              const firstDoor = crossed[0]!
              // 沿 full 找到撞到第一扇门的那一段，停在它前面
              const previewPath = [...path.slice(0, -1), ...full]
              for (let i = 0; i + 1 < full.length; i++) {
                const a = full[i]!, b = full[i + 1]!
                if (i > 0) path.push(a)
                if (!clearTo([firstDoor], a, b)) {
                  const r = sweep(hard, a, b)
                  const stop = stopBefore(hard, a, r.at, box, opts.snap)
                  if (Math.hypot(stop.x - a.x, stop.y - a.y) > 0.5) path.push({ x: stop.x, y: stop.y, ...(to.up ? { up: to.up } : {}) })
                  return { path, by: r.by?.door ? r.by : firstDoor, previewPath, previewTail: full.slice(i + 1), doorsToOpen: crossed.length }
                }
              }
              return { path, by: firstDoor, previewPath, previewTail: full.slice(1), doorsToOpen: crossed.length }
            }
            if (!pending && path.at(-1) === to) continue
          }
        }
      }
      const r = sweep(hard, start, to)
      const stop = stopBefore(hard, start, r.at, box, opts.snap)
      if (Math.hypot(stop.x - start.x, stop.y - start.y) > 0.5) path.push({ x: stop.x, y: stop.y, ...(to.up ? { up: to.up } : {}) })
      return { path, by: r.by, ...(pending ? { pending } : {}) }
    }
    return { path, by: null }
  }

  interface PlanCore {
    path: Way[]
    /** 松手时想去的地方（[直接过去] 用）。 */
    want: Way
    cost: PathCost | null
    mode: MoveOption | null
    /** 花掉的尺数（地图单位）。没网格 = null。 */
    distance: number | null
    units: string
    band: SpeedBand | null
    by: Blocker | null
    /** 绕路还没找完，这一次画的是直线。 */
    pending?: boolean
    /** 经关门绕路时的完整预览路线和要开的门数。 */
    previewPath?: Way[]
    previewTail?: Way[]
    doorsToOpen?: number
  }
  type Plan = PlanCore & { subject: MoveSubject; token: TokenDoc; box: Box }
  function measure(path: readonly Way[], box: Box, mode: MoveOption | null, ground: number): Pick<PlanCore, 'cost' | 'distance' | 'units' | 'band'> {
    const g = map.gridOn
    if (!g) return { cost: null, distance: null, units: '', band: null }
    const cost = pathCost(g, path, diagonals.value, multiplier(g, box, mode), mode?.surcharge ?? false, path.map((p) => (p.up ?? 0) / (g.distance || 5)), (a, b, k) => wallsFor(box, ground + (path[k]!.up ?? 0)).toll?.(a, b) ?? 0), distance = Math.round(cost.cost * g.distance * 10) / 10
    return { cost, distance, units: g.units, band: mode && isFeet(g.units) ? speedBand(distance, mode.feet) : null }
  }
  /**
   * 一枚棋子按这些点走会怎样（只算不写）。points = 拐点 + 落点（画布坐标的中心）。
   * tactical = 墙和关着的门挡路、算步数；free = 随便放（不撞墙、不算步速）。
   */
  function plan(id: string, points: readonly Way[], opts: MoveOpts): Plan | null {
    const token = here(id)
    if (!token || !points.length) return null
    const box = boxOf(token), from = tokenCentre(map.current, token), mode = modeOf(token)
    const up = points.at(-1)!.up ?? 0, want: Way = { ...centreOfDrop(points.at(-1)!, box, opts.snap), ...(up ? { up } : {}) }
    if (!opts.tactical) return { subject: subjectOf(token), token, box, path: [from, want], want, mode, cost: null, distance: null, units: '', band: null, by: null }
    const ground = Number(token.elevation) || 0, r = walk(from, [...points.slice(0, -1), want], box, mode, opts, ground)
    const measuredPath = r.previewPath ?? r.path
    return { subject: subjectOf(token), token, box, path: r.path, want, mode, ...measure(measuredPath, box, mode, ground), by: r.by, ...(r.pending ? { pending: true } : {}), ...(r.previewPath ? { previewPath: r.previewPath, previewTail: r.previewTail, doorsToOpen: r.doorsToOpen } : {}) }
  }
  const subjectOf = (t: TokenDoc): MoveSubject => { const person = tokenFlags(t).personId; return { kind: 'token', tokenId: t._id, ...(person ? { personId: person } : {}) } }

  // ───────── 自动跟随（§2.7） ─────────
  const follow = computed({ get: (): boolean => !!map.local?.follow, set: (v: boolean) => { if (map.local) map.local.follow = v } })
  /** 跟随到此为止：原来开着才提示。 */
  function endFollow(): void {
    if (!follow.value) return
    follow.value = false
    toast.push('info', '自动跟随已关')
  }
  /** 一个人的棋子现在在哪张图哪一层（收着的不算）。 */
  const placeOf = computed(() => new Map(allTokens((map.wholeMap ?? {}) as never).flatMap((x): Array<[string, string]> => {
    const person = tokenFlags(x.token).personId
    return person && !x.folded ? [[person, `${x.scene}|${x.token.level ?? ''}`]] : []
  })))
  /** 各图各层上两人以上的队，那里现在由谁带。 */
  const leads = computed((): Array<[string, string]> => tokens.teams.flatMap((team) => {
    const at = new Map<string, string[]>()
    for (const id of team.ids) { const where = placeOf.value.get(id); if (where) at.set(where, [...(at.get(where) ?? []), id]) }
    return [...at].flatMap(([where, ids]): Array<[string, string]> => (ids.length > 1 ? [[leaderAmong(map.wholeMap, team, (id) => ids.includes(id))!, where]] : []))
  }))
  // 领队换图、换层（移到…、高度尺、放到别的图，不管从哪里来）：跟随结束。只写这一处；撤销重做不算。
  watch(leads, (_, was) => {
    if (!map.stepping && was.some(([id, where]) => { const now = placeOf.value.get(id); return !!now && now !== where })) endFollow()
  }, { flush: 'sync' })
  /** 能当领队的那一队：本层展开着两人以上。领队 = 名单里排在最前的。 */
  function leading(personId: string | undefined): { followers: TokenDoc[]; leader: boolean } | null {
    const team = personId ? tokens.teams.find((t) => t.ids.includes(personId)) : undefined
    if (!team) return null
    const here = tokens.stateOfTeam(team.who).here
    const inOrder = team.ids.flatMap((id) => here.find((s) => tokenFlags(s.token).personId === id)?.token ?? [])
    if (inOrder.length < 2) return null
    const lead = leaderAmong(map.wholeMap, team, (id) => inOrder.some((t) => tokenFlags(t).personId === id))
    return { leader: lead === personId, followers: inOrder.filter((t) => tokenFlags(t).personId !== lead) }
  }
  /** 领队这一趟带着谁走：沿他走过的路排在身后，落点有人就再往后退；被挡住的停下。 */
  function followPlans(lead: Plan, opts: MoveOpts): { plans: Plan[]; lagged: Plan[] } {
    const team = leading(tokenFlags(lead.token).personId), g = gridOf(map.current), scene = map.current
    const out = { plans: [] as Plan[], lagged: [] as Plan[] }
    if (!team?.leader || !scene) return out
    // 领队被挡住没动：队员也不动
    const start = lead.path[0]!, stop = lead.path.at(-1)!
    if (Math.hypot(stop.x - start.x, stop.y - start.y) <= 0.5) return out
    const trail = trailOf(lead.path, g?.size ?? 100)
    const line = team.followers.filter((t) => t.locked !== true)
    const stood = line.map((t) => tokenCentre(scene, t))
    const boxAt = (centre: Pt, box: Box) => { const f = sizeOfBox(box); return { ...box, x: centre.x - f.width / 2, y: centre.y - f.height / 2 } }
    const cellsOf = (centre: Pt, box: Box): string[] => occupiedCells(boxAt(centre, box), g).map((c) => `${c.i},${c.j}`)
    // 占着地方的：领队走到的地方、这一趟不动的每一枚（队员按排位一个个定）
    const moving = new Set([lead.token._id, ...line.map((t) => t._id)])
    const level = levelId()
    const still = ((scene as { tokens?: TokenDoc[] }).tokens ?? []).filter((t) => !moving.has(t._id) && (!level || !t.level || t.level === level))
    const used = new Set([...still.flatMap((t) => cellsOf(tokenCentre(scene, t), boxOf(t))), ...cellsOf(lead.path.at(-1)!, lead.box)])
    const taken: Array<Box & Pt> = [...still.map((t) => boxAt(tokenCentre(scene, t), boxOf(t))), boxAt(lead.path.at(-1)!, lead.box)]
    const free = (centre: Pt, box: Box): boolean => cellsOf(centre, box).every((c) => !used.has(c))
    const hold = (centre: Pt, box: Box): void => { for (const c of cellsOf(centre, box)) used.add(c); taken.push(boxAt(centre, box)) }
    line.forEach((token, i) => {
      const box = boxOf(token), from = tokenCentre(scene, token), mode = modeOf(token)
      const route = followRoute(trail, i + 1, stood)
      const planned = (points: readonly Pt[], want: Pt): Plan => {
        const ground = Number(token.elevation) || 0, r = opts.tactical ? walk(from, [...points.slice(0, -1), want], box, mode, opts, ground) : { path: [from, want], by: null }
        return { subject: subjectOf(token), token, box, path: r.path, want, mode, ...(opts.tactical ? measure(r.path, box, mode, ground) : { cost: null, distance: null, units: '', band: null }), by: r.by }
      }
      // 本来该到的地方；有人就沿领队的路往后一格一格退
      const tries: Array<readonly Pt[]> = route ? [route, ...Array.from({ length: Math.max(0, Math.min(route.length - 1, trail.length - i - 2)) }, (_, k) => trail.slice(0, trail.length - i - 2 - k))] : []
      let pick: Plan | null = null, held: Plan | null = null
      /** 走得到、停下来的地方也没人，才算数；半路被挡的先记着。 */
      const settle = (p: Plan): boolean => {
        if (!p.by && free(p.path.at(-1)!, box)) { pick = p; return true }
        if (p.by) held ??= p
        return false
      }
      for (const points of tries) {
        const want = centreOfDrop(points.at(-1)!, box, opts.snap)
        // 沿领队的脚印走不通（脚印贴着墙）就自己找路去同一处
        if (free(want, box) && (settle(planned(points, want)) || (opts.tactical && points.length > 1 && settle(planned([want], want))))) break
      }
      // 路上站满了、走不到（或路太短轮不到他、他又和别人叠着）：在附近找走得到的空格
      const nearby = (near: Pt): boolean => {
        const frame = sceneRectOf(scene as never), f = sizeOfBox(box), [at] = findPlacementCells(near, 1, [box], staticBlockingWalls(scene, level, frame), g, frame, taken)
        return !!at && !at.crowded && settle(planned([near, at], { x: at.x + f.width / 2, y: at.y + f.height / 2 }))
      }
      if (!pick && route) nearby(route.at(-1)!)
      if (!pick) {
        const late = held as Plan | null
        // 跟不上：走到墙前停下；那里有人就留在原地；原地也有人就在身边找个空格
        if (late && free(late.path.at(-1)!, box)) pick = late
        else if (!free(from, box)) { if (!nearby(from)) pick = late ?? (route ? planned(route, centreOfDrop(route.at(-1)!, box, opts.snap)) : null) }
        else if (late) pick = { ...late, path: [{ x: from.x, y: from.y }] }
        if (late && pick && !out.lagged.includes(late)) { hold(pick.path.at(-1)!, box); out.plans.push(pick); out.lagged.push({ ...late, path: pick.path }); return }
      }
      if (!pick) { hold(from, box); return }
      out.plans.push(pick)
      hold(pick.path.at(-1)!, box)
      if (pick.by) out.lagged.push(pick)
    })
    return out
  }

  // ───────── 叠着的散开（§12.3） ─────────
  /** keep 那一枚不动，其余摆到附近空格（不隔墙、不出图），锁着的不动；一次写入、一步撤销。交回没地方放的个数。 */
  async function spread(ids: readonly string[], keep: string): Promise<number> {
    const scene = map.current
    if (!scene || map.readOnly) return 0
    const stay = here(keep), moving = ids.flatMap((id) => { const t = id === keep ? null : here(id); return t && t.locked !== true ? [t] : [] })
    if (!stay || !moving.length) return 0
    const g = gridOf(scene), frame = sceneRectOf(scene as never), level = levelId(), gone = new Set(moving.map((t) => t._id))
    const rest = ((scene as { tokens?: TokenDoc[] }).tokens ?? []).filter((t) => !gone.has(t._id) && (!level || !t.level || t.level === level))
      .map((t) => ({ ...boxOf(t), x: Number(t.x) - frame.x, y: Number(t.y) - frame.y }))
    const spots = findPlacementCells(tokenCentre(scene, stay), moving.length, moving.map(boxOf), staticBlockingWalls(scene, level, frame), g, frame, rest)
    const changes = moving.flatMap((t, i) => (spots[i]!.crowded ? [] : [{ scene: scene._id, id: t._id, token: { ...t, x: Math.round(spots[i]!.x + frame.x), y: Math.round(spots[i]!.y + frame.y) } }]))
    const left = moving.length - changes.length
    if (changes.length) { try { await map.writeTokens(changes) } catch (e) { toast.error(`没移动成：${said(e)}`); return 0 } }
    if (left) toast.info(`${left} 枚周围没有空位，留在原处`)
    return left
  }

  // ───────── 落定、账目、出路 ─────────
  let serial = 0
  const lastMove = shallowRef<MoveResult | null>(null)
  const listeners = new Set<(n: MoveNotice) => void>()
  const notify = (n: MoveNotice): void => { for (const fn of listeners) fn(n) }
  /** 6C 听这里：移动落定、开关门、改墙、换层、撤销重做。拖动预览不发。 */
  const onNotice = (fn: (n: MoveNotice) => void): (() => void) => { listeners.add(fn); return () => listeners.delete(fn) }
  const moveOfStep = new WeakMap<object, MoveResult>()
  const levelId = (): string | null => map.level?._id ?? null
  const spotAt = (at: Pt, elevation: number) => ({ sceneId: map.current!._id, levelId: levelId(), at, elevation })

  function actorOf(p: Plan): MoveActorResult {
    const end = p.path.at(-1)!, elevation = Number(p.token.elevation ?? 0), after = elevation + (end.up ?? 0)
    // 停在门前的：尺子上写的是全程，账上只记真走到的这一段
    const cost = p.previewPath ? measure(p.path, p.box, p.mode, elevation).cost : p.cost
    return {
      subject: p.subject, from: spotAt({ x: p.path[0]!.x, y: p.path[0]!.y }, elevation), to: spotAt({ x: end.x, y: end.y }, after), path: p.path.map((w) => ({ x: w.x, y: w.y })), cells: cost?.cells ?? 0, cost: cost?.cost ?? 0, difficultExtra: cost?.extra ?? 0,
      ...(p.mode ? { mode: p.mode.id } : {}), ...(p.by ? { blocked: blockedOf(p.by) } : {}),
    }
  }
  const blockedOf = (b: Blocker): Blocked => ({ wallId: b.id, kind: b.door ? (b.ds === 2 ? 'locked-door' : 'door') : 'wall' })
  /** 走不到时留在地图上的（§11.3 改版）：原来想去的地方各留一个影子，点影子直接过去；挡路的门亮一圈，点门就开。不弹窗。坐标都是画布坐标。 */
  interface Exit { label: string; run: () => void; /** 挡路的门：画在门上；go = 门开了接着走完。 */ door?: string; go?: () => Promise<MoveResult | null>; /** 影子：从停住的地方 from 到想去的地方 to。 */ ghosts?: Ghost[] }
  interface Ghost { from: Pt; to: Pt; width: number; height: number; name: string; looks: TokenLook[] }
  interface Stuck { text: string; actions: Exit[]; /** 停下的那几枚。 */ moved: string[] }
  const stuck = shallowRef<Stuck | null>(null)
  const unstick = (): void => { stuck.value = null }
  function stick(text: string, actions: Exit[], moved: string[] = []): void {
    stuck.value = { text, moved, actions: actions.map((a) => ({ ...a, run: () => { unstick(); a.run() }, ...(a.door ? { run: a.run } : {}) })) }
  }
  const ghostOf = (p: PlanCore, box: Box, name: string, looks: TokenLook[]): Ghost => { const end = p.path.at(-1)!; return { from: { x: end.x, y: end.y }, to: { x: p.want.x, y: p.want.y }, ...sizeOfBox(box), name, looks } }
  const ghostsOf = (plans: readonly Plan[]): Ghost[] => plans.map((p) => ghostOf(p, p.box, tokens.nameOf(p.token), [tokens.lookOf(p.token)]))
  const doorExit = (b: Blocker, go: () => Promise<MoveResult | null>): Exit => ({ label: b.ds === 2 ? '解锁并打开' : '开门', door: b.id, go, run: () => void setDoor(b.id, 1) })
  /** 挡住了是什么、给哪些出路。限知下暗门和墙是同一句“前方受阻”。 */
  function exits(blocked: Plan[]): Pick<Stuck, 'text' | 'actions'> | null {
    const first = blocked[0]
    if (!first?.by) return null
    const who = blocked.length > 1 ? `${blocked.length} 枚棋子` : tokens.nameOf(first.token), b = first.by
    const what = blockText(b)
    const again = (): Promise<MoveResult | null> => commitPlans(blocked.flatMap((p) => plan((p.subject as { tokenId: string }).tokenId, [p.want], { tactical: true, snap: false }) ?? []), 'move')
    const actions: Exit[] = [{ label: blocked.length > 1 ? `${blocked.length} 枚一起直接过去` : '直接过去', ghosts: ghostsOf(blocked), run: () => void teleport(blocked.map((p) => ({ id: (p.subject as { tokenId: string }).tokenId, at: p.want }))) }]
    for (const [i, p] of blocked.entries()) if (p.by && doorSeen(p.by) && blocked.findIndex((x) => x.by?.id === p.by!.id) === i) actions.push(doorExit(p.by, again))
    return { text: `${who}：${what}`, actions }
  }
  /** 一批一起落定：一次写入、一步撤销；交出账目；有人被挡住给出路。 */
  async function commitPlans(plans: readonly Plan[], intent: MoveIntent, lagged: readonly Plan[] = []): Promise<MoveResult | null> {
    const scene = map.current
    if (!scene) return null
    if (map.readOnly) { toast.error('这个窗口只能查看，不能移动棋子'); return null }
    unstick()
    const frame = sceneRectOf(scene as never)
    const moved = plans.filter((p) => p.path.length > 1 && (!!p.path.at(-1)!.up || Math.hypot(p.path.at(-1)!.x - p.path[0]!.x, p.path.at(-1)!.y - p.path[0]!.y) > 0.5))
    const behind = lagged.length ? { text: `${lagged.map((p) => tokens.nameOf(p.token)).join('、')}没跟上`, actions: [{ label: lagged.length > 1 ? `叫回 ${lagged.length} 名队员` : '叫过来', ghosts: ghostsOf(lagged), run: () => void teleport(lagged.map((p) => ({ id: (p.subject as { tokenId: string }).tokenId, at: p.want }))) }] } : null
    // 领队自己也被挡住：他的出路和 [叫过来] 都给
    const own = exits(plans.filter((p) => p.by && !lagged.some((x) => x.token._id === p.token._id)))
    const stopped = own && behind ? { text: `${own.text}；${behind.text}`, actions: [...own.actions, ...behind.actions] } : own ?? behind
    const show = (): void => { if (stopped) stick(stopped.text, stopped.actions, plans.map((p) => p.token._id)) }
    if (!moved.length) { show(); return null }
    const changes = moved.map((p) => {
      const end = p.path.at(-1)!, f = sizeOfBox(p.box)
      const heading = intent === 'move' && p.token.locked !== true && tokenFlags(p.token).autoTurn !== false ? lastHeading(p.path) : null
      return { scene: scene._id, id: p.token._id, token: { ...p.token, x: Math.round(end.x - f.width / 2 + frame.x), y: Math.round(end.y - f.height / 2 + frame.y), ...(end.up ? { elevation: Number(p.token.elevation ?? 0) + end.up } : {}), ...(heading !== null ? { rotation: heading } : {}) } }
    })
    const result: MoveResult = { id: ++serial, intent, actors: moved.map(actorOf) }
    const mark = map.undoMark()
    quiet = true
    try { await map.writeTokens(changes) } catch (e) { toast.error(`没移动成：${said(e)}`); return null } finally { quiet = false; seen = signature() }
    const step = map.undoMark()
    if (step && step !== mark) moveOfStep.set(step, result)
    lastMove.value = result
    notify({ kind: 'move', move: result })
    show()
    return result
  }
  /** 直接过去 / 传送：不撞墙、不记步数，账里只有终点。落点在松手时已经按当时的吸附算好，不再吸一次。 */
  function teleport(list: ReadonlyArray<{ id: string; at: Way }>): Promise<MoveResult | null> {
    const plans = list.flatMap(({ id, at }) => { const p = plan(id, [at], { tactical: false, snap: false }); return p ? [{ ...p, path: [p.path[0]!, p.want] }] : [] })
    return commitPlans(plans, 'teleport')
  }
  /** 拖一枚或几枚到落点：几枚各走各的、各自停。 */
  function moveTokens(list: ReadonlyArray<{ id: string; points: readonly Way[] }>, opts: MoveOpts): Promise<MoveResult | null> {
    const plans = list.flatMap((x) => plan(x.id, x.points, opts) ?? []), intent = opts.tactical ? 'move' : 'place'
    // 单独挪领队 = 带着队走；单独挪别的队员 = 这次跟随到此为止
    if (follow.value && plans.length === 1) {
      const team = leading(tokenFlags(plans[0]!.token).personId)
      if (team?.leader) { const more = followPlans(plans[0]!, opts); return commitPlans([...plans, ...more.plans], intent, more.lagged) }
      if (team) endFollow()
    }
    return commitPlans(plans, intent)
  }

  // ───────── 收拢的队伍（按一格算，速度取最慢的队员） ─────────
  const ONE: Box = { width: 1, height: 1 }
  function teamMode(who: string): MoveOption | null {
    const list = tokens.stateOfTeam(who).folded.flatMap((s) => optionsOf(s.token).filter((o) => o.id === spec.value?.modes[0]?.id))
    return list.sort((a, b) => a.feet - b.feet)[0] ?? null
  }
  function planTeam(who: string, points: readonly Pt[], opts: MoveOpts): (Omit<PlanCore, never> & { from: Pt }) | null {
    const marker = tokens.stateOfTeam(who).marker
    if (!marker?.point || !map.current || !points.length) return null
    const from = marker.point, want = centreOfDrop(points.at(-1)!, ONE, opts.snap), mode = teamMode(who)
    if (!opts.tactical) return { from, path: [from, want], want, mode, cost: null, distance: null, units: '', band: null, by: null }
    const ground = markerGround(), r = walk(from, [...points.slice(0, -1), want], ONE, mode, opts, ground)
    return { from, path: r.path, want, mode, ...measure(r.previewPath ?? r.path, ONE, mode, ground), by: r.by, ...(r.pending ? { pending: true } : {}), ...(r.previewPath ? { previewPath: r.previewPath, previewTail: r.previewTail, doorsToOpen: r.doorsToOpen } : {}) }
  }
  /** 收拢的队伍标记没有自己的高度：站在这一层地面上。 */
  const markerGround = (): number => groundOf(map.current, levelId())
  async function moveTeam(who: string, points: readonly Pt[], opts: MoveOpts): Promise<void> {
    const p = planTeam(who, points, opts)
    if (!p) return
    const end = p.path.at(-1)!, b = p.by
    unstick()
    const stopped = b ? { text: `队伍：${blockText(b)}`, actions: [{ label: '直接过去', ghosts: [ghostOf(p, ONE, '队伍', tokens.stateOfTeam(who).folded.slice(0, 1).map((s) => tokens.lookOf(s.token)))], run: () => void moveTeam(who, [p.want], { tactical: false, snap: opts.snap }) }, ...(doorSeen(b) ? [doorExit(b, () => moveTeam(who, [p.want], { tactical: true, snap: false }).then(() => lastMove.value))] : [])] } : null
    const show = (): void => { if (stopped) stick(stopped.text, stopped.actions) }
    if (Math.hypot(end.x - p.from.x, end.y - p.from.y) <= 0.5) { show(); return }
    const mark = map.undoMark()
    quiet = true
    try { await map.dragTeamToken(who, end) } finally { quiet = false; seen = signature() }
    const step = map.undoMark()
    if (!step || step === mark) return // 没写成，原因已经提示过
    const subject: MoveSubject = { kind: 'party-marker', who, memberIds: tokens.stateOfTeam(who).folded.flatMap((s) => tokenFlags(s.token).personId ?? []) }
    const cost = p.previewPath ? measure(p.path, ONE, p.mode, markerGround()).cost : p.cost // 停在门前：只记真走到的
    const result: MoveResult = { id: ++serial, intent: opts.tactical ? 'move' : 'place', actors: [{ subject, from: spotAt(p.from, markerGround()), to: spotAt(end, markerGround()), path: [...p.path], cells: cost?.cells ?? 0, cost: cost?.cost ?? 0, difficultExtra: cost?.extra ?? 0, ...(p.mode ? { mode: p.mode.id } : {}), ...(b ? { blocked: blockedOf(b) } : {}) }] }
    moveOfStep.set(step, result)
    lastMove.value = result
    notify({ kind: 'move', move: result })
    show()
  }

  // ───────── 高度（指令 §3.1） ─────────
  /** 升降一步 = 地图一格的距离；没网格的图按 5。 */
  const heightStep = computed(() => map.gridOn?.distance || 5)
  const groundHere = (t: TokenDoc): number => groundOf(map.current, typeof t.level === 'string' ? t.level : levelId())
  /** 离这一层地面多高。 */
  const aboveOf = (t: TokenDoc): number => Number(t.elevation ?? 0) - groundHere(t)
  /**
   * 改高度：几枚一次写、一步撤销；锁着的不动。merge = 连着按键、点 ±、滚轮时并成一步。
   * 原地升降也算一次移动（按移动方式算步数）。
   */
  async function setElevations(ids: readonly string[], next: (token: TokenDoc) => number, merge = true): Promise<boolean> {
    const scene = map.current
    if (!scene || map.readOnly) return false
    const found = ids.flatMap((id) => { const t = here(id); return t && t.locked !== true ? [t] : [] })
    const changed = found.flatMap((token) => { const to = Math.round(next(token) * 100) / 100; return Number.isFinite(to) && to !== Number(token.elevation ?? 0) ? [{ token, to }] : [] })
    if (!changed.length) return false
    const g = map.gridOn
    const actors = changed.map(({ token, to }): MoveActorResult => {
      const at = tokenCentre(scene, token), from = Number(token.elevation ?? 0), mode = modeOf(token)
      const cells = g ? spaceCells(0, 0, (to - from) / (g.distance || 5), diagonals.value).cells : 0
      return { subject: subjectOf(token), from: spotAt(at, from), to: spotAt(at, to), path: [at], cells, cost: cells * (mode?.surcharge ? 2 : 1), difficultExtra: 0, ...(mode ? { mode: mode.id } : {}) }
    })
    const mark = map.undoMark()
    quiet = true
    try { await map.writeTokens(changed.map(({ token, to }) => ({ scene: scene._id, id: token._id, token: { ...token, elevation: to } }))) } catch (e) { toast.error(`没改成：${said(e)}`); return false } finally { quiet = false; seen = signature() }
    const depth = map.drawHistory.past.length, earlier = mark ? moveOfStep.get(mark) : undefined
    if (merge) map.mergeSteps(mark, `elevation:${scene._id}:${[...ids].sort().join()}`)
    const result: MoveResult = { id: ++serial, intent: style.value === 'tactical' ? 'move' : 'place', actors }
    const step = map.undoMark()
    // 并成一步的：撤销时一次退到头，账也从第一次起步的高度算
    const merged = map.drawHistory.past.length < depth
    const startOf = (a: MoveActorResult): MoveActorResult => ({ ...a, from: earlier?.actors.find((x) => JSON.stringify(x.subject) === JSON.stringify(a.subject))?.from ?? a.from })
    if (step && step !== mark) moveOfStep.set(step, merged ? { ...result, actors: actors.map(startOf) } : result)
    lastMove.value = result
    notify({ kind: 'move', move: result })
    return true
  }
  const rise = (ids: readonly string[], feet: number): Promise<boolean> => setElevations(ids, (t) => Number(t.elevation ?? 0) + feet)
  /** 设成离地这么高；0 = 落地。 */
  const setAbove = (ids: readonly string[], above: number): Promise<boolean> => setElevations(ids, (t) => groundHere(t) + above, false)

  /** 只换楼层、绝对高度不变（高度尺里“已经到上一层的高度”那一步）。 */
  async function toLevel(ids: readonly string[], level: string): Promise<boolean> {
    const scene = map.current
    const found = ids.flatMap((id) => { const t = here(id); return t && t.locked !== true ? [t] : [] })
    if (!scene || !found.length || map.readOnly) return false
    const mark = map.undoMark(), from = levelId()
    quiet = true
    try { await map.writeTokens(found.map((token) => ({ scene: scene._id, id: token._id, token: { ...token, level } }))) } catch (e) { toast.error(`没移动成：${said(e)}`); return false } finally { quiet = false; seen = signature() }
    map.openLevel(level)
    const actors = found.map((token): MoveActorResult => {
      const at = tokenCentre(scene, token), elevation = Number(token.elevation ?? 0), base = { sceneId: scene._id, at, elevation }
      return { subject: subjectOf(token), from: { ...base, levelId: typeof token.level === 'string' ? token.level : from }, to: { ...base, levelId: level }, path: [at], cells: 0, cost: 0, difficultExtra: 0 }
    })
    const result: MoveResult = { id: ++serial, intent: 'teleport', actors }, step = map.undoMark()
    if (step && step !== mark) moveOfStep.set(step, result)
    lastMove.value = result
    notify({ kind: 'move', move: result })
    return true
  }

  // ───────── 移到别的层或别的图（§3.3 第 5 条） ─────────
  /**
   * 把这几枚搬到现在打开的图和楼层上，第一枚落在 at，其余保持相对位置。离地高度保留，笔记关联跟着走，一步撤销。
   * 是传送：不撞墙、不记步数。
   */
  async function sendHere(list: ReadonlyArray<{ scene: string; id: string }>, at: Pt, snap = true, spots?: readonly Pt[]): Promise<boolean> {
    const scene = map.current
    if (!scene) return false
    if (map.readOnly) { toast.error('这个窗口只能查看，不能移动棋子'); return false }
    const found = list.flatMap((x) => { const t = tokens.spot(x.scene, x.id); return t && t.token.locked !== true ? [{ from: x.scene, token: t.token }] : [] })
    const first = found[0]
    if (!first) { toast.info(list.length ? '位置锁着，先解开' : '这枚棋子已经不在了'); return false }
    const level = levelId(), frame = sceneRectOf(scene as never), origin = tokenCentre(map.scenes.find((s) => s._id === first.from), first.token)
    let whole = map.wholeMap as Record<string, unknown>
    const links: LinkPatch = { noteLinks: { remove: [], add: [] }, relLinks: { remove: [], add: [] } }
    const changes: Array<{ scene: string; id: string; token: Record<string, unknown> | null }> = []
    const actors: MoveActorResult[] = []
    for (const [i, { from, token }] of found.entries()) {
      const source = map.scenes.find((s) => s._id === from), was = tokenCentre(source, token)
      // spots = 调用方排好的左上角（画布坐标），和 list 里没锁的那几枚一一对应
      const spot = spots?.[i], top = spot ? { x: Math.round(spot.x + frame.x), y: Math.round(spot.y + frame.y) } : tokens.placeAt(scene._id, { x: at.x + was.x - origin.x, y: at.y + was.y - origin.y }, boxOf(token), snap)
      const elevation = carried(token.elevation, groundOf(source, token.level as string | undefined), groundOf(scene, level))
      // 复制出来的图里可能有同编号的棋子：换个编号，不盖掉它
      const id = from !== scene._id && tokens.spot(scene._id, token._id) ? docId() : token._id
      const next: TokenDoc = { ...token, _id: id, ...top, elevation, ...(level ? { level } : {}) }
      if (from !== scene._id) {
        changes.push({ scene: from, id: token._id, token: null })
        const patch = moveLinks(whole, tokenRef(from, token._id), tokenRef(scene._id, id))
        whole = applyLinkPatch(whole, patch)
        links.noteLinks.remove.push(...patch.noteLinks.remove); links.noteLinks.add.push(...patch.noteLinks.add)
        links.relLinks.remove.push(...patch.relLinks.remove); links.relLinks.add.push(...patch.relLinks.add)
      }
      changes.push({ scene: scene._id, id, token: next })
      const f = sizeOfBox(boxOf(token)), end = { x: top.x - frame.x + f.width / 2, y: top.y - frame.y + f.height / 2 }
      actors.push({ subject: subjectOf(next), from: { sceneId: from, levelId: typeof token.level === 'string' ? token.level : null, at: was, elevation: Number(token.elevation ?? 0) }, to: spotAt(end, elevation), path: [end], cells: 0, cost: 0, difficultExtra: 0 })
    }
    const mark = map.undoMark()
    quiet = true
    const moved = found.some((x) => x.from !== scene._id)
    try { await map.writeTokens(changes, moved ? links : undefined) } catch (e) { toast.error(`没移动成：${said(e)}`); return false } finally { quiet = false; seen = signature() }
    const result: MoveResult = { id: ++serial, intent: 'teleport', actors }
    const step = map.undoMark()
    if (step && step !== mark) moveOfStep.set(step, result)
    lastMove.value = result
    notify({ kind: 'move', move: result })
    return true
  }

  // ───────── 给 6C（指令 §5） ─────────
  /** 谁在哪看：当前图当前层的每枚棋子和收拢的队伍标记。 */
  function observers(): Observer[] {
    const scene = map.current
    if (!scene) return []
    const level = levelId()
    const own = ((scene as { tokens?: TokenDoc[] }).tokens ?? []).filter((t) => !level || !t.level || t.level === level)
      .map((t): Observer => ({ subject: subjectOf(t), sceneId: scene._id, levelId: level, at: tokenCentre(scene, t), elevation: Number(t.elevation ?? 0), rotation: Number(t.rotation ?? 0) }))
    const folded = tokens.teams.flatMap((team): Observer[] => {
      const s = tokens.stateOfTeam(team.who)
      return s.markerHere && s.marker?.point && s.folded.length ? [{ subject: { kind: 'party-marker', who: team.who, memberIds: s.folded.flatMap((x) => tokenFlags(x.token).personId ?? []) }, sceneId: scene._id, levelId: level, at: s.marker.point, elevation: markerGround(), rotation: 0 }] : []
    })
    return [...own, ...folded]
  }
  /** 什么挡视线：这一层每面墙的视线、光线、挡哪一侧、门开没开（同一个墙读取器，不按限知改）。 */
  const sightWalls = () => walls().map((w) => { const p = wallProps(w); return { id: w._id, c: w.c as [number, number, number, number], sight: p.sight, light: p.light, side: blockedSide(w), open: p.door > 0 && p.ds === 1 } })

  /** 别处改了位置（放置、传送、整队换图……）：也算一次移动，只有终点。 */
  let quiet = false, seen = ''
  const signature = (): string => JSON.stringify(observers().map((o) => [o.subject.kind === 'token' ? o.subject.tokenId : o.subject.who, o.sceneId, o.levelId, Math.round(o.at.x), Math.round(o.at.y), o.elevation]))
  watch(() => `${map.current?._id}|${map.level?._id}`, () => { unstick(); seen = signature(); notify({ kind: 'level' }) }, { immediate: true })
  watch(() => map.wholeMap, () => {
    if (quiet || map.stepping) return
    const now = signature()
    if (now === seen) return
    const before = new Map((JSON.parse(seen || '[]') as unknown[][]).map((r) => [r[0], r]))
    seen = now
    const actors = observers().flatMap((o): MoveActorResult[] => {
      const id = o.subject.kind === 'token' ? o.subject.tokenId : o.subject.who, was = before.get(id)
      if (was && was[3] === Math.round(o.at.x) && was[4] === Math.round(o.at.y) && was[5] === o.elevation) return []
      const to = { sceneId: o.sceneId, levelId: o.levelId, at: o.at, elevation: o.elevation }
      return [{ subject: o.subject, from: was ? { ...to, at: { x: Number(was[3]), y: Number(was[4]) }, elevation: Number(was[5]) } : to, to, path: [o.at], cells: 0, cost: 0, difficultExtra: 0 }]
    })
    if (actors.length) { lastMove.value = { id: ++serial, intent: 'teleport', actors }; notify({ kind: 'move', move: lastMove.value }) }
  }, { flush: 'post' })
  watch(() => map.drawHistory, (now, was) => {
    const undone = was.past.length && now.future.at(-1) === was.past.at(-1) ? was.past.at(-1)! : null
    const redone = was.future.length && now.past.at(-1) === was.future.at(-1) ? was.future.at(-1)! : null
    const step = undone ?? redone
    if (step) { seen = signature(); notify({ kind: undone ? 'undo' : 'redo', move: moveOfStep.get(step) ?? null }) }
  }, { flush: 'sync' })

  return {
    terrain, setDoor, wallById, walls, wallsAt, drawWalls, previewDoorway, addDoorway, previewResize, resizeDoor, moveCorner, removeWall, setPreset, setSense, setHeight, heightOf, flipWalls, setDoors, split, merge, removeWalls, copyWalls,
    autoRoute, follow, leading, followPlans, movesOf, optionsOf, modeOf, sharedOptions, setMode, style, setStyle, blockers, diagonals, plan, planTeam, teamMode, moveTokens, moveTeam, sendHere, heightStep, aboveOf, setElevations, rise, setAbove, toLevel, teleport, commitPlans, spread, stuck, unstick, lastMove, onNotice, observers, sightWalls,
  }
})
