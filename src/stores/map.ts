// 地图 store（P8-1）：地图块的唯一写入口。界面只读这里交出的视图、只调这里的动作。
// 写法：组好场景原样对象 → 交结算小窗官方 Scene 类洗（frame/commands-map.ts）→ 纯函数放进 map 段（core/map/ops.ts）→ campaign.updateData。
import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { useAppStore } from './app'
import { useCampaignStore } from './campaign'
import { mapViewOf } from './map-view'
import { DEFAULT_ATLAS_ID, DEFAULT_ATLAS_NAME, MAP_FLAG, PARTY, atlasFolder, backgroundOf, initialLevelOf, isBlank, levelsOf, partyPosition, readMap, type FolderData, type LevelData, type SceneData } from '../core/map/data'
import { buildTree, breadcrumbOf, canSetParent, deleteImpactOf, flattenTree, searchMaps, subtreeOf } from '../core/map/tree'
import { addScene, clearPosition, deleteScene, replaceScene, setPosition, withSceneFlag } from '../core/map/ops'
import { addFolder, atlasDeleteImpactOf, atlasOfScene, atlasesOf, deleteAtlas, moveSceneToAtlas, replaceFolder, scenesIn } from '../core/map/atlas'
import { searchItemsOf } from '../core/map/search-registry'
import { importerFor, type ImportPreview, type MapImport } from '../core/map/import-registry'
import { docId } from '../core/map/ids'
import type { MapFolderOp, MapSceneOp } from '../rules/kernel/frame/commands-map'

/** 导入放到哪里（导入弹窗「放到哪里」）。 */
export type ImportTarget =
  | { mode: 'new'; atlas: string; parent: string | null; name: string }
  | { mode: 'into'; scene: string; how: 'replace'; level: string }
  | { mode: 'into'; scene: string; how: 'level' }
  | { mode: 'into'; scene: string; how: 'player'; level: string }

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)

