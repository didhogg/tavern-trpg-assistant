// 地图 store（P8-1）：地图块的唯一写入口。界面只读这里交出的视图、只调这里的动作。
// 写法：组好场景原样对象 → 交结算小窗官方 Scene 类洗（frame/commands-map.ts）→ 纯函数放进 map 段（core/map/ops.ts）→ campaign.updateData。
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { useAppStore } from './app'
import { useCampaignStore } from './campaign'
import { mapViewOf } from './map-view'
import { MAP_FLAG, PARTY, backgroundOf, initialLevelOf, levelsOf, partyPosition, readMap, type LevelData, type SceneData } from '../core/map/data'
import { buildTree, breadcrumbOf, canSetParent, deleteImpactOf, flattenTree, searchMaps, subtreeOf } from '../core/map/tree'
import { addScene, clearPosition, deleteScene, replaceScene, setPosition, withSceneFlag } from '../core/map/ops'
import { searchItemsOf } from '../core/map/search-registry'
import { importerFor, type ImportPreview, type MapImport } from '../core/map/import-registry'
import { docId } from '../core/map/ids'
import type { MapSceneOp } from '../rules/kernel/frame/commands-map'

/** 导入放到哪里（导入弹窗「放到哪里」）。 */
export type ImportTarget =
  | { mode: 'new'; parent: string | null; name: string }
  | { mode: 'into'; scene: string; how: 'replace'; level: string }
  | { mode: 'into'; scene: string; how: 'level' }
  | { mode: 'into'; scene: string; how: 'player'; level: string }

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)

