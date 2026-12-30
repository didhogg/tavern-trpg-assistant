// 画楼梯与改通向（6C-1b §3）。数据规则在 core/map/stair-edits.ts；形状的改法和明暗区是同一套（light-tool.ts）。
import { defineStore } from 'pinia'
import { computed } from 'vue'
import { docId } from '../../core/map/ids'
import { levelsOf } from '../../core/map/data'
import { gridOf, type Pt } from '../../core/map/grid'
import { sceneRectOf } from '../../core/map/scene-frame'
import { tokenFootprint } from '../../core/map/space-place'
import { middleOf, landingOf } from '../../core/map/stairs'
import { zoneOutline } from '../../core/map/dark-zones'
import { defaultFloor, elevationOfStair, floorsOf, floorsTicked, isStair, linksOf, newStair, nextStairName, removeStair, sameMapStairLabel, unlinkStairs, withElevation, withFloors, withLink, type Link, type RegionChange, type RegionDoc, type StairElevation } from '../../core/map/stair-edits'
import { useMapStore } from '../../stores/map'
import { useMapTokensStore } from '../../stores/map-tokens'
import { useToastStore } from '../../stores/toast'
import { armed } from './token/placing'
import { askPlace } from './pick-place'
import { useMapTools } from './tools'

type SceneLike = Record<string, unknown> & { _id: string; name?: string; regions?: RegionDoc[] }