export const useMapStore = defineStore('map', () => {
  const app = useAppStore()
  const campaign = useCampaignStore()

  const raw = computed(() => (campaign.workspace?.data as Record<string, unknown> | undefined)?.map)
  const read = computed(() => readMap(raw.value))
  const view = computed(() => read.value.view)
  /** 全部地图（所有地图集）。 */
  const scenes = computed(() => view.value.scenes)
  const problems = computed(() => read.value.problems)
  /** 树按显示顺序摊平（下拉用）。 */
  const flat = computed(() => flattenTree(tree.value))
  const byId = computed(() => new Map(scenes.value.map((s) => [s._id, s])))
  const party = computed(() => partyPosition(read.value.view))
  const ownerKey = computed(() => campaign.owner?.ownerKey ?? null)
  /** 本机状态（当前图、楼层、镜头……）；没有战役 = null。 */
  const local = computed(() => (ownerKey.value ? mapViewOf(ownerKey.value) : null))

  // ───────── 地图集（UNIT 2a 补：官方顶层场景文件夹；地图树、面包屑、搜索、位置链都只在当前集里算） ─────────
  /** 地图集（官方 sort 顺序）。 */
  const atlasList = computed(() => atlasesOf(view.value))
  /** 管理弹窗里的顺序（手动 / 按名称，本机记）。 */
  const atlasesShown = computed(() => atlasesOf(view.value, local.value?.atlasOrder ?? 'manual'))
  const atlasOf = (s: SceneData): string | null => atlasOfScene(view.value, s)
  /** 未归类（兜底：folder 空或指向不存在的文件夹）。 */
  const loose = computed(() => scenesIn(view.value, null))
  /** 当前地图集编号：本机记的还在就用它，否则当前图所在的集，否则第一个集（null = 没有地图集，只剩未归类）。 */
  const atlasId = computed<string | null>(() => {
    const st = local.value
    if (st?.atlas && atlasList.value.some((a) => a._id === st.atlas)) return st.atlas
    const sc = st?.scene ? byId.value.get(st.scene) : null
    if (sc) return atlasOf(sc)
    return atlasList.value[0]?._id ?? null
  })
  const atlas = computed<FolderData | null>(() => atlasList.value.find((a) => a._id === atlasId.value) ?? null)
  const atlasScenes = computed(() => scenesIn(view.value, atlasId.value))
  const tree = computed(() => buildTree(atlasScenes.value))
  /** 有没有任何地图或地图集（起手态判断）。 */
  const hasAny = computed(() => scenes.value.length > 0 || atlasList.value.length > 0)

  /** 当前看的图：本机记的那张在当前集里就用它，否则这个集上次看的，否则树里第一张。 */
  const current = computed<SceneData | null>(() => {
    const inAtlas = new Set(atlasScenes.value.map((s) => s._id))
    const id = local.value?.scene
    if (id && inAtlas.has(id)) return byId.value.get(id) ?? null
    const last = atlasId.value ? local.value?.lastScene[atlasId.value] : undefined
    if (last && inAtlas.has(last)) return byId.value.get(last) ?? null
    return tree.value[0]?.scene ?? null
  })
  const levels = computed<LevelData[]>(() => (current.value ? levelsOf(current.value) : []))
  /** 当前楼层：本机记的那层还在就用它，否则官方 initialLevel。 */
  const level = computed<LevelData | null>(() => {
    const s = current.value
    if (!s) return null
    const id = local.value?.levels[s._id]
    return levels.value.find((l) => l._id === id) ?? initialLevelOf(s)
  })
  const breadcrumb = computed(() => (current.value ? breadcrumbOf(atlasScenes.value, current.value._id) : []))
  /** 面包屑 ▾：当前图下面的全部子图（缩进用 depth）。 */
  const subtree = computed(() => (current.value ? subtreeOf(atlasScenes.value, current.value._id) : []))
  /** 顶栏搜索：当前图里可搜的东西（来源登记表；P8-1 为空 → 顶栏不显示搜索）。 */
  const searchItems = computed(() => searchItemsOf(current.value, level.value))
  const readOnly = computed(() => campaign.readOnly)

  // ───────── 看（只改本机状态） ─────────
  /** 打开一张图（在别的地图集 = 顺带切过去）。 */
  function open(sceneId: string): void {
    const st = local.value
    const s = byId.value.get(sceneId)
    if (!st || !s) return
    const a = atlasOf(s)
    st.scene = sceneId
    st.atlas = a
    if (a) st.lastScene[a] = sceneId
  }
  /** [加载地图集]：回到这个集上次看的图；没有 = 树里第一张；空集 = 空集画面。 */
  function loadAtlas(id: string): void {
    const st = local.value
    if (!st || !atlasList.value.some((a) => a._id === id)) return
    // 先记下当前集正在看的图（旧存档迁移来的、或从没点过树的，本机还没记过）
    if (atlasId.value && current.value) st.lastScene[atlasId.value] = current.value._id
    const list = scenesIn(view.value, id)
    const last = st.lastScene[id]
    st.atlas = id
    st.scene = last && list.some((s) => s._id === last) ? last : buildTree(list)[0]?.scene._id ?? null
  }
  /** 某个地图集里的树（导入页 / 设置页的下拉按所选集过滤）。 */
  const flatIn = (id: string | null) => flattenTree(buildTree(scenesIn(view.value, id)))
  const atlasName = (id: string | null) => atlasList.value.find((a) => a._id === id)?.name ?? '未归类'
  function openLevel(levelId: string): void {
    const st = local.value, s = current.value
    if (st && s) st.levels[s._id] = levelId
  }
  function setSight(sight: 'full' | 'limited'): void { if (local.value) local.value.sight = sight }

  // ───────── 界面态（UNIT 0；本机，切页面 / 关窗口再回来都在。工具、工作台按登记表开关，见 ui/map/shell.ts） ─────────
  const ui = computed(() => local.value?.ui ?? null)
  /** 选中的东西（只认当前这张图上的）。 */
  const selected = computed(() => { const sel = ui.value?.selected; return sel && sel.scene === current.value?._id ? sel : null })
  function select(kind: string, id: string): void { const u = ui.value, s = current.value; if (u && s) u.selected = { kind, id, scene: s._id } }
  function clearSelection(): void { if (ui.value) ui.value.selected = null }
  /** 当前这层能不能放我的位置（不能 = 原因）。 */
  const placeBlocker = computed<string | null>(() => {
    const s = current.value
    if (!s) return '先打开一张地图'
    if (isBlank(s)) return '这张图还没有底图，导入底图后才能放位置'
    if (!level.value || !backgroundOf(level.value)) return '这一层还没有底图，换一层或先放底图'
    return null
  })
  /** 进入 / 退出「点地图放我的位置」（顶中引导条）。 */
  function startPicking(): void { if (ui.value && !placeBlocker.value && !readOnly.value) ui.value.picking = true }
  function stopPicking(): void { if (ui.value) ui.value.picking = false }
  // 换图 / 换层：退出放位置；换图清掉选中。第一次算出当前图（刚打开、刚读进来）不算换图，保留上次的界面态。
  watch(() => [current.value?._id ?? null, level.value?._id ?? null] as const, ([scene, lv], [oldScene, oldLv]) => {
    const u = ui.value
    if (!u || oldScene === null) return
    if (scene !== oldScene || lv !== oldLv) u.picking = false
    if (scene !== oldScene) u.selected = null
  })

  // ───────── 改（写存档） ─────────
  async function kernel<T extends MapSceneOp>(op: T): Promise<SceneData> {
    const key = ownerKey.value
    if (!key) throw new Error('还没有当前战役')
    const { session } = await app.svc().backend.kernel.session(key)
    return await session.call('mapScene', op) as SceneData
  }
  async function kernelFolder(op: MapFolderOp): Promise<Record<string, unknown>> {
    const key = ownerKey.value
    if (!key) throw new Error('还没有当前战役')
    const { session } = await app.svc().backend.kernel.session(key)
    return await session.call('mapFolder', op) as Record<string, unknown>
  }
  function write(fn: (map: unknown) => Record<string, unknown>): void {
    campaign.updateData((data) => ({ ...data, map: fn((data as Record<string, unknown>).map) }))
  }
  const sceneOrThrow = (id: string): SceneData => { const s = byId.value.get(id); if (!s) throw new Error(`找不到地图：${id}`); return s }
  const flagsFor = (parent: string | null, source: string | null) => ({ [MAP_FLAG]: { ...(parent ? { parent } : {}), ...(source ? { source } : {}) } })

  /** 新建一张图（空白或带底图），交回新编号；建好就切过去。atlas 不给 = 当前地图集（一个集都没有 → 自动建「默认地图集」）。 */
  async function create(input: { name: string; parent: string | null; atlas?: string | null; image?: MapImport | null }): Promise<string> {
    const folder = input.atlas ?? atlasId.value ?? await createAtlas(DEFAULT_ATLAS_NAME)
    if (!atlasList.value.some((a) => a._id === folder)) throw new Error('地图集不存在')
    if (input.parent) {
      const p = byId.value.get(input.parent)
      if (!p) throw new Error('上级地图不存在')
      if (atlasOf(p) !== folder) throw new Error('上级地图要在同一个地图集里')
    }
    const _id = docId()
    const data: Record<string, unknown> = { _id, name: input.name.trim() || '新地图', folder, flags: flagsFor(input.parent, input.image ? input.image.name : null), ...(input.image ? { width: input.image.width, height: input.image.height } : {}) }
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
    if (target.mode === 'new') return create({ name: target.name, parent: target.parent, atlas: target.atlas, image })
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

  /** 改上级：只能在同一个地图集里选（加上不能挂到自己和下级下面）。 */
  const canParent = (id: string, parent: string | null): boolean => {
    const s = byId.value.get(id)
    if (!s) return false
    if (parent === null) return true
    const p = byId.value.get(parent)
    return !!p && atlasOf(p) === atlasOf(s) && canSetParent(scenesIn(view.value, atlasOf(s)), id, parent)
  }
  async function setParent(id: string, parent: string | null): Promise<void> {
    if (!canParent(id, parent)) throw new Error('上级只能选同一个地图集里的图，且不能是自己或自己的下级')
    await edit(id, (s) => withSceneFlag(s, 'parent', parent ?? undefined))
  }

  // ───────── 地图集的增删改（官方 Folder 交官方类洗） ─────────
  /** 新建地图集，交回编号。自动建默认集时用固定编号（和迁移出来的一致；已占用就随机）。 */
  async function createAtlas(name: string, description = ''): Promise<string> {
    const n = name.trim()
    if (!n) throw new Error('地图集名字不能为空')
    const fixed = n === DEFAULT_ATLAS_NAME && !view.value.folders.some((f) => f._id === DEFAULT_ATLAS_ID)
    const _id = fixed ? DEFAULT_ATLAS_ID : docId()
    const top = Math.max(0, ...atlasList.value.map((a) => a.sort ?? 0))
    const folder = await kernelFolder({ kind: 'clean', data: { ...atlasFolder(_id, n, top + 1), description } })
    write((map) => addFolder(map, folder))
    return _id
  }
  const folderOrThrow = (id: string): Record<string, unknown> => { const f = (readMap(raw.value).view.folders.find((x) => x._id === id)); if (!f) throw new Error('找不到这个地图集'); return f as Record<string, unknown> }
  async function editAtlas(id: string, change: { name?: string; description?: string }): Promise<void> {
    if (change.name !== undefined && !change.name.trim()) throw new Error('地图集名字不能为空')
    const before = folderOrThrow(id)
    const folder = await kernelFolder({ kind: 'clean', data: { ...structuredClone(before), ...(change.name !== undefined ? { name: change.name.trim() } : {}), ...(change.description !== undefined ? { description: change.description } : {}) } })
    write((map) => replaceFolder(map, folder))
  }
  /** 地图集手动排序：按给的编号顺序写官方 sort。 */
  async function orderAtlases(order: string[]): Promise<void> {
    let next: Record<string, unknown> = raw.value as Record<string, unknown>
    for (const [i, id] of order.entries()) next = replaceFolder(next, await kernelFolder({ kind: 'clean', data: { ...structuredClone(folderOrThrow(id)), sort: (i + 1) * 100 } }))
    write(() => next)
  }
  /** 改了 folder / 上级的图逐张交官方洗。 */
  async function cleanScenes(map: Record<string, unknown>, ids: string[]): Promise<Record<string, unknown>> {
    let next = map
    const after = readMap(map).view.scenes
    for (const id of ids) { const s = after.find((x) => x._id === id); if (s) next = replaceScene(next, await kernel({ kind: 'clean', data: s as Record<string, unknown> })) }
    return next
  }
  /** 挪到别的地图集：withChildren = 连子图一起（父子不变）；false = 只挪本张（子图留原集、上移一级）。 */
  async function moveToAtlas(id: string, target: string, withChildren: boolean): Promise<void> {
    const { map, changed } = moveSceneToAtlas(raw.value, id, target, withChildren)
    const next = await cleanScenes(map, changed)
    write(() => next)
    if (local.value?.scene === id && withChildren) local.value.atlas = target
  }
  const atlasDeleteImpact = (id: string) => atlasDeleteImpactOf(view.value, id)
  /** 删地图集：moveTo = 图转去这个集；null = 连图一起删。 */
  async function removeAtlas(id: string, moveTo: string | null): Promise<void> {
    const { map, changed } = deleteAtlas(raw.value, id, moveTo)
    const next = await cleanScenes(map, changed)
    write(() => next)
    const st = local.value
    if (st) { delete st.lastScene[id]; if (st.atlas === id) { st.atlas = moveTo ?? null } }
  }
  function setAtlasOrder(order: 'manual' | 'name'): void { if (local.value) local.value.atlasOrder = order }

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
    if (placeBlocker.value) throw new Error(placeBlocker.value)
    const w = s.width ?? 0, h = s.height ?? 0
    if (!(point.x >= 0 && point.y >= 0 && point.x <= w && point.y <= h)) throw new Error('要点在地图里面')
    write((map) => setPosition(map, PARTY, { scene: s._id, level: level.value!._id, point: { x: Math.round(point.x), y: Math.round(point.y) } }))
    stopPicking()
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

  /** 左栏搜索：只搜当前地图集。 */
  const search = (text: string) => searchMaps(atlasScenes.value, text)
  /** 我的位置所在的地图集（显示「集 · 图 · 层」用）。 */
  const partyAtlas = computed(() => { const s = party.value ? byId.value.get(party.value.scene) : null; return s ? atlasList.value.find((a) => a._id === atlasOf(s)) ?? null : null })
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
    scenes, problems, tree, flat, current, levels, level, breadcrumb, subtree, searchItems, party, partyScene, partyLevel, partyAtlas, partyMarker, focus, local, readOnly, PARTY,
    atlasList, atlasesShown, atlasId, atlas, atlasScenes, loose, hasAny, atlasOf, atlasName, flatIn,
    open, loadAtlas, openLevel, setSight, create, inspectFile, readFile, placeImport, rename, setParent, setLevelImage, setPlayerImage, addLevel, renameLevel, removeLevel, orderLevels,
    deleteImpact, remove, placeParty, clearParty, locateParty, search, canSetParent: canParent,
    ui, selected, select, clearSelection, placeBlocker, startPicking, stopPicking,
    createAtlas, editAtlas, orderAtlases, moveToAtlas, atlasDeleteImpact, removeAtlas, setAtlasOrder,
  }
})