export const useMapStore = defineStore('map', () => {
  const app = useAppStore()
  const campaign = useCampaignStore()

  const raw = computed(() => (campaign.workspace?.data as Record<string, unknown> | undefined)?.map)
  const read = computed(() => readMap(raw.value))
  const scenes = computed(() => read.value.view.scenes)
  const problems = computed(() => read.value.problems)
  const tree = computed(() => buildTree(scenes.value))
  /** 树按显示顺序摊平（下拉用）。 */
  const flat = computed(() => flattenTree(tree.value))
  const byId = computed(() => new Map(scenes.value.map((s) => [s._id, s])))
  const party = computed(() => partyPosition(read.value.view))
  const ownerKey = computed(() => campaign.owner?.ownerKey ?? null)
  /** 本机状态（当前图、楼层、镜头……）；没有战役 = null。 */
  const local = computed(() => (ownerKey.value ? mapViewOf(ownerKey.value) : null))

  /** 当前看的图：本机记的那张还在就用它，否则树里第一张。 */
  const current = computed<SceneData | null>(() => {
    const id = local.value?.scene
    return (id && byId.value.get(id)) || tree.value[0]?.scene || null
  })
  const levels = computed<LevelData[]>(() => (current.value ? levelsOf(current.value) : []))
  /** 当前楼层：本机记的那层还在就用它，否则官方 initialLevel。 */
  const level = computed<LevelData | null>(() => {
    const s = current.value
    if (!s) return null
    const id = local.value?.levels[s._id]
    return levels.value.find((l) => l._id === id) ?? initialLevelOf(s)
  })
  const breadcrumb = computed(() => (current.value ? breadcrumbOf(scenes.value, current.value._id) : []))
  /** 面包屑 ▾：当前图下面的全部子图（缩进用 depth）。 */
  const subtree = computed(() => (current.value ? subtreeOf(scenes.value, current.value._id) : []))
  /** 顶栏搜索：当前图里可搜的东西（来源登记表；P8-1 为空 → 顶栏不显示搜索）。 */
  const searchItems = computed(() => searchItemsOf(current.value, level.value))
  const starred = computed(() => scenes.value.filter((s) => isObject(s.flags?.[MAP_FLAG]) && (s.flags[MAP_FLAG] as Record<string, unknown>).star === true))
  const readOnly = computed(() => campaign.readOnly)

  // ───────── 看（只改本机状态） ─────────
  function open(sceneId: string): void {
    const st = local.value
    if (!st || !byId.value.has(sceneId)) return
    st.scene = sceneId
  }
  function openLevel(levelId: string): void {
    const st = local.value, s = current.value
    if (st && s) st.levels[s._id] = levelId
  }
  function setSight(sight: 'full' | 'limited'): void { if (local.value) local.value.sight = sight }

  // ───────── 改（写存档） ─────────
  async function kernel<T extends MapSceneOp>(op: T): Promise<SceneData> {
    const key = ownerKey.value
    if (!key) throw new Error('还没有当前战役')
    const { session } = await app.svc().backend.kernel.session(key)
    return await session.call('mapScene', op) as SceneData
  }
  function write(fn: (map: unknown) => Record<string, unknown>): void {
    campaign.updateData((data) => ({ ...data, map: fn((data as Record<string, unknown>).map) }))
  }
  const sceneOrThrow = (id: string): SceneData => { const s = byId.value.get(id); if (!s) throw new Error(`找不到地图：${id}`); return s }
  const flagsFor = (parent: string | null, source: string | null) => ({ [MAP_FLAG]: { ...(parent ? { parent } : {}), ...(source ? { source } : {}) } })

  /** 新建一张图（空白或带底图），交回新编号；建好就切过去。 */
  async function create(input: { name: string; parent: string | null; image?: MapImport | null }): Promise<string> {
    if (input.parent && !byId.value.has(input.parent)) throw new Error('上级地图不存在')
    const _id = docId()
    const data: Record<string, unknown> = { _id, name: input.name.trim() || '新地图', flags: flagsFor(input.parent, input.image ? input.image.name : null), ...(input.image ? { width: input.image.width, height: input.image.height } : {}) }
    const scene = await kernel({ kind: 'create', data, background: input.image?.src ?? null })
    write((map) => addScene(map, scene))
    open(_id)
    return _id
  }

  /** 看文件（导入登记表认格式、读尺寸），给弹窗预览；不存任何东西。不认的格式 = null。 */
  async function inspectFile(file: File): Promise<{ label: string; preview: ImportPreview } | null> {
    const importer = importerFor(file)
    if (!importer) return null
    return { label: importer.label, preview: await importer.inspect(file) }
  }

  /** 真正导入一个文件（存图片），交回合同要的东西。 */
  async function readFile(file: File): Promise<MapImport> {
    const importer = importerFor(file)
    if (!importer) throw new Error(`这个格式还不能导入：${file.name}`)
    return importer.read(file, { storeBytes: (bytes, mime) => app.svc().assets.storeBytes(bytes, mime) })
  }

  /** 按「放到哪里」落地一次导入。 */
  async function placeImport(image: MapImport, target: ImportTarget): Promise<string> {
    if (target.mode === 'new') return create({ name: target.name, parent: target.parent, image })
    const s = sceneOrThrow(target.scene)
    if (target.how === 'level') {
      await addLevel(s._id, image)
    } else {
      const level = levelsOf(s).find((l) => l._id === target.level)
      if (!level) throw new Error('找不到这一层')
      if (target.how === 'replace') await setLevelImage(s._id, level._id, image)
      else await setPlayerImage(s._id, level._id, image.src)
    }
    open(s._id)
    return s._id
  }

  /** 改一张图的原样对象 → 交官方洗 → 写回。 */
  async function edit(id: string, change: (scene: Record<string, unknown>) => Record<string, unknown>): Promise<void> {
    const before = sceneOrThrow(id) as Record<string, unknown>
    const scene = await kernel({ kind: 'clean', data: change(structuredClone(before)) })
    write((map) => replaceScene(map, scene))
  }

  async function rename(id: string, name: string): Promise<void> {
    const n = name.trim()
    if (!n) throw new Error('名字不能为空')
    await edit(id, (s) => ({ ...s, name: n }))
  }

  async function setParent(id: string, parent: string | null): Promise<void> {
    if (!canSetParent(scenes.value, id, parent)) throw new Error('不能挂到自己或自己的下级下面')
    await edit(id, (s) => withSceneFlag(s, 'parent', parent ?? undefined))
  }

  async function toggleStar(id: string): Promise<void> {
    const on = isObject(sceneOrThrow(id).flags?.[MAP_FLAG]) && (sceneOrThrow(id).flags![MAP_FLAG] as Record<string, unknown>).star === true
    await edit(id, (s) => withSceneFlag(s, 'star', on ? undefined : true))
  }

  /** 换某层底图；空白图第一次放底图时顺带把场景尺寸设成图片尺寸。 */
  async function setLevelImage(id: string, levelId: string, image: MapImport): Promise<void> {
    const wasBlank = !levelsOf(sceneOrThrow(id)).some((l) => backgroundOf(l))
    await edit(id, (s) => ({
      ...s,
      ...(wasBlank ? { width: image.width, height: image.height } : {}),
      levels: (s.levels as Record<string, unknown>[]).map((l) => (l._id === levelId ? { ...l, background: { ...(isObject(l.background) ? l.background : {}), src: image.src } } : l)),
    }))
  }

  /** 设 / 清某层的玩家版（src = null 清掉）。 */
  async function setPlayerImage(id: string, levelId: string, src: string | null): Promise<void> {
    await edit(id, (s) => ({ ...s, levels: (s.levels as Record<string, unknown>[]).map((l) => (l._id === levelId ? withSceneFlag(l, 'playerImage', src ?? undefined) : l)) }))
  }

  /** 加一层（官方默认名），可带底图；加完切到新层。 */
  async function addLevel(id: string, image?: MapImport | null): Promise<string> {
    const before = sceneOrThrow(id)
    const levelId = docId()
    const wasBlank = !levelsOf(before).some((l) => backgroundOf(l))
    const data = image && wasBlank ? { ...before, width: image.width, height: image.height } : before
    const scene = await kernel({ kind: 'addLevel', data: data as Record<string, unknown>, level: { _id: levelId, src: image?.src ?? null } })
    write((map) => replaceScene(map, scene))
    if (local.value) local.value.levels[id] = levelId
    return levelId
  }

  /** 楼层改名（官方 Level.name 不能为空）。 */
  async function renameLevel(id: string, levelId: string, name: string): Promise<void> {
    const n = name.trim()
    if (!n) throw new Error('名字不能为空')
    await edit(id, (x) => ({ ...x, levels: (x.levels as Record<string, unknown>[]).map((l) => (l._id === levelId ? { ...l, name: n } : l)) }))
  }

  /** 删一层（至少留一层）。 */
  async function removeLevel(id: string, levelId: string): Promise<void> {
    const s = sceneOrThrow(id)
    if (levelsOf(s).length <= 1) throw new Error('至少要留一层')
    await edit(id, (x) => ({ ...x, levels: (x.levels as Record<string, unknown>[]).filter((l) => l._id !== levelId), ...(x.initialLevel === levelId ? { initialLevel: null } : {}) }))
  }

  /** 楼层排序：按给的编号顺序重排官方 sort（下面的在前）。 */
  async function orderLevels(id: string, order: string[]): Promise<void> {
    await edit(id, (x) => ({ ...x, levels: (x.levels as Record<string, unknown>[]).map((l) => ({ ...l, sort: Math.max(0, order.indexOf(String(l._id))) })) }))
  }

  /** 删图影响（确认弹窗用）。 */
  const deleteImpact = (id: string) => deleteImpactOf(scenes.value, read.value.view.positions, id)

  /** 删图（下级上移一级；队伍在这张图上 → 变「还没放」）。上移的下级逐张交官方洗。 */
  async function remove(id: string): Promise<void> {
    const { map, movedUp } = deleteScene(raw.value, id)
    const after = readMap(map).view.scenes
    let next: Record<string, unknown> = map
    for (const child of movedUp) {
      const s = after.find((x) => x._id === child)
      if (s) next = replaceScene(next, await kernel({ kind: 'clean', data: s as Record<string, unknown> }))
    }
    write(() => next)
    if (local.value?.scene === id) local.value.scene = null
  }

  // ───────── 我的位置（P8-1 修订 §8-4：只有两个入口——右栏「我的位置」点地图放置；P8-2 起详情页 [移动到这里]） ─────────
  /** 放到当前图当前层的某个点（像素坐标，必须在图内）。 */
  function placeParty(point: { x: number; y: number }): void {
    const s = current.value
    if (!s) throw new Error('还没有打开地图')
    if (!level.value || !backgroundOf(level.value)) throw new Error('这层还没有底图，导入底图后才能放位置')
    const w = s.width ?? 0, h = s.height ?? 0
    if (!(point.x >= 0 && point.y >= 0 && point.x <= w && point.y <= h)) throw new Error('要点在地图里面')
    write((map) => setPosition(map, PARTY, { scene: s._id, level: level.value!._id, point: { x: Math.round(point.x), y: Math.round(point.y) } }))
  }
  function clearParty(): void { write((map) => clearPosition(map, PARTY)) }
  /** 画布要居中到的点（每次请求换一个 n，画布看到就移过去）。 */
  const focus = ref<{ x: number; y: number; n: number } | null>(null)
  /** 跳到我的位置：打开那张图和那层，有点就居中。 */
  function locateParty(): void {
    const p = party.value
    if (!p || !byId.value.has(p.scene)) return
    open(p.scene)
    if (p.level && local.value) local.value.levels[p.scene] = p.level
    if (p.point) focus.value = { x: p.point.x, y: p.point.y, n: (focus.value?.n ?? 0) + 1 }
  }

  const search = (text: string) => searchMaps(scenes.value, text)
  const partyScene = computed(() => (party.value ? byId.value.get(party.value.scene) ?? null : null))
  const partyLevel = computed(() => (partyScene.value && party.value?.level ? levelsOf(partyScene.value).find((l) => l._id === party.value!.level) ?? null : null))
  /** 当前画布上要画的我的位置（同一张图、同一层、有点）。 */
  const partyMarker = computed(() => {
    const p = party.value
    if (!p?.point || p.scene !== current.value?._id) return null
    if (p.level && p.level !== level.value?._id) return null
    return p.point
  })

  return {
    scenes, problems, tree, flat, current, levels, level, breadcrumb, subtree, searchItems, starred, party, partyScene, partyLevel, partyMarker, focus, local, readOnly, PARTY,
    open, openLevel, setSight, create, inspectFile, readFile, placeImport, rename, setParent, toggleStar, setLevelImage, setPlayerImage, addLevel, renameLevel, removeLevel, orderLevels,
    deleteImpact, remove, placeParty, clearParty, locateParty, search, canSetParent: (id: string, parent: string | null) => canSetParent(scenes.value, id, parent),
  }
})