export const useStairTool = defineStore('stair-tool', () => {
  const map = useMapStore(), toast = useToastStore()
  const scenes = (): SceneLike[] => map.scenes as unknown as SceneLike[]
  const scene = computed(() => map.current as unknown as SceneLike | null)
  const picked = (kind: string): string | null => (map.pickedThing?.startsWith(`${kind}:`) ? map.pickedThing.slice(kind.length + 1) : null)
  const doc = computed(() => { const id = picked('regions'), r = id ? scene.value?.regions?.find((x) => x._id === id) : undefined; return r && isStair(r) ? r : null })
  /** 旧 Levels 插件画的楼梯（在绘图里）：能走，不能在这里改。 */
  const oldOne = computed(() => {
    const id = picked('drawings'), d = id ? ((scene.value as { drawings?: Array<{ _id: string; flags?: { levels?: { drawingMode?: unknown } } }> } | null)?.drawings ?? []).find((x) => x._id === id) : undefined
    return [2, 21, 22, 3].includes(Number(d?.flags?.levels?.drawingMode))
  })
  const levelIds = computed(() => (scene.value ? levelsOf(scene.value as never).map((l) => l._id) : []))
  const here = computed(() => (levelIds.value.length > 1 ? map.level?._id ?? null : null))
  /** 除本层外的每一层，从低到高。 */
  const floors = computed(() => (here.value ? floorsOf(levelsOf(scene.value as never)).filter((f) => f.id !== here.value) : []))
  const ticked = computed(() => (doc.value && here.value ? floorsTicked(doc.value, here.value, levelIds.value) : []))
  /** 通到别处的每一条；scene 空 = 那张图（或那块区域）没导入。 */
  const links = computed(() => (doc.value && scene.value ? linksOf(doc.value, scene.value._id).map((to) => {
    const target = scenes().find((s) => s._id === to.scene), far = target?.regions?.find((r) => r._id === to.region), found = !!far
    return { to, key: `${to.scene}.${to.region}`, found, label: !found ? '那张图还没导入' : to.scene === scene.value!._id ? `去 ${sameMapStairLabel(far)}` : `去 ${target!.name || '另一张图'}` }
  }) : []))
  const elevation = computed<StairElevation>(() => elevationOfStair(doc.value))
  const linked = computed(() => ticked.value.length > 0 || links.value.length > 0)

  async function write(changes: RegionChange[]): Promise<boolean> {
    if (map.readOnly || !changes.length) return false
    try { await map.writeRegions(changes); return true } catch (e) { toast.push('error', `没能保存：${e instanceof Error ? e.message : String(e)}`); return false }
  }
  const frameOf = (s: SceneLike): { x: number; y: number } => sceneRectOf(map.asWritten(s as never) as never)

  /** 画一个（画布坐标的一圈）。 */
  async function add(ring: ReadonlyArray<Pt>): Promise<string | null> {
    const s = scene.value
    if (!s) return null
    const f = frameOf(s), id = docId(), level = here.value
    let made = newStair({ region: id }, ring.map((p) => ({ x: p.x + f.x, y: p.y + f.y })), nextStairName(s.regions ?? []), level)
    const up = level ? defaultFloor(levelsOf(s as never), level) : null
    if (level && up) made = withFloors(made, level, [up], docId())
    return await write([{ scene: s._id, id, doc: made }]) ? id : null
  }
  async function toggleFloor(floor: string): Promise<void> {
    const r = doc.value, level = here.value
    if (!r || !level) return
    const next = ticked.value.includes(floor) ? ticked.value.filter((l) => l !== floor) : [...ticked.value, floor]
    await write([{ scene: scene.value!._id, id: r._id, doc: withFloors(r, level, next, docId()) }])
  }
  async function unlink(to: Link): Promise<void> {
    if (doc.value) await write(unlinkStairs(scenes(), { scene: scene.value!._id, region: doc.value._id }, to))
  }
  async function remove(): Promise<boolean> {
    const r = doc.value
    if (!r || !await write(removeStair(scenes(), { scene: scene.value!._id, region: r._id }))) return false
    map.clearSelection()
    return true
  }
  /** 打开另一头那张图那一层，选中对面的楼梯。 */
  function select(sceneId: string, region: string): void {
    const tools = useMapTools()
    tools.select('draw'); tools.setDrawMode('select'); map.clearMulti(); map.openSceneObject('regions', region)
    void sceneId
  }
  function open(to: Link): void {
    const land = landingOf(scenes(), to, map.level?._id ?? null)
    if (!land) return
    map.open(to.scene)
    if (land.level && levelsOf(map.current as never).length) map.openLevel(land.level)
    const f = sceneRectOf(map.current as never), middle = middleOf(land.polygons)
    select(to.scene, to.region)
    map.focusOn({ x: middle.x - f.x, y: middle.y - f.y })
  }
  async function setElevation(to: StairElevation): Promise<void> {
    const r = doc.value, s = scene.value
    if (!r || !s) return
    const cur = elevationOfStair(r)
    if (cur.bottom === to.bottom && cur.top === to.top) return
    await write([{ scene: s._id, id: r._id, doc: withElevation(r, to) }])
  }
  function armPlace(from: SceneLike, r: RegionDoc, targetScene: string, targetLevel: string | null): void {
    // 外接框占几格：按这张图的格子量，再换成那张图的格子
    const ring = zoneOutline(r), xs = ring?.map((p) => p[0]) ?? [], ys = ring?.map((p) => p[1]) ?? [], cellFrom = gridOf(from as never)?.size || 100
    const cells = ring ? { width: (Math.max(...xs) - Math.min(...xs)) / cellFrom, height: (Math.max(...ys) - Math.min(...ys)) / cellFrom } : { width: 1, height: 1 }
    const tools = useMapTools(), tokens = useMapTokensStore()
    tools.exit()
    if (targetScene !== from._id) map.open(targetScene)
    if (targetLevel) map.openLevel(targetLevel)
    const box = (at: Pt, snap: boolean) => {
      const to = scene.value!, grid = gridOf(to as never), cell = grid?.size || 100, width = cells.width * cell, height = cells.height * cell, f = sceneRectOf(to as never)
      const count = { width: Math.max(1, Math.round(cells.width)), height: Math.max(1, Math.round(cells.height)) }, foot = tokenFootprint({ x: 0, y: 0, ...count }, grid)
      const top = tokens.placeAt(to._id, at, count, snap)
      return { x: top.x - f.x + (foot.width - width) / 2, y: top.y - f.y + (foot.height - height) / 2, width, height }
    }
    armed.value = {
      label: String(r.name || '楼梯'), size: 1, ghost: box,
      run: async (at, snap) => {
        const to = scene.value, mine = scenes().find((s) => s._id === from._id)?.regions?.find((x) => x._id === r._id)
        if (!to || !mine) { toast.push('error', '原来那个楼梯已经不在了，没有建'); return }
        const b = box(at, snap), f = frameOf(to), id = docId(), level = levelsOf(to as never).length > 1 ? map.level?._id ?? null : null
        const near: Link = { scene: from._id, region: r._id }, far: Link = { scene: to._id, region: id }
        const made = withLink(newStair({ region: id }, [[0, 0], [1, 0], [1, 1], [0, 1]].map(([u, v]) => ({ x: b.x + f.x + u! * b.width, y: b.y + f.y + v! * b.height })), nextStairName(to.regions ?? []), level), near, docId())
        if (await write([{ scene: from._id, id: r._id, doc: withLink(mine, far, docId()) }, { scene: to._id, id, doc: made }])) select(to._id, id)
      },
    }
  }
  /** 连到本图另一处：免弹选图窗，直接在当前画布落点并双向连通。 */
  function connectHere(): void {
    const from = scene.value, r = doc.value
    if (!from || !r || map.readOnly) return
    armPlace(from, r, from._id, here.value)
  }
  /** 连到别的地图：挑图 → 跳过去点一下落在哪 → 那边建一个同样大小的，两头互指，停在那边。 */
  async function connect(): Promise<void> {
    const from = scene.value, r = doc.value
    if (!from || !r || map.readOnly) return
    const got = await askPlace('这个楼梯通到哪张图，选好再点楼梯落在哪', { title: '通到…', same: '（这张图的另一处）' })
    if (!got) return
    armPlace(from, r, got.scene, got.level)
  }
  return { doc, oldOne, floors, ticked, links, linked, elevation, add, toggleFloor, setElevation, unlink, remove, open, connectHere, connect }
})
