// 地图 store（P8-1）：地图块的唯一写入口。界面只读这里交出的视图、只调这里的动作。
// 写法：组好场景原样对象 → 交结算小窗官方 Scene 类洗（frame/commands-map.ts）→ 纯函数放进 map 段（core/map/ops.ts）→ campaign.updateData。
import { sceneRectOf } from '../core/map/scene-frame'
import { usableImage } from '../core/map/token-look'
import type { BlobSource } from '../core/transfer/blobSource'
import { fileStoreOf, settlePending } from '../core/files/file-store'
import { carryEdits } from '../core/map/keep-edits'
import { ownershipOf, type Ownership } from '../core/map/content/ownership'
import { effectiveIcon } from '../core/map/icon-resolve'
import { shownColor } from '../core/map/layer-draw'
import { bookOfScene, noteBooks, sameBook, type Book } from '../core/map/book-origin'
import type { BookImport } from '../core/map/book-cut'
import { pinFaces } from '../core/map/pin-areas'
import { defineStore } from 'pinia'
import { computed, nextTick, ref, shallowReactive, shallowRef, watch } from 'vue'
import { useAppStore } from './app'
import { useCampaignStore } from './campaign'
import { mapViewOf, sightOf } from './map-view'
import { assignBlocker, assignImpact, assignPlayerFromLevel as assignPlayer, swapBaseAndPlayer as swapPlayerBase, swapBlocker, type LevelRef } from '../core/map/player-base'
import { addVersion, currentVersionOf, removeVersion, renameVersion, setCurrentVersion, setVersionPlayer, setVersionSrc, shownBackgroundOf, shownPlayerOf, versionNameFromFile, versionsOf } from '../core/map/versions'
import { mergeBlocker, mergeImpact, mergeLevelAsVersion } from '../core/map/version-merge'
import { sceneTilesOf } from '../core/map/scene-frame'
import { tilesAt } from '../core/map/scene-hit'
import { DEFAULT_ATLAS_ID, DEFAULT_ATLAS_NAME, MAP_FLAG, PARTY, atlasFolder, initialLevelOf, isBlank, levelHasBase, levelsOf, pluginFlags, readMap, type PositionData, type FolderData, type LevelData, type SceneData } from '../core/map/data'
import { addFeatures, carryZ, featureOrigin, FEATURE_STYLE_KEY, kindLabel, mergeFeatureStyle, nameColumnTaken, readFeatureStyle, nameText, selectKindOf, type LayerKind, asRegions } from '../core/map/layers'
import { categoryRaw, featureIndex, deleteLayer as dropLayerDoc } from '../core/map/layers'
import { anchorOf, drawItems, isFeatureHidden, featureName, findFeature, layerGeoJson, layersOn, projectLayer, putLayers, scaleSceneLayers, type LayerDraft, type LayerStyle, type MapLayer, type MapFeature } from '../core/map/layers'
import { ATTACHED, deleteFeatures, deleteLayer, editedProps, patchLayer, putRawFeature, rawFeature, renameFeatureWrite, resetFeatureProp, restoreAllEdits, restoreFeature, setFeatureGeometry, setFeatureProps, setLayerSpatial, type SpatialChange } from '../core/map/content/write'
import { useMapSources } from './map-sources'
import { useMapTables } from './map-tables'
import { isTableLayer } from '../core/map/content/table-query'
import { setTableName as putTableName, setTableRef as putTableRef } from '../core/map/sources/records'
import type { TableRef } from '../core/map/sources/types'
import { useMapBatch } from './map-batch'
import { useMapTileOrigin } from './map-tile-origin'
import { layerSceneResolver } from '../core/map/layer-scene'
import { areaPathOf } from '../core/map/relations'
import { useTrail } from './map-trail'
import { createBatch } from '../core/map/batch-run'
import { legacyViews, parseSourceLayerId } from '../core/map/content/views'
import { useMapImport } from './map-import'
import { useMapFiles, type AlignPreview, type Guide } from './map-files'
import { useMapCross } from './map-cross'
import { libraryMapAccess } from './map-corpus-source'
import { useMapBook } from './map-book'
import { secretLinksIn, shownUrl } from '../core/map/sources/records'
import { aliveIn, lostFeatures, putBackRows, relEnvOf, withRows } from '../core/map/rel-edit'
import { refKey, type TargetRef } from '../core/map/refs'
import { libraryFlagHas } from '../library/map-identity'
import type { LibraryMapId } from '../core/map/content/import'
import { areasInCorpus, chapterMaps, corpusMaps, corpusRef, setMaps, type CorpusProp, type LibraryMap } from '../library/maps'
import { baseOf, drawState, effectiveBase, toScenePx } from '../core/map/base'
import type { SceneDraft } from '../core/map/uvtt-scene'
import { mapFvttRefs } from '../core/map/sources/readers/json'
import { buildTree, breadcrumbOf, canSetParent, deleteImpactOf, descendantsOf as treeDescendants, effectiveParents, flattenTree, searchMaps, subtreeOf, type SortMode } from '../core/map/tree'
import { sceneRowFacts } from '../core/map/tree-rows'
import { deleteFile, fileRefOf, removeFile, removeTable, type Place } from '../core/map/file-ops'
import { cutDead, deadBetween, lossOf, settleGone, swapCut, type CutPatch, type Loss } from '../core/map/cut'
import { planVersionDelete } from '../core/map/version-delete'
import { addScene, deleteScene, deleteSceneTree, descendantsOf, replaceScene, withExploredRef, withSceneFlag } from '../core/map/ops'
import type { MemoryDiff } from '../core/map/explored'
import { knownGeometry, knownShape } from '../core/map/fog-known'
import { fogDefaultOf, fogOn, type ReachSet } from '../core/map/sight-visibility'
import { keepExplored } from '../core/map/explored'
import { eyeHeight } from '../core/map/wall-height'
import { groundOf } from '../core/map/elevation'
import { doorSeenOf, withDoorSeen } from '../core/map/wall-props'
import { systemExplore } from '../rules/system-modules'
import { levelMoveImpact, mergeMapBlocker, mergeMapPlan, moveLevel, splitImpact } from '../core/map/level-move'
import { atlasOrderWith, atlasStepOrder, endSort, placeScene as placeSceneOp, stepSlot, type Slot, type Step, placeSceneAcross } from '../core/map/order'
import { georefFromPoints, georefFromRanges, readGeoref, scaleGeoref, type DataRect, type Georef, type PxRect } from '../core/map/georef'
import { addFolder, atlasDeleteImpactOf, atlasOfFolder, atlasOfScene, atlasesOf, deleteAtlas, folderContents, foldersUsed, moveFolder as moveFolderOp, moveSceneToAtlas, removeFolder as removeFolderOp, replaceFolder, scenesIn } from '../core/map/atlas'
import { searchItemsOf } from '../core/map/search-registry'
import type { ImageImport } from '../core/map/image-file'
import { buildNearby, directionFor, nearbyIndex, nearbyRadiusFraction, landing, type NearbyRow } from '../core/map/nearby'
import { clampRadius, maxRadius, radiusOf } from '../core/map/nearby-radius'
import { defaultHidden, effectiveHidden, withShown } from '../core/map/visibility'
import { positionChain } from '../core/map/position-chain'
import { groupsOf, subjectsOf, type Destination, type Member, type Point } from '../core/map/positions'
import { applyParty, bringHere, markerOf, moveMarker, partyBefore, placeTeamHere, shiftMarker, teamPin, teamState, teamsOf, withdraw, type PartyChange, type PartyPatch, type Where } from '../core/map/party-effective'
import { useToastStore, type ToastAction } from './toast'
import { collectNotes, noteIndex } from '../core/map/feature-notes'
import { useMapPlaces } from './map-places'
import { useMapRelations } from './map-relations'
import { useMapOrigins } from './map-origins'
import { useMapNotes } from './map-notes'
import { useMapLibraryStore } from './map-library'
import { useMapTransfers } from './map-transfers'
import { refsInPackage, unpackMaps } from '../core/map/library/transfer'
import { docsOfMap, docsOfMaps } from '../core/map/library/docs'
import type { MapCatalog } from '../core/map/content/catalog'
import type { BaseDocs, MapRef } from '../core/map/overlay'
import { useMapOverlay, type CopyInto } from './map-overlay'
import { useMapMissing } from './map-missing'
import { useMapShelfSave } from './map-shelf-save'
import { useMapShelf } from './map-shelf'
import { useMapExport } from './map-export'
import { readLineage } from '../core/saves/lineage-read'
import { readSave } from '../core/saves/helpers'
import { extWhy, localIndex, type Lineage } from '../core/map/lineage'
import { peopleNames } from '../core/map/lineage-names'
import { MAP_LIBRARY_KEY } from '../core/map/library/service'
import { composeMap, detachRefs, patchesOf, refsOf, splitMap } from '../core/map/overlay'
import { deleteUnreferencedBlobs } from '../core/files/blob-refs'
import { collectAssetHashes, collectOriginalHashes } from '../core/files/assets'
import { type ImportAnalysis } from '../core/map/content/import'
import type { ImportPlan } from '../core/map/content/plan'
import type { PlaceResult } from './map-import'
import { iconPxOf, readPointIcon, type PointIcon } from '../core/map/point-icon'
import { docId } from '../core/map/ids'
import type { WallEdit } from '../core/map/wall-edits'
import { shiftDoc } from '../core/map/shift-doc'
import { floorOf, levelBelowOf, withFloor, withLevelBelow, type FloorHeight } from '../core/map/floor-height'
import { darknessHome, envState, withEnv, type EnvPatch, type EnvState } from '../core/map/scene-environment'
import { cellSizeOf, DEFAULT_SCALE, gridOf, gridState, snapToGrid, turnIn, withGrid, withGridState, type ExactGrid, type GridSpec } from '../core/map/grid'
import { nearestPointOf, sameButExplored, SCENE_NEARBY, sceneThings, sceneView, unlisted, upgradeMarks, type Faces, type PinLook } from '../core/map/scene-view'
import { isLegacyObjectLayer, legacyEdits, legacyKeyIndex, legacyRefsOf, objectKey, presentRef } from '../core/map/content/legacy-objects'
import { resolveSceneObject, type ResolvedObject } from '../core/map/scene-object'
import type { FeatureHit } from './map-sources'
import { readNoteLinks } from '../core/map/note-links'
import { OBJECT_KEYS, embeddedIndex, embeddedOf, templateRegion, templatesOf, wallsOf, withEmbedded, type DoorState, type DoorType, type TemplateShape } from '../core/map/objects'
import { applyLinkPatch, freePersons, independent, type LinkPatch, tokenFlags } from '../core/map/token-data'
import { personOf } from '../core/map/party-effective'
import { settleLostPeople, type GonePerson } from '../core/map/token-gone'
import { wearLook, wearMap } from '../core/map/token-wear'
import { isTrashed, useRosterStore } from './roster'
import { useMapTokensStore } from './map-tokens'
import { emptyHistory, groupOf, pushStep, redoStep, rewriteHistory, splitsOf, undoStep, type DrawHistory, type DrawStep, type DrawTarget, joinLast, mergeLast, type MergeMark } from '../core/map/draw-history'
import { applySplit, isolateLayer, scaleSceneSourceEdits } from '../core/map/content/source-split'
import { WriteError, unchanged, written, type WriteResult } from '../core/map/write-result'
import { TrpgError } from '../core/errors'
import { rewrite as rewriteIds } from '../core/map/level-move'
import { inversePairs, rekeyRefs, type KeyPair } from '../core/map/feature-keys'
import { cellLocked } from '../core/map/cell-edit'
import type { Feature, Geometry } from 'geojson'
import type { MapFolderOp, MapSceneOp } from '../rules/kernel/frame/commands-map'

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)

interface PickRequest {
  hint: string
  accept(point: { x: number; y: number }, scale: number): boolean
  cancel?(): void
}

/** 读出来的地图包（M6）：块 + 原件图片 + 每张图的条目。 */
export interface MapPackage { block: Record<string, unknown>; images: Map<string, BlobSource>; items: Array<{ id: string; docs: BaseDocs }> }

/** 删东西时带的选择：上面的笔记也删（默认不删；还放在别处的不删）。 */
export interface DeleteOpts { withNotes?: boolean }
export type DeletionTarget = { scene: string; withChildren?: boolean } | { atlas: string } | { folder: string } | { file: string; at: Place; all?: boolean } | { table: string } | { refs: readonly TargetRef[] }
export interface DeletionLoss extends Loss { places: number; tables: Array<{ source: string; item: string; name: string; count: number | null }> }

export const useMapStore = defineStore('map', () => {
  const app = useAppStore()
  const campaign = useCampaignStore()

  const lib = useMapLibraryStore()
  const ownerKey = computed(() => campaign.owner?.ownerKey ?? null)
  /** 有没有开着的战役（角色卡在、但没建战役 = 没有，只能看地图库）。 */
  const inCampaign = computed(() => !!ownerKey.value && !!campaign.workspace)
  const campaignLocal = computed(() => (inCampaign.value && ownerKey.value ? mapViewOf(ownerKey.value) : null))
  /** 开着战役 = 只编辑本战役（唯一画布）；没开战役 = 地图库书架页（P8-L1 重构：不再有双空间切换）。
   *  地图库空间在内部只给「没开战役时往书架导入」用：导进地图库的内部工作区、马上存成库里的原始版本，界面上不显示画布。 */
  /** 「导入到地图库」进行中（设计 M6）：开着战役也临时把地图写入口切到地图库草稿，导入的图落在草稿里，再走 D12 存到书架，战役不受影响。 */
  const shelfImport = ref(false)
  const space = computed<'campaign' | 'library'>(() => (inCampaign.value && !shelfImport.value ? 'campaign' : 'library'))
  watch(space, (sp) => { if (sp === 'library' && !lib.work) void lib.loadWork().catch((e: unknown) => console.error('[trpg-assistant] 读地图库草稿失败', e)) }, { immediate: true })
  const stored = computed(() => (space.value === 'library' ? lib.work?.map : campaign.workspace?.data.map) as Record<string, unknown> | undefined)
  // 底本版本 + 本分支修正 + 本分支新建 → 地图块（P8-L0 §3）；没引用底本的旧存档原样交回，和以前一模一样
  const composition = computed(() => composeMap(stored.value, lib.lookup))
  watch(() => refsOf(stored.value).map((r) => r.version).join('|'), () => { void lib.ensure(refsOf(stored.value).map((r) => r.version)) }, { immediate: true })
  /** 人物已经没了的棋子：只读窗口不写，画面上照样当独立棋子。 */
  const composed = computed(() => {
    if (stored.value === undefined) return undefined
    const block = composition.value.block
    return campaign.readOnly && space.value === 'campaign' ? settleLostPeople(block, goneNow).map : block
  })
  const goneNow = (personId: string): GonePerson | null => {
    const tokens = useMapTokensStore()
    return tokens.personAlive(personId) ? null : tokens.goneFor(personId)
  }
  /** 把战役地图里没了的人的棋子改成独立的（stores/map-tokens.ts settleGonePeople）：直接写，不进撤销历史。交回改没改。 */
  async function settlePeople(gone: (personId: string) => GonePerson | null): Promise<boolean> {
    if (campaign.readOnly || !campaign.workspace) return false
    const missing = refsOf(campaign.workspace.data.map as Record<string, unknown> | undefined).map((r) => r.version).filter((v) => !lib.lookup(v))
    if (missing.length) await lib.ensure(missing)
    const data = campaign.workspace?.data
    if (!data?.map) return false
    const out = settleLostPeople(composeMap(data.map as Record<string, unknown>, lib.lookup).block, gone)
    if (out.changed) campaign.updateData((d) => ({ ...d, map: splitMap(out.map, lib.lookup, patchesOf(d.map)) }))
    return out.changed
  }
  const sourceLayers = computed(() => composed.value?.layers)
  const sourceJournal = computed(() => composed.value?.journal)
  // 浏览旧图不写存档，第一次地图改动才一起落盘。
  const converted = computed(() => Array.isArray(sourceLayers.value) && (sourceJournal.value === undefined || Array.isArray(sourceJournal.value))
    ? collectNotes(sourceLayers.value, sourceJournal.value ?? []) : null)
  // 有人物卡的棋子，样子从人物身上现取（core/map/token-wear.ts）：画布、各栏、占地、碰撞读到的是同一份
  const looksKey = computed(() => JSON.stringify(((campaign.workspace?.data.kernel as { actors?: Array<{ id: string; doc?: { flags?: { 'tavern-trpg'?: { token?: unknown } } } }> } | undefined)?.actors ?? []).map((a) => [a.id, a.doc?.flags?.['tavern-trpg']?.token ?? {}])))
  const looks = computed(() => new Map(JSON.parse(looksKey.value) as Array<[string, Record<string, unknown>]>))
  const raw = computed(() => {
    const block = converted.value ? { ...composed.value, ...converted.value } : composed.value
    return block && space.value === 'campaign' ? wearMap(block as Record<string, unknown>, looks.value) as typeof block : block
  })
  const featureNotes = computed(() => noteIndex(converted.value?.journal ?? []))
  const read = computed(() => readMap(raw.value))
  const view = computed(() => read.value.view)
  /** 全部地图（所有地图集）。 */
  const scenes = computed(() => view.value.scenes)
  const problems = computed(() => read.value.problems)
  /** 树按显示顺序摊平（下拉用）。 */
  const flat = computed(() => flattenTree(tree.value))
  const byId = computed(() => new Map(scenes.value.map((s) => [s._id, s])))
  /** 队员 = 名册里「队伍」分类的人（回收站里的不算）。 */
  const members = computed<Member[]>(() => useRosterStore().rows.filter((r) => r.category === 'party' && !isTrashed(r)).map((r) => ({ id: r.id, name: r.name, img: r.img ?? null })))
  const groups = computed(() => groupsOf(raw.value))
  const subjects = computed(() => subjectsOf(members.value, groups.value, view.value.positions))
  const focused = computed(() => subjects.value.find(s => s.who === local.value?.focus) ?? subjects.value[0])
  const party = computed(() => focused.value.position ?? null)
  /** 本机状态（当前图、楼层、镜头……）：地图库空间单独一份，不和任何战役混（P8-L1 §1.1）。 */
  const local = computed(() => (space.value === 'library' ? mapViewOf(MAP_LIBRARY_KEY) : campaignLocal.value))

  // ───────── 地图集（UNIT 2a 补：官方顶层场景文件夹；地图树、面包屑、搜索、位置链都只在当前集里算） ─────────
  /** 「手动 / 按名称」开关（P8-4 A0 规则 4）：每个空间一个，记在本机（本战役一份、地图库一份），同时管地图集和同级地图；楼层永远按高低排。 */
  const campaignOrder = computed<SortMode>(() => campaignLocal.value?.atlasOrder ?? 'manual')
  const libraryOrder = computed<SortMode>(() => mapViewOf(MAP_LIBRARY_KEY).atlasOrder)
  /** 当前看的空间的排法。 */
  const sceneOrder = computed<SortMode>(() => (space.value === 'library' ? libraryOrder.value : campaignOrder.value))
  /** 地图集（跟着开关：手动 = 官方 Folder.sort，按名称 = 名字）。找「有没有这个集」之类的逻辑不受顺序影响。 */
  const atlasList = computed(() => atlasesOf(view.value, sceneOrder.value))
  /** 手动顺序下的地图集（重排算位置用，不管现在怎么看）。 */
  const atlasListManual = computed(() => atlasesOf(view.value, 'manual'))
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
  const tree = computed(() => buildTree(atlasScenes.value, sceneOrder.value))
  /** 有没有任何地图或地图集（起手态判断）。 */
  const hasAny = computed(() => scenes.value.length > 0 || atlasList.value.length > 0)

  /** 空白图上画图、画墙、放棋子时界面要一块画布（P8-6B 指令 §2 第 11 条）：只是画出来，不写存档。 */
  const canvasWanted = ref(false)
  /** 场景里还没有任何官方对象（它们的坐标跟着留白走）。 */
  const bare = (s: object): boolean => !['walls', 'tokens', 'tiles', 'lights', 'drawings'].some((k) => { const v = (s as Record<string, unknown>)[k]; return Array.isArray(v) && v.length > 0 })
  /** 画过东西：官方对象，或手画的要素（要素按画面坐标存，不跟留白走）。 */
  const held = (s: object): boolean => !bare(s) || (((raw.value as { layers?: unknown }).layers ?? []) as Array<{ scene?: string; source?: { kind?: string }; data?: { features?: unknown[] } }>).some((l) => l.scene === (s as { _id?: string })._id && l.source?.kind === 'drawn' && !!l.data?.features?.length)
  /** 空白图（没有底图）有场景尺寸、又有东西或正要画：当一张没有图片的平面。 */
  const isPlane = (s: SceneData | null): boolean => !!s && isBlank(s) && !!s.width && !!s.height && (canvasWanted.value || held(s))
  /** 还什么都没放的空白图：画面和第一笔都按不留白边算，以后换底图时已画的东西位置不动。 */
  const flatten = <T extends Record<string, unknown>>(s: T): T => (isBlank(s as unknown as SceneData) && bare(s) ? { ...s, padding: 0 } : s)
  /** 当前看的图：本机记的那张在当前集里就用它，否则这个集上次看的，否则树里第一张。 */
  const chosen = computed<SceneData | null>(() => {
    const inAtlas = new Set(atlasScenes.value.map((s) => s._id))
    const id = local.value?.scene
    if (id && inAtlas.has(id)) return byId.value.get(id) ?? null
    const last = atlasId.value ? local.value?.lastScene[atlasId.value] : undefined
    if (last && inAtlas.has(last)) return byId.value.get(last) ?? null
    return tree.value[0]?.scene ?? null
  })
  const current = computed<SceneData | null>(() => {
    const s = chosen.value
    if (!isPlane(s)) return s
    const flags = isObject(s!.flags) ? s!.flags as Record<string, unknown> : {}
    return { ...flatten(s as unknown as Record<string, unknown>), flags: { ...flags, [MAP_FLAG]: { ...(isObject(flags[MAP_FLAG]) ? flags[MAP_FLAG] as object : {}), gridCalibrated: true } } } as unknown as SceneData
  })
  const blankPlane = computed(() => isPlane(chosen.value))
  const levels = computed<LevelData[]>(() => (current.value ? levelsOf(current.value) : []))
  /** 当前楼层：本机记的那层还在就用它，否则官方 initialLevel。 */
  const alignPreview = shallowRef<AlignPreview | null>(null)
  /** 画布顶部的引导条（对点选点 / 预览对齐 / 读数值点选，设计 B0 规则 10）。 */
  const guide = shallowRef<Guide | null>(null)
  const level = computed<LevelData | null>(() => {
    const s = current.value
    if (!s) return null
    const id = local.value?.levels[s._id]
    const l = levels.value.find((x) => x._id === id) ?? initialLevelOf(s)
    // 对齐预览（设计 B2-1，不写存档）：这一层的配准暂时换成预览里的那一份，画布、点击、附近都按它算
    const p = alignPreview.value
    if (!p || !l || p.scene !== s._id || p.level !== l._id) return l
    const flags = isObject(l.flags) ? l.flags : {}
    const mine: Record<string, unknown> = { ...(isObject(flags[MAP_FLAG]) ? flags[MAP_FLAG] as Record<string, unknown> : {}) }
    if (p.georef) mine.georef = p.georef; else delete mine.georef
    return { ...l, flags: { ...flags, [MAP_FLAG]: mine } } as LevelData
  })
  const breadcrumb = computed(() => (current.value ? breadcrumbOf(atlasScenes.value, current.value._id) : []))
  /** 面包屑 ▾：当前图下面的全部子图（缩进用 depth）。 */
  const subtree = computed(() => (current.value ? subtreeOf(atlasScenes.value, current.value._id, sceneOrder.value) : []))
  /** 顶栏搜索：当前图里可搜的东西（来源登记表；P8-1 为空 → 顶栏不显示搜索）。 */
  const searchItems = computed(() => searchItemsOf(current.value, level.value))
  const readOnly = computed(() => campaign.readOnly)

  // ───────── 看（只改本机状态） ─────────
  /** 打开一张图（在别的地图集 = 顺带切过去）。 */
  /**
   * 切图 / 切层 / 放位置前先问当前工具（P8-3 A2，设计 v5 D03-0）：外壳（ui/map/tool-exit.ts）登记。
   * 返回 true = 可以马上做（没在用工具，或工具没有半成品、已退出）；false = 外壳去问了，玩家确认后它会再跑一遍 run。
   */
  type GateKind = 'scene' | 'level' | 'atlas' | 'pick'
  const toolGate = shallowRef<((run: () => void, kind: GateKind) => boolean) | null>(null)
  const gated = (run: () => void, kind: GateKind = 'scene'): boolean => { const g = toolGate.value; return !g || !ui.value?.tool || g(run, kind) }
  function open(sceneId: string): void {
    const st = local.value
    const s = byId.value.get(sceneId)
    if (!st || !s) return
    if (sceneId !== current.value?._id && !gated(() => open(sceneId), 'scene')) return
    const a = atlasOf(s)
    st.scene = sceneId
    st.atlas = a
    if (a) st.lastScene[a] = sceneId
  }
  /** [加载地图集]：回到这个集上次看的图；没有 = 树里第一张；空集 = 空集画面。 */
  function loadAtlas(id: string): void {
    const st = local.value
    if (!st || !atlasList.value.some((a) => a._id === id)) return
    if (id !== atlasId.value && !gated(() => loadAtlas(id), 'atlas')) return
    // 先记下当前集正在看的图（旧存档迁移来的、或从没点过树的，本机还没记过）
    if (atlasId.value && current.value) st.lastScene[atlasId.value] = current.value._id
    const list = scenesIn(view.value, id)
    const last = st.lastScene[id]
    st.atlas = id
    st.scene = last && list.some((s) => s._id === last) ? last : buildTree(list, sceneOrder.value)[0]?.scene._id ?? null
  }
  /** 某个地图集里的树（导入页 / 设置页的下拉按所选集过滤）。 */
  const flatIn = (id: string | null) => flattenTree(buildTree(scenesIn(view.value, id), sceneOrder.value))
  const atlasName = (id: string | null) => atlasList.value.find((a) => a._id === id)?.name ?? '未归类'
  function openLevel(levelId: string): void {
    const st = local.value, s = current.value
    if (!st || !s) return
    if (levelId !== level.value?._id && !gated(() => openLevel(levelId), 'level')) return
    st.levels[s._id] = levelId
  }
  function setSight(sight: 'full' | 'limited'): void { if (local.value) local.value.sight = sight }

  // ───────── 界面态（UNIT 0；本机，切页面 / 关窗口再回来都在。工具、工作台按登记表开关，见 ui/map/shell.ts） ─────────
  const ui = computed(() => local.value?.ui ?? null)
  /** 选了别的 / 取消选择时，选一批的状态跟着清（map-batch 接上后才有值）。 */
  let multiHook: (() => void) | null = null
  const { selected, detailHistory, paneTop, select, clearSelection, previousDetail, refix } = useTrail({
    ui, scene: computed(() => current.value?._id ?? null), level: computed(() => level.value?._id ?? null), openLevel, gated: (run) => gated(run, 'level'), changed: () => multiHook?.(),
  })
  // ───────── 场景图块的点选（P8-5B2，设计 §9.5）：命中范围 = 旋转后的实际矩形；同一位置先选上面的，Alt（Option）+ 点击 = 选当前选中的下面一个 ─────────
  /** 当前图当前层的场景图块（官方 Tile，坐标已减去场景留边）；限知下看不到秘密的。 */
  const sceneTiles = computed(() => {
    const s = current.value
    if (!s) return []
    // 画着的普通图块才进图块工具和点选（归层、版本、秘密、勾选都照 sceneView）
    const shown = new Set(sceneObjects.value.items.filter((i) => i.collection === 'tiles' && i.category === 'tile' && i.checked).map((i) => i.id))
    return sceneTilesOf(s as never).filter((t) => t.kind === 'tile' && shown.has(t.id))
  })
  /** 叠选卡（设计 §9.5 / D22 第 2 条）：同一位置有 ≥ 2 个点（或 ≥ 2 条线）时在点击处弹的小卡；at = 画布容器里的位置。界面态，不存。 */
  /** 当前画布上 SVG 底图的实体索引（MapCanvas 建、离开时放掉；core/map/svg-entities.ts）：点选、详情、居中读它。没有 = null。 */
  const svgIndex = shallowRef<import('../core/map/svg-entities').SvgIndex | null>(null)
  /** 画布上贴图读不到的图块（画布量出来、左栏「图块」行读它）：tiles = 个数，srcs = 不同的贴图地址。 */
  const sceneMissing = ref<{ tiles: number; srcs: string[] }>({ tiles: 0, srcs: [] })
  const overlapCard = shallowRef<{ at: { x: number; y: number }; keys: string[] } | null>(null)
  const closeOverlap = (): void => { overlapCard.value = null }
  /** 这个位置命中的全部场景图块，上面的在前（图块很大：不参与叠选卡，只给 Alt 点击往下选用）。 */
  /** 「只看」的图块点不中。 */
  const tilesBehind = (): boolean => behindKeys.value.has(`tiles:${current.value?._id ?? ''}`)
  function sceneTilesAtPoint(p: { x: number; y: number }): string[] {
    if (tilesBehind()) return []
    return tilesAt(sceneTiles.value, p.x, p.y).map((t) => t.id)
  }
  function pickSceneTile(p: { x: number; y: number }, below = false): { id: string } | null {
    const list = tilesBehind() ? [] : tilesAt(sceneTiles.value, p.x, p.y)
    if (!list.length) return null
    const cur = selected.value?.kind === 'tile' ? list.findIndex((t) => t.id === selected.value!.id) : -1
    return list[below && cur >= 0 ? Math.min(list.length - 1, cur + 1) : 0]!
  }
  /** 这一层存不存得下位置：空白图上已经画过东西、放过棋子，有底图（楼层自己的，或来源记录里的瓦片、视频），或者没有底图但地图空间已经定了（作者写了图幅、数据有经纬度）。 */
  const holdsPlaces = (s: SceneData, l: LevelData): boolean => levelHasBase(l) || (!!s.width && !!s.height && effectiveBase(l, false).kind === 'canvas') || (isBlank(s) && !!s.width && !!s.height && held(s))
    || src.sources.value.some((x) => !x.parent && x.uses.some((u) => u.as === 'base' && u.scene === s._id && u.level === l._id))
  /** 当前这层能不能放我的位置（不能 = 原因）。 */
  const placeBlocker = computed<string | null>(() => {
    const s = current.value
    if (!s) return '先打开一张地图'
    if (level.value && holdsPlaces(s, level.value)) return null
    return levelsOf(s).some((l) => holdsPlaces(s, l)) ? '这一层还没有底图，换一层或先放底图' : '这张图还是空的：先添加底图，或用 [画图]、[墙门] 画一笔'
  })
  /** 进入 / 退出「点地图放我的位置」（顶中引导条）。 */
  const request = shallowRef<PickRequest | null>(null)
  const pickHint = computed(() => (request.value?.hint ?? '点地图放置“我的位置”') + ' · Esc 取消')
  function startPicking(next?: PickRequest): void {
    if (!ui.value || placeBlocker.value || readOnly.value) return
    // 正在用工具 = 当成「切换」：先过半成品检查（驾驶员 12-16），放位置和工具不同时接收点击
    if (!gated(() => startPicking(next), 'pick')) return
    stopPicking()
    request.value = next ?? null
    ui.value.picking = true
  }
  function stopPicking(): void {
    const old = request.value
    request.value = null
    if (ui.value) ui.value.picking = false
    old?.cancel?.()
  }
  function acceptPick(point: { x: number; y: number }, scale: number): void {
    if (!ui.value?.picking) return
    if (!request.value) return placeParty(point)
    if (!request.value.accept(point, scale)) return
    request.value = null
    ui.value.picking = false
  }
  watch(() => campaign.contextVersion, () => {
    detailHistory.value = []
    stopPicking()
  })
  // 换图 / 换层：退出放位置；换图清掉选中。第一次算出当前图（刚打开、刚读进来）不算换图，保留上次的界面态。
  watch(() => [current.value?._id ?? null, level.value?._id ?? null] as const, ([scene, lv], [oldScene, oldLv]) => {
    const u = ui.value
    if (!u || oldScene === null) return
    if (scene !== oldScene || lv !== oldLv) stopPicking()
    // 换过去时已经选中了新图上的东西（跨图定位、后退、挑完回来）：留着它，只清掉旧图的
    if (scene !== oldScene) { if (u.selected?.scene !== scene) clearSelection(); else detailHistory.value = [] }
  })

  // ───────── 改（写存档） ─────────
  /** 交哪个结算小窗洗：有战役用战役的；地图库空间且没开战役，用地图库专用小窗（P8-L1 §1.1，第一次几秒）。 */
  const kernelKey = computed(() => (inCampaign.value ? ownerKey.value : space.value === 'library' ? MAP_LIBRARY_KEY : null))
  /** 地图库专用小窗状态：界面据此锁写入按钮、显示「准备编辑环境…」（设计补稿第 4 条）。 */
  const editorState = ref<'idle' | 'starting' | 'ready' | 'failed'>('idle')
  async function kernelSession() {
    const key = kernelKey.value
    if (!key) throw new Error('还没有当前战役')
    if (key !== MAP_LIBRARY_KEY) return await app.svc().backend.kernel.session(key)
    editorState.value = 'starting'
    try { const r = await app.svc().backend.kernel.session(key); editorState.value = 'ready'; return r }
    catch (e) { editorState.value = 'failed'; throw e }
  }
  /** 预热地图库小窗（进地图库空间且没开战役时调；失败只记状态，[重试] 再调）。 */
  function warmEditor(): void {
    if (kernelKey.value !== MAP_LIBRARY_KEY || editorState.value === 'starting' || editorState.value === 'ready') return
    kernelSession().catch((e: unknown) => console.warn('[trpg-assistant] 地图库编辑环境没启动', e))
  }
  /** 写入按钮要不要等：地图库小窗还没就绪时锁着（有战役时不用等）。 */
  const editorPending = computed(() => kernelKey.value === MAP_LIBRARY_KEY && editorState.value !== 'ready')
  /**
   * 一次导入（或整理）从头到尾要等好几回外面（官方小窗、存图、读原件），等的时候别处可能又改了地图。
   * 每次等之前、等完各看一眼，期间变了的就是别处改的，记下来：没做成要退回、或做成后撤销，都只退自己的，别处的留着。
   */
  interface Edited { stored: [Record<string, unknown>, Record<string, unknown>]; raw: [Record<string, unknown>, Record<string, unknown>] }
  let edited: Edited[] | null = null, waiting = false
  function gap(): () => void {
    if (!edited || waiting) return () => undefined
    const mine = edited, a = (stored.value ?? {}) as Record<string, unknown>, b = (raw.value ?? {}) as Record<string, unknown>
    let done = false
    waiting = true
    return () => { if (done) return; done = true; waiting = false; if (stored.value !== a && JSON.stringify(stored.value ?? {}) !== JSON.stringify(a)) mine.push({ stored: [a, stored.value ?? {}], raw: [b, (raw.value ?? {}) as Record<string, unknown>] }) }
  }
  async function pause<T>(run: () => Promise<T>): Promise<T> { const done = gap(); try { return await run() } finally { done() } }
  const keeping = (base: Record<string, unknown>, which: 'stored' | 'raw'): Record<string, unknown> => (edited ?? []).reduce((b, e) => carryEdits(b, ...e[which]), base)
  /** 开始记；已经在记（外层开的）就跟着外层。交回收尾函数。 */
  function watchEdits(): () => void { if (edited) return () => undefined; edited = []; return () => { edited = null; waiting = false } }

  async function kernel<T extends MapSceneOp>(op: T): Promise<SceneData> {
    return pause(async () => (await (await kernelSession()).session.call('mapScene', op)) as SceneData)
  }
  async function kernelFolder(op: MapFolderOp): Promise<Record<string, unknown>> {
    return pause(async () => (await (await kernelSession()).session.call('mapFolder', op)) as Record<string, unknown>)
  }
  const stateRaw = (): unknown => raw.value
  /** 地图的唯一写入口：在合成块上改 → 拆回「引用 + 修正 + 本分支新建」再存（战役写当前数据；地图库空间写草稿）。改动永不回写底本。 */
  function write(fn: (map: unknown) => Record<string, unknown>, o: { /** 写的就是探索图引用。 */ explored?: true } = {}): void {
    const made = fn(raw.value), next = o.explored ? made : keepExplored(raw.value, made)
    noNewSecretLinks(raw.value, next)
    if (space.value === 'library') { lib.setWork(splitMap(next, lib.lookup, patchesOf(lib.work?.map))); return }
    campaign.updateData((data) => ({ ...data, map: splitMap(next, lib.lookup, patchesOf(data.map)) }))
  }
  /**
   * 存档 / 书架草稿的最后一道（P8-2）：这次写入不许新带进任何带密钥的网址（不分字段：底图、玩家版、图块、图钉、正文…）。
   *   导入时已把内嵌的带密钥地址换成本机原件（map-import secureLinks）；别的路子带进来 = 拒绝写、说明原因（报错里不出现完整地址）。
   *   以前就在存档里的不拦（免得旧档一改就报错），只拦新的。
   */
  function noNewSecretLinks(before: unknown, next: unknown): void {
    const now = secretLinksIn(next)
    if (!now.length) return
    const had = new Set(secretLinksIn(before))
    const added = now.filter((u) => !had.has(u))
    if (added.length) throw new Error(`地址${added.map((u) => `「${shownUrl(u)}」`).join('、')}带了临时授权或密钥，不能写进存档、书架或地图包（这次没有写）`)
  }
  /** 直接改存的 map 段（引用、修正本身），地图库动作用。 */
  function writeStored(fn: (stored: Record<string, unknown>) => Record<string, unknown>): void {
    if (space.value === 'library') { const w = lib.work?.map; if (!w) throw new Error('地图库还没读出来'); lib.setWork(fn(w)); return }
    campaign.updateData((data) => ({ ...data, map: fn(isObject(data.map) ? data.map : {}) }))
  }
  /** 整块换回去（撤销、导入失败退回）；原来还没有地图块的，退回也没有。 */
  const putStored = (map: Record<string, unknown> | undefined): void => { if (map) writeStored(() => map); else campaign.updateData((data) => { const { map: _gone, ...rest } = data; return rest as typeof data }) }
  const sceneOrThrow = (id: string): SceneData => { const s = byId.value.get(id); if (!s) throw new Error(`找不到地图：${id}`); return s }
  /** born：在战役里新建 / 导入的图记一笔（P8-L1 §8.6.3：区分「旧版内嵌地图」——地图库出现之前就嵌在存档里的图——和后来按「默认只放当前战役」新建的图）。 */
  const flagsFor = (parent: string | null, source: string | null) => ({ [MAP_FLAG]: { ...(parent ? { parent } : {}), ...(source ? { source } : {}), ...(space.value === 'campaign' ? { born: 'campaign' } : {}) } })

  /** 新建一张图（空白或带底图），交回新编号；建好就切过去。atlas 不给 = 当前地图集（一个集都没有 → 自动建「默认地图集」）；folder = 放在这个地图集里的哪个文件夹（不给 = 直接在地图集下）。 */
  async function create(input: { name: string; parent: string | null; atlas?: string | null; folder?: string | null; image?: ImageImport | null; size?: { width: number; height: number }; /** 建好不打开（整批导入用）。 */ quiet?: boolean }): Promise<string> {
    const atlas = input.atlas ?? atlasId.value ?? await createAtlas(DEFAULT_ATLAS_NAME)
    if (!atlasList.value.some((a) => a._id === atlas)) throw new Error('地图集不存在')
    const folder = folderIn(atlas, input.folder)
    if (input.parent) {
      const p = byId.value.get(input.parent)
      if (!p) throw new Error('上级地图不存在')
      if (atlasOf(p) !== atlas) throw new Error('上级地图要在同一个地图集里')
    }
    const _id = docId()
    const data: Record<string, unknown> = { _id, name: input.name.trim() || '新地图', folder, sort: endSort(raw.value, atlas, input.parent), flags: flagsFor(input.parent, input.image ? input.image.name : null), ...(input.image ? { width: input.image.width, height: input.image.height } : input.size ? { width: Math.round(input.size.width), height: Math.round(input.size.height) } : {}) }
    const scene = await kernel({ kind: 'create', data, background: input.image?.src ?? null })
    write((map) => addScene(map, scene))
    const lv = input.image?.georef ? levelsOf(scene as unknown as SceneData)[0] : undefined
    if (lv && input.image?.georef) await setLevelGeoref(_id, lv._id, input.image.georef)
    if (!input.quiet) open(_id)
    return _id
  }


  /** 图片自带的配准换到这张图上（图片铺满整张场景；场景尺寸和图片不同 = 配准跟着缩放）。scene = null 表示场景就照图片尺寸建。 */
  const georefFor = (scene: SceneData | null, image: ImageImport): Georef | undefined => {
    if (!image.georef) return undefined
    if (!scene?.width || !scene.height) return image.georef
    return scaleGeoref(image.georef, scene.width / image.width, scene.height / image.height)
  }

  /** 当前写入落点（空间 + 战役 + 存档分支）：跨异步等待前后对一下，变了就不写。 */
  const writeContext = (): string => `${space.value}|${campaign.owner?.ownerKey ?? ''}|${campaign.workspace?.currentSaveId ?? ''}`
  /** 改一张图的原样对象 → 交官方洗 → 写回。 */
  /** 只动了这几枚棋子：只把它们送去官方洗，墙、灯、图块原样留着（几千段墙的图，挪一步也整张重洗要三四百毫秒）。 */
  const OTHERS = ['walls', 'lights', 'tiles', 'notes', 'drawings', 'sounds', 'regions', 'templates'] as const
  async function cleanTokens(next: Record<string, unknown>, ids: ReadonlySet<string>): Promise<SceneData> {
    const all = (next.tokens ?? []) as Array<Record<string, unknown>>, touched = all.filter((t) => ids.has(String(t._id)))
    if (!touched.length) return next as SceneData
    const bare: Record<string, unknown> = { ...next, tokens: touched }
    for (const k of OTHERS) if (Array.isArray(bare[k])) bare[k] = []
    const made = new Map(((await kernel({ kind: 'clean', data: bare }) as { tokens?: Array<Record<string, unknown>> }).tokens ?? []).map((t) => [String(t._id), t]))
    const lost = touched.find((t) => !made.has(String(t._id)))
    if (lost) throw new Error('官方格式装不下这枚棋子')
    return { ...next, tokens: all.map((t) => made.get(String(t._id)) ?? t) } as unknown as SceneData
  }
  async function edit(id: string, change: (scene: Record<string, unknown>) => Record<string, unknown>, ensure?: () => void, also?: (map: Record<string, unknown>) => Record<string, unknown>, onlyTokens?: ReadonlySet<string>): Promise<void> {
    const before = sceneOrThrow(id) as Record<string, unknown>
    const at = writeContext()
    const scene = onlyTokens ? await cleanTokens(change(before), onlyTokens) : await kernel({ kind: 'clean', data: change(structuredClone(before)) })
    // 等官方洗数据期间换了战役 / 分支 / 空间：不写（草稿留在调用方），免得写进别的战役
    if (writeContext() !== at) throw new Error('这期间切换了战役或存档分支，这次没有写入')
    ensure?.()
    write((map) => { const next = replaceScene(map, scene); return also ? also(next) : next })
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
  /** 地图集里的中间文件夹（官方子 Folder，和地图集同一种存法，只是有上级）。 */
  async function createFolder(name: string, parent: string, order?: number): Promise<string> {
    if (!atlasOfFolder(view.value, parent)) throw new Error('上级文件夹不存在')
    const top = Math.max(0, ...view.value.folders.filter((f) => f.folder === parent).map((f) => f.sort ?? 0))
    const folder = await kernelFolder({ kind: 'clean', data: { ...atlasFolder(docId(), name.trim() || '文件夹', order === undefined ? top + 1 : (order + 1) * 100), folder: parent } })
    write((map) => addFolder(map, folder))
    return String(folder._id)
  }
  /** 场景的 folder 该写哪个：给了文件夹就要在这个地图集里，没给 = 地图集自己。 */
  function folderIn(atlas: string, folder?: string | null): string {
    if (!folder) return atlas
    if (atlasOfFolder(view.value, folder) !== atlas) throw new Error('要放的文件夹不在这个地图集里')
    return folder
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
  async function moveToAtlas(id: string, target: string, withChildren: boolean, undoTo?: Record<string, unknown>): Promise<void> {
    const snapshot = undoTo ?? structuredClone(raw.value) as Record<string, unknown>
    const me = sceneOrThrow(id)
    const kids = treeDescendants(scenesIn(view.value, atlasOfScene(view.value, me)), id).size
    const { map, changed } = moveSceneToAtlas(raw.value, id, target, withChildren)
    const next = await cleanScenes(map, changed)
    const before = local.value?.atlas ?? null
    write(() => next)
    if (local.value?.scene === id && withChildren) local.value.atlas = target
    // A6：成功提示条写清子地图的去向，带 [撤销]（一步回到移动前）
    const to = atlasList.value.find((a) => a._id === target)?.name ?? ''
    const tail = kids === 0 ? '' : withChildren ? `连同 ${kids} 张子地图` : ''
    const stay = kids > 0 && !withChildren ? `，${kids} 张子地图留在原集` : ''
    useToastStore().undoable(`已将「${me.name}」${tail}移到「${to}」${stay}`, () => { if (readOnly.value) return; try { write(() => snapshot); if (local.value) local.value.atlas = before } catch (e) { useToastStore().error(`撤销没成功：${e instanceof Error ? e.message : String(e)}`) } })
  }
  /** 拖到 / 移到别的集里、或某张图下面、或某个章节里：换集、上级、先后一次写。没有变化 = 什么都不写。 */
  async function placeAcross(id: string, to: Parameters<typeof placeSceneAcross>[2]): Promise<void> {
    if (readOnly.value) throw new Error('只读，不能改')
    const { map, changed } = placeSceneAcross(raw.value, id, to)
    if (!changed.length) return
    const next = await cleanScenes(map, changed)
    write(() => next)
    if (local.value?.scene && changed.includes(local.value.scene)) local.value.atlas = to.atlas
  }
  /**
   * 做一件整理的事，交回一步撤销（整段快照）；什么都没变 = null。中途出错 = 退回原样再报。
   * 这之后又有别的改动、换了战役或分支，就不撤，不盖掉它们。
   */
  async function tracked(fn: () => Promise<unknown>): Promise<(() => void) | null> {
    if (readOnly.value) throw new Error('只读，不能改')
    const at = writeContext(), snapshot = structuredClone(raw.value) as Record<string, unknown>, was = JSON.stringify(snapshot), st = local.value, seen = st ? { scene: st.scene, atlas: st.atlas, lastScene: { ...st.lastScene } } : null
    const stop = watchEdits()
    let base = snapshot
    const back = (): void => { write(() => base); if (seen && local.value) Object.assign(local.value, { ...seen, lastScene: { ...seen.lastScene } }) }
    try { await fn() } catch (e) { base = keeping(snapshot, 'raw'); if (!(e as { untouched?: boolean } | null)?.untouched && writeContext() === at && JSON.stringify(raw.value) !== JSON.stringify(base)) back(); throw e } finally { base = keeping(snapshot, 'raw'); stop() }
    if (JSON.stringify(raw.value) === was) return null
    return guardedBack(back)
  }
  /** 现在这份存档的撤销函数：之后换了战役、又改过、或只读，就拒绝并说明。 */
  function guardedBack(back: () => void): () => void {
    const at = writeContext(), done = JSON.stringify(raw.value)
    return () => {
      if (readOnly.value) throw new Error('只读，不能改')
      if (writeContext() !== at) throw new Error('已经换了战役或存档分支，不能撤销')
      const now = raw.value as Record<string, unknown>
      if (JSON.stringify(now) !== done && JSON.stringify({ ...now, journal: noteApi.beforeEcho(now.journal) }) !== done) throw new Error('这之后又有别的改动，不能整体撤销了')
      back()
    }
  }
  const atlasDeleteImpact = (id: string) => atlasDeleteImpactOf(view.value, id)
  /** 删地图集：moveTo = 图转去这个集；null = 连图一起删。 */
  async function removeAtlas(id: string, moveTo: string | null, opts: DeleteOpts = {}): Promise<void> {
    const { map, changed } = deleteAtlas(raw.value, id, moveTo, opts)
    const next = await cleanScenes(map, changed)
    write(() => next)
    const st = local.value
    if (st) { delete st.lastScene[id]; if (st.atlas === id) { st.atlas = moveTo ?? null } }
  }
  /** 中间文件夹：挪到别处、删掉（how = 只删它 / 连里面的图）。 */
  async function moveMapFolder(id: string, to: { folder: string; before: string | null }): Promise<void> {
    if (readOnly.value) throw new Error('只读，不能改')
    const { map, changed } = moveFolderOp(raw.value, id, to)
    const next = await cleanScenes(map, changed)
    if (JSON.stringify(next) !== JSON.stringify(raw.value)) write(() => next)
    followAtlas()
  }
  async function removeMapFolder(id: string, how: 'keep' | 'delete', opts: DeleteOpts = {}): Promise<void> {
    if (readOnly.value) throw new Error('只读，不能改')
    const { map, changed } = removeFolderOp(raw.value, id, how, opts)
    const next = await cleanScenes(map, changed)
    write(() => next)
    const st = local.value
    if (st?.scene && !view.value.scenes.some((s) => s._id === st.scene)) st.scene = null
    followAtlas()
  }
  /** 正看着的图跟着文件夹换了地图集：左栏跟过去。 */
  function followAtlas(): void { const st = local.value, s = view.value.scenes.find((x) => x._id === st?.scene), at = s ? atlasOfScene(view.value, s) : null; if (st && at) st.atlas = at }
  /** 切「手动 / 按名称」（只改本机记的开关，不动数据）：本战役 / 地图库各一个。 */
  function setSceneOrder(which: 'campaign' | 'library', mode: SortMode): void { const st = which === 'library' ? mapViewOf(MAP_LIBRARY_KEY) : campaignLocal.value; if (st) st.atlasOrder = mode }
  function setAtlasOrder(order: SortMode): void { setSceneOrder(space.value === 'library' ? 'library' : 'campaign', order) }
  // ───────── 手动顺序（P8-4 4A）：同级地图和地图集的前后，写官方 Scene.sort / Folder.sort，一次写入 ─────────
  /** 把一张图放到某一级的某个位置（拖动松手 / 菜单上移下移 / 指定位置共用）。没有变化 = 什么都不写。 */
  async function placeScene(id: string, slot: Slot): Promise<boolean> {
    const { map, changed } = placeSceneOp(raw.value, id, slot)
    if (!changed.length) return false
    const next = await cleanScenes(map, changed)
    write(() => next)
    return true
  }
  /** 上移 / 下移 / 最前 / 最后：按完整同级列表算（含被搜索隐藏的）。到头 = false。 */
  async function stepScene(id: string, step: Step): Promise<boolean> {
    const me = sceneOrThrow(id)
    const slot = stepSlot(scenesIn(view.value, atlasOfScene(view.value, me)), id, step)
    return slot ? placeScene(id, slot) : false
  }
  /** 地图集放到某集之前（before = null = 末尾）。 */
  async function placeAtlas(id: string, before: string | null): Promise<boolean> {
    const order = atlasOrderWith(atlasListManual.value, id, before)
    if (!order) return false
    await orderAtlases(order)
    return true
  }
  async function stepAtlas(id: string, step: Step): Promise<boolean> {
    const order = atlasStepOrder(atlasListManual.value, id, step)
    if (!order) return false
    await orderAtlases(order)
    return true
  }

  /** 换某层底图；空白图第一次放底图时顺带把场景尺寸设成图片尺寸。 */
  async function setLevelImage(id: string, levelId: string, image: ImageImport): Promise<void> {
    const before = sceneOrThrow(id)
    // 空间已经定了的图（数据按图幅、经纬度定过，或这一层有配准）：尺寸和配准都不动，图铺满，地点一个像素都不挪。用户自己建的、什么都没有的空白图照旧用图片的尺寸
    const had = readGeoref(pluginFlags(levelsOf(before).find((l) => l._id === levelId) ?? ({} as LevelData)).georef)
    const fixed = isBlank(before) && !!before.width && !!before.height && (!!had || src.sources.value.some((x) => x.uses.some((u) => u.as === 'data' && u.scene === id)))
    const wasBlank = isBlank(before) && !fixed
    await edit(id, (s) => ({
      ...s,
      ...(wasBlank ? { width: image.width, height: image.height } : {}),
      levels: (s.levels as Record<string, unknown>[]).map((l) => (l._id === levelId ? withSceneFlag(withSceneFlag({ ...l, background: { ...(isObject(l.background) ? l.background : {}), src: image.src } }, 'tiles', undefined), 'georef', (fixed && had?.crs ? had : null) ?? georefFor(wasBlank ? null : before, image)) : l)),
    }))
    // 空白图第一次放底图：场景尺寸变成图片尺寸，像素坐标的数据按整张图的范围跟着缩放（UNIT 3）
    // 图上已经画了墙、放了棋子的：它们的位置不动，手画的也就跟着不动，不然两边对不上
    if (wasBlank && !held(before) && before.width && before.height) rescaleLayers(id, image.width / before.width, image.height / before.height)
  }

  /** 设 / 清某层的玩家版（src = null 清掉）。 */
  async function setPlayerImage(id: string, levelId: string, src: string | null, from?: LibraryMapId): Promise<void> {
    await edit(id, (s) => {
      const next = { ...s, levels: (s.levels as Record<string, unknown>[]).map((l) => (l._id === levelId ? withSceneFlag(l, 'playerImage', src ?? undefined) : l)) }
      // 库里来的玩家版（P8-2）：这一层的玩家版是库里哪张图，记在主图的库地图标记 players 里（换掉 / 清掉这一层的玩家版时这一条跟着换 / 清），用途反查靠它
      const lm = (s.flags as Record<string, Record<string, unknown>> | undefined)?.[MAP_FLAG]?.libraryMap
      if (!isObject(lm)) return next
      const same = from && from.set === lm.set && from.prop === lm.prop && String(from.corpus).toLowerCase() === String(lm.corpus).toLowerCase()
      const mine = !!(src && from && same)
      // 一张主图可以有不止一张库里的玩家版（玩家版、叠加层）：底图只显示最后写的那张，但都记下，不然下次整本导入又当成没导过、来回换
      const players = (Array.isArray(lm.players) ? lm.players : []).filter((p) => !(isObject(p) && p.level === levelId && (!mine || p.map === from!.map)))
      if (mine) players.push({ map: from!.map, level: levelId })
      const { players: _old, ...rest } = lm
      return withSceneFlag(next, 'libraryMap', players.length ? { ...rest, players } : rest)
    })
  }

  // ───────── 层级版本（2V，设计 D08-V；存法见 core/map/versions.ts）─────────
  // 只改这一层的底图 / 玩家版 / 版本清单这几个字符串字段，不需要交官方类洗整张图（切版本是高频操作）；一次写入 = 一步。
  function versionWritable(what: string): void { if (readOnly.value) throw new Error(`只读模式下无法${what}（另一个窗口正在使用助手）`) }
  function levelDocOrThrow(id: string, levelId: string): Record<string, unknown> {
    const l = ((sceneOrThrow(id) as Record<string, unknown>).levels as Record<string, unknown>[] | undefined)?.find((x) => x._id === levelId)
    if (!l) throw new Error('找不到这一层')
    return l
  }
  function writeLevelDoc(id: string, levelId: string, next: Record<string, unknown>): void {
    const s = sceneOrThrow(id)
    write((map) => replaceScene(map, { ...s, levels: ((s.levels ?? []) as Record<string, unknown>[]).map((l) => (l._id === levelId ? next : l)) }))
  }
  /** 给这一层加一个版本（成为最后一个并切过去）；name 不给 = 文件名末词。交回新版本编号。 */
  async function addLevelVersion(id: string, levelId: string, image: { src: string; name: string }, name?: string): Promise<string> {
    versionWritable('添加版本')
    const l = levelDocOrThrow(id, levelId)
    const n = versionsOf(l as unknown as LevelData).length || 1
    const r = addVersion(l, { name: name?.trim() || versionNameFromFile(image.name, n + 1), src: image.src })
    writeLevelDoc(id, levelId, r.level)
    return r.id
  }
  async function renameLevelVersion(id: string, levelId: string, versionId: string, name: string): Promise<void> {
    versionWritable('改版本名')
    writeLevelDoc(id, levelId, renameVersion(levelDocOrThrow(id, levelId), versionId, name))
  }
  /** 换某个版本的底图：第一个版本 = 原来的换底图（连带配准）；其余只换那张图。 */
  async function setLevelVersionImage(id: string, levelId: string, versionId: string, image: ImageImport): Promise<void> {
    versionWritable('换版本底图')
    const v = versionsOf(levelDocOrThrow(id, levelId) as unknown as LevelData).find((x) => x.id === versionId)
    if (!v) throw new Error('这一层没有这个版本')
    if (v.first) { await setLevelImage(id, levelId, image); return }
    writeLevelDoc(id, levelId, setVersionSrc(levelDocOrThrow(id, levelId), versionId, image.src))
  }
  async function setLevelVersionPlayer(id: string, levelId: string, versionId: string, src: string | null): Promise<void> {
    versionWritable('改玩家版')
    const v = versionsOf(levelDocOrThrow(id, levelId) as unknown as LevelData).find((x) => x.id === versionId)
    if (!v) throw new Error('这一层没有这个版本')
    if (v.first) { await setPlayerImage(id, levelId, src); return }
    writeLevelDoc(id, levelId, setVersionPlayer(levelDocOrThrow(id, levelId), versionId, src))
  }
  /** 切版本（战役事实：存在存档里，读档回到当时的版本；只换底图和玩家版，队伍、视口、要素、笔记都不动）。 */
  async function switchLevelVersion(id: string, levelId: string, versionId: string): Promise<void> {
    versionWritable('切换版本')
    const l = levelDocOrThrow(id, levelId)
    if (currentVersionOf(l as unknown as LevelData)?.id === versionId) return
    writeLevelDoc(id, levelId, setCurrentVersion(l, versionId))
  }
  /** 删一个版本：立即删，6 秒内可撤销（撤销 = 这一层原样换回）。图片文件由全插件共用的回收入口认引用后回收，这里不删。 */
  /** 删这个版本会连带删掉什么（确认窗用；只算不写）。 */
  function versionLoss(id: string, levelId: string, versionId: string): { refs: TargetRef[]; counts: Array<{ name: string; count: number }> } {
    const scene = byId.value.get(id) as unknown as Record<string, unknown> | undefined
    if (!scene) throw new Error('这张图不存在')
    const plan = planVersionDelete(scene, levelId, versionId)
    return { refs: plan.gone.map((g) => ({ kind: 'embedded', scene: id, field: g.collection, id: g.id })), counts: plan.counts }
  }
  async function removeLevelVersion(id: string, levelId: string, versionId: string, opts: { withNotes?: boolean } = {}): Promise<void> {
    versionWritable('删除版本')
    const r = removeVersion(structuredClone(levelDocOrThrow(id, levelId)), versionId)
    const before = structuredClone(raw.value) as Record<string, unknown>
    const scene = (before.scenes as Record<string, unknown>[]).find((s) => s._id === id)
    if (!scene) throw new Error('这张图不存在')
    const plan = planVersionDelete(scene, levelId, versionId)
    const next = { ...plan.scene, levels: (plan.scene.levels as Record<string, unknown>[]).map((l) => (l._id === levelId ? r.level : l)) }
    const map = { ...before, scenes: (before.scenes as Record<string, unknown>[]).map((s) => (s._id === id ? next : s)) }
    write(() => (plan.gone.length ? settleGone(before, map, opts) : map))
    const after = JSON.stringify(raw.value)
    useToastStore().undoable(`已删除版本「${r.removed.name || '未命名'}」`, () => {
      if (readOnly.value) return
      if (JSON.stringify(raw.value) !== after) { useToastStore().error('之后又改过地图，不能整步撤销'); return }
      write(() => before)
    })
  }
  // ───────── 玩家底图管理（D08 页签①，12-18 定案）：两个原子操作，一次写入 = 一步撤销 ─────────
  /** 完整底图 ⇄ 玩家底图对调（这一层，或这一层的某个版本）。 */
  async function swapBaseAndPlayer(id: string, levelId: string, versionId?: string): Promise<void> {
    versionWritable('互换底图')
    const snapshot = structuredClone(raw.value) as Record<string, unknown>
    write(() => swapPlayerBase(raw.value, id, levelId, versionId))
    useToastStore().undoable('已互换完整底图和玩家底图', () => { if (readOnly.value) return; write(() => snapshot) })
  }
  /** 拿本战役另一层的底图当这一层的玩家底图；removeSource = 设好后把原楼层 / 原地图移除（影响先给用户看，见 assignImpact）。 */
  async function assignPlayerFromLevel(target: LevelRef, from: LevelRef, removeSource = false): Promise<{ removed: 'none' | 'level' | 'scene' }> {
    versionWritable('设玩家底图')
    const snapshot = structuredClone(raw.value) as Record<string, unknown>
    const r = assignPlayer(raw.value, target, from, removeSource)
    write(() => r.map)
    if (r.removed === 'scene' && local.value?.scene === from.scene) local.value.scene = null
    if (r.removed === 'level' && local.value?.levels[from.scene] === from.level) delete local.value.levels[from.scene]
    useToastStore().undoable(r.removed === 'none' ? '已设玩家底图' : r.removed === 'level' ? '已设玩家底图，并移除了原楼层' : '已设玩家底图，并移除了原地图', () => { if (readOnly.value) return; write(() => snapshot) })
    return { removed: r.removed }
  }
  const assignPlayerBlocker = (target: LevelRef, from: LevelRef, remove: boolean): string | null => { try { return assignBlocker(raw.value, target, from, remove) } catch (e) { return e instanceof Error ? e.message : String(e) } }
  const assignPlayerImpact = (from: LevelRef) => assignImpact(raw.value, from)
  const swapPlayerBlocker = (id: string, levelId: string, versionId?: string): string | null => { try { return swapBlocker(raw.value, id, levelId, versionId) } catch (e) { return e instanceof Error ? e.message : String(e) } }
  const mergeFloorBlocker = (id: string, from: string, into: string): string | null => { try { return mergeBlocker(raw.value, id, from, into) } catch (e) { return e instanceof Error ? e.message : String(e) } }
  const mergeFloorImpact = (id: string, from: string, into: string) => mergeImpact(raw.value, id, from, into)
  /** 合并到其他楼层作为版本：整段先算好交官方洗，一次写入；6 秒内可撤销（整个地图块原样换回）。交回提示和并进来的版本名。 */
  async function mergeFloorAsVersion(id: string, from: string, into: string): Promise<{ warnings: string[]; added: string[] }> {
    versionWritable('合并楼层')
    const snapshot = structuredClone(raw.value) as Record<string, unknown>
    const r = mergeLevelAsVersion(raw.value, id, from, into)
    const next = await settleScenes(r.map, [id])
    write(() => next)
    if (local.value?.levels[id] === from) local.value.levels[id] = into
    useToastStore().undoable(`已把楼层并成版本：${r.added.join('、')}`, () => { if (readOnly.value) return; write(() => snapshot) })
    return { warnings: r.warnings, added: r.added }
  }

  /** 加一层（官方默认名），可带底图；加完切到新层。 */
  async function addLevel(id: string, image?: ImageImport | null): Promise<string> {
    const before = sceneOrThrow(id)
    const levelId = docId()
    const wasBlank = isBlank(before)
    const data = image && wasBlank ? { ...before, width: image.width, height: image.height } : before
    const scene = await kernel({ kind: 'addLevel', data: data as Record<string, unknown>, level: { _id: levelId, src: image?.src ?? null } })
    write((map) => replaceScene(map, scene))
    if (local.value) local.value.levels[id] = levelId
    const g = image ? georefFor(wasBlank ? null : before, image) : undefined
    if (g) await setLevelGeoref(id, levelId, g)
    return levelId
  }

  /** 设 / 清一层楼底图的地理配准（P8-F；null = 清掉）。 */
  /** 场景大小和这一层的配准一次写入（位置修复：底图框架决定场景范围）。 */
  async function setSceneFrame(id: string, levelId: string, size: { width: number; height: number }, g: Georef): Promise<void> {
    await edit(id, (s) => ({ ...s, width: size.width, height: size.height, levels: (s.levels as Record<string, unknown>[]).map((l) => (l._id === levelId ? withSceneFlag(l, 'georef', g) : l)) }))
  }
  async function setLevelGeoref(id: string, levelId: string, g: Georef | null): Promise<void> {
    await edit(id, (s) => ({ ...s, levels: (s.levels as Record<string, unknown>[]).map((l) => (l._id === levelId ? withSceneFlag(l, 'georef', g ?? undefined) : l)) }))
  }

  /** 配准（用户明确指定）：数据的这个范围 = 图上的这块像素（yDown = 数据 y 轴向下）。没底图图片的层级配好后变成空白画布、能画数据。 */
  async function setLevelGeorefByRanges(id: string, levelId: string, data: DataRect, px: PxRect, yDown: boolean, crs?: string): Promise<void> {
    await setLevelGeoref(id, levelId, georefFromRanges(data, px, yDown, crs))
  }
  /** 配准（用户明确指定）：几对控制点按最小二乘解；交回每个点的残差（数据坐标单位）。 */
  async function setLevelGeorefByPoints(id: string, levelId: string, pairs: ReadonlyArray<{ px: { x: number; y: number }; data: { x: number; y: number } }>, crs?: string): Promise<number[]> {
    const { georef, residuals } = georefFromPoints(pairs, crs)
    await setLevelGeoref(id, levelId, georef)
    return residuals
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
    const before = structuredClone(raw.value)
    // 这一层的棋子一起删；收在这一层标记里的队员变成没放过（人物不删）；指向该层与该层物件的关联/笔记挂接断开（笔记正文不动）
    const marks = (read.value.view.positions as ReadonlyArray<{ who: string; scene: string; level?: string }>).filter((p) => p.scene === id && p.level === levelId)
    await edit(
      id,
      (x) => ({ ...x, levels: (x.levels as Record<string, unknown>[]).filter((l) => l._id !== levelId), ...(Array.isArray(x.tokens) ? { tokens: (x.tokens as Record<string, unknown>[]).filter((t) => t.level !== levelId) } : {}), ...(x.initialLevel === levelId ? { initialLevel: null } : {}) }),
      undefined,
      (next) => {
        const cleaned = settleGone(before, next)
        return marks.length ? applyParty(cleaned, { positions: marks.map((m) => ({ who: m.who, value: null })), groups: [] }) : cleaned
      },
    )
  }

  // ───────── 搬层级（驾驶员 12-15）：整段先算好、逐张交官方洗，最后一次写；中途出错什么都不写 ─────────
  async function settleScenes(map: Record<string, unknown>, ids: readonly string[]): Promise<Record<string, unknown>> {
    let next = map
    for (const id of ids) { const s = readMap(next).view.scenes.find((x) => x._id === id); if (s) next = replaceScene(next, await kernel({ kind: 'clean', data: s as Record<string, unknown> })) }
    return next
  }
  /** 撤销提示：和 tracked 同一套保护——这之后又改过，就不整体换回去。写完以后立刻调用。 */
  const undoWith = (msg: string, snapshot: Record<string, unknown>, after?: () => void): void => {
    const undo = guardedBack(() => { write(() => snapshot); after?.() })
    useToastStore().undoable(msg, () => { try { undo() } catch (e) { useToastStore().error(e instanceof Error ? e.message : String(e)) } })
  }
  const levelNameOf = (sceneId: string, levelId: string): string => levelsOf(sceneOrThrow(sceneId)).find((l) => l._id === levelId)?.name ?? ''
  /** 现在画布正看着这一层吗（搬走后要跟过去，不黑屏）。 */
  const viewingLevel = (sceneId: string, levelId: string): boolean => current.value?._id === sceneId && level.value?._id === levelId
  /** 搬 / 拆 / 并 前的「只算不写」（设计 A5「会发生什么」）：数字和拦截原因就是真搬时算的那一次。 */
  const levelMoveImpactOf = (from: string, levelId: string, to: string) => levelMoveImpact(raw.value, from, levelId, to, importApi.originals.value)
  const splitImpactOf = (from: string, levelId: string) => splitImpact(raw.value, from, levelId, importApi.originals.value)
  const mergeMapBlockerOf = (from: string, into: string): string | null => mergeMapBlocker(raw.value, from, into)
  function mergeMapImpactOf(from: string, into: string) {
    const why = mergeMapBlocker(raw.value, from, into)
    if (why) return { ok: false as const, why }
    try { return { ok: true as const, plan: mergeMapPlan(raw.value, from, into, importApi.originals.value) } } catch (e) { return { ok: false as const, why: e instanceof Error ? e.message : String(e) } }
  }
  /** 同一集同一上级下有没有叫这个名字的图（用户自己填的名字重名就拦；系统起的名字自动加（2））。 */
  function nameTakenUnder(atlas: string | null, parent: string | null, name: string): boolean {
    const list = scenesIn(view.value, atlas)
    const parents = effectiveParents(list)
    const n = name.trim()
    return list.some((s) => s.name === n && (parents.get(s._id) ?? null) === parent)
  }
  /** 把一张图的一层搬到另一张已有的图。交回这一层在目标图里的编号、提示、自动改名；一次写入，6 秒内可撤销。 */
  async function moveLevelTo(from: string, levelId: string, to: string): Promise<{ level: string; warnings: string[]; renamed: { from: string; to: string } | null; followed: boolean }> {
    const snapshot = structuredClone(raw.value) as Record<string, unknown>
    const originals = await importApi.loadOriginals([from, to])
    const levelName = levelNameOf(from, levelId), toName = sceneOrThrow(to).name
    const viewing = viewingLevel(from, levelId)
    const r = moveLevel(raw.value, from, levelId, to, originals)
    const next = await settleScenes(r.map, r.touched)
    const was = local.value ? { scene: local.value.scene, atlas: local.value.atlas, levels: { ...local.value.levels } } : null
    write(() => next)
    if (local.value) {
      if (local.value.levels[from] === levelId) delete local.value.levels[from]
      if (viewing) { open(to); local.value.levels[to] = r.level }
    }
    undoWith(`已把「${levelName}」搬到「${toName}」`, snapshot, () => { if (was && local.value) { local.value.scene = was.scene; local.value.atlas = was.atlas; local.value.levels = was.levels } })
    return { level: r.level, warnings: r.warnings, renamed: r.renamed, followed: viewing }
  }
  /** 把一层拆出来成一张新图（默认同一地图集、顶层；网格、尺寸照原图）。名字必填、同一上级下不能重名。交回新图编号和提示；一次写入，可撤销。 */
  async function splitLevel(from: string, levelId: string, target: { name: string; atlas?: string | null; parent?: string | null }): Promise<{ id: string; warnings: string[]; followed: boolean }> {
    const snapshot = structuredClone(raw.value) as Record<string, unknown>
    const src = sceneOrThrow(from)
    const folder = target.atlas ?? atlasOf(src)
    if (!folder || !atlasList.value.some((a) => a._id === folder)) throw new Error('地图集不存在')
    const parent = target.parent ?? null
    if (parent) { const p = byId.value.get(parent); if (!p || atlasOf(p) !== folder) throw new Error('上级地图要在同一个地图集里') }
    const name = target.name.trim()
    if (!name) throw new Error('新地图名称不能为空')
    if (name.length > 60) throw new Error('新地图名称最多 60 个字')
    if (nameTakenUnder(folder, parent, name)) throw new Error(`同一上级下已经有叫「${name}」的地图`)
    const originals = await importApi.loadOriginals([from])
    const levelName = levelNameOf(from, levelId)
    const viewing = viewingLevel(from, levelId)
    const _id = docId()
    const data: Record<string, unknown> = { _id, name, folder, sort: endSort(raw.value, folder, parent), flags: flagsFor(parent, null), ...(src.width ? { width: src.width, height: src.height } : {}), ...(isObject((src as Record<string, unknown>).grid) ? { grid: structuredClone((src as Record<string, unknown>).grid) } : {}) }
    const fresh = await kernel({ kind: 'create', data, background: null })
    // 新图建出来自带的那一层空层先去掉（编号是官方固定的，和原图第一层同号），只留搬过来的那一层
    const r = moveLevel(addScene(raw.value, { ...fresh, levels: [] }), from, levelId, _id, originals)
    const scenes = (r.map.scenes as Record<string, unknown>[]).map((s) => (s._id === _id ? { ...s, initialLevel: r.level } : s))
    const next = await settleScenes({ ...r.map, scenes }, r.touched)
    const was = local.value ? { scene: local.value.scene, atlas: local.value.atlas, levels: { ...local.value.levels } } : null
    write(() => next)
    if (local.value) {
      if (local.value.levels[from] === levelId) delete local.value.levels[from]
      if (viewing) { open(_id); local.value.levels[_id] = r.level }
    }
    undoWith(`已把「${levelName}」拆成独立地图「${name}」`, snapshot, () => { if (was && local.value) { local.value.scene = was.scene; local.value.atlas = was.atlas; local.value.levels = was.levels } })
    return { id: _id, warnings: r.warnings, followed: viewing }
  }
  /**
   * 单层图整张并进另一张图，成为它的一层（core/map/level-move.ts mergeMapPlan：整张图共用的归到这一层，关联改指目标图，
   * 这张图自己的相关地点 / 链接 / 库条目 / 参考图并进目标图，然后删掉空了的这张图，它的下级上移一级）。一次写入，可撤销。
   */
  async function mergeMap(from: string, into: string): Promise<{ level: string; warnings: string[]; renamed: { from: string; to: string } | null }> {
    const snapshot = structuredClone(raw.value) as Record<string, unknown>
    const originals = await importApi.loadOriginals([from, into])
    const fromName = sceneOrThrow(from).name, intoName = sceneOrThrow(into).name
    const r = mergeMapPlan(raw.value, from, into, originals)
    const next = await settleScenes(r.map, [into, ...r.movedUp])
    const was = local.value ? { scene: local.value.scene, atlas: local.value.atlas, levels: { ...local.value.levels } } : null
    const viewing = current.value?._id === from
    write(() => next)
    if (local.value) {
      if (viewing) { open(into); local.value.levels[into] = r.level }
      delete local.value.levels[from]
    }
    undoWith(`已把「${fromName}」并入「${intoName}」，成为它的一层`, snapshot, () => { if (was && local.value) { local.value.scene = was.scene; local.value.atlas = was.atlas; local.value.levels = was.levels } })
    return { level: r.level, warnings: r.warnings, renamed: r.renamed }
  }

  /** 楼层排序：按给的编号顺序重排官方 sort（下面的在前）。 */
  async function orderLevels(id: string, order: string[]): Promise<void> {
    await edit(id, (x) => ({ ...x, levels: (x.levels as Record<string, unknown>[]).map((l) => ({ ...l, sort: Math.max(0, order.indexOf(String(l._id))) })) }))
  }

  // ───────── 要素图层（UNIT 3，执行文档 P8-U3_要素层；存档 map.layers[]，不经官方小窗——图层不是 FVTT 文档） ─────────
  // 位置和半径变更沿用原图层，避免拖图章时重读全部要素。
  // 统一视图（F3）：旧导入、手画（存档 map.layers）+ 新来源（map.sources 的子层，要素来自读取缓存、叠上本战役的修改）同一种图层
  const rawLayers = computed(() => (raw.value as { layers?: unknown } | undefined)?.layers)
  const rawScenes = computed(() => (raw.value as { scenes?: unknown } | undefined)?.scenes)
  const layerRead = computed(() => legacyViews({ layers: rawLayers.value, scenes: rawScenes.value }))
  // 新来源的读取（打开、按需读、按编号取、搜索、按页访问、原生值、移除与还原、内容盘点）在 stores/map-sources.ts
  const wanted = computed(() => {
    const ids = new Set<string>()
    if (current.value) ids.add(current.value._id)
    for (let s = party.value ? byId.value.get(party.value.scene) : undefined, n = 0; s && n < 32; s = byId.value.get(String((s.flags as Record<string, { parent?: string }> | undefined)?.[MAP_FLAG]?.parent ?? '')), n++) ids.add(s._id)
    return [...ids]
  })
  const src = useMapSources({ app, raw, limited: () => local.value?.sight === 'limited', wanted, positions: computed(() => view.value.positions), scenes, write, readOnly, areas: (pack, prop, corpus, areas) => areasInCorpus(libSvc(), pack, prop as CorpusProp, corpus, areas) })
  const { areaAlias, sources, sourceErrors, sourceLayerViews, rebuildSource, tableLayers } = src
  /** 读这张图的来源；归属要看的场景原件清单一起读出来。 */
  const ensureSources: typeof src.ensureSources = async (id, opts) => { await Promise.all([src.ensureSources(id, opts), importApi.loadOriginals([id])]) }
  /** 全部图层（所有图；新来源只含已打开目录的；没整层读的子层只有按编号取出的几个要素，count 是真实总数）。 */
  /** 限知：设了秘密的要素整个不出现（画布、搜索、附近、计数都读这一份）；没有秘密的图层原样不复制。 */
  const allLayers = computed(() => {
    const all = [...layerRead.value.layers, ...sourceLayerViews.value]
    if (local.value?.sight !== 'limited') return all
    return all.map((l) => (l.features.some((f) => f.gm) ? { ...l, features: l.features.filter((f) => !f.gm) } : l))
  })
  /** 当前图当前层上的图层。 */
  /** 只剩认旧键用的来源子层：同一份来源在这张图上有一层的东西就在场景原件里，它的几层就都算（拆层带过来的，没搬的那几层也不另列）。 */
  const legacyLanding = computed(() => {
    const m = raw.value as { sources?: unknown; scenes?: unknown } | undefined, on = new Set<string>()
    for (const l of sourceLayerViews.value) { const p = parseSourceLayerId(l.id); if (p && isLegacyObjectLayer(m?.sources, l, m?.scenes)) on.add(`${p.source}|${p.use}`) }
    return on
  })
  const isLegacy = (l: Pick<MapLayer, 'id'>): boolean => { const p = parseSourceLayerId(l.id); return !!p && legacyLanding.value.has(`${p.source}|${p.use}`) && /\/(walls|lights|sounds|tiles|tokens|drawings|regions|notes)$/.test(p.item) }
  const sceneLayers = computed<MapLayer[]>(() => (current.value ? layersOn(allLayers.value.filter((l) => l.scene === current.value!._id && !isLegacy(l)), current.value._id, level.value?._id ?? null) : []))
  /** 当前层的底图。 */
  const base = computed(() => effectiveBase(level.value, blankPlane.value || (!!current.value && !!level.value && fileApi.basesOn(current.value._id, level.value._id).length > 0)))
  /** 一层数据在当前底图上画不画得了。 */
  const layerDraw = (l: MapLayer) => drawState(base.value, l)
  /**
   * 每张图每一层上和底图对不上、画不出来的数据（地图树层级行和图行的 [!]，P8-3 B1）：图编号 → 层级编号 → 对不上的图层。
   * level = 图层自己挂在哪（null = 整张图共用，每层都会画它）：树把整图共用的问题报在「整图共用」行，不在每层重复。
   * 和画布的问题提示同一个判断（drawState）；读取器说没有几何的层本来就不画，不算对不上。
   */
  const mismatchLevels = computed(() => {
    const out = new Map<string, Map<string, Array<{ layer: string; name: string; reason: string; level: string | null }>>>()
    for (const s of scenes.value) {
      for (const lv of levelsOf(s)) {
        const b = effectiveBase(lv, fileApi.basesOn(s._id, lv._id).length > 0)
        const bad = layersOn(allLayers.value, s._id, lv._id).flatMap((l) => { if (l.meta?.geometry === 'no' || isLegacy(l)) return []; const d = drawState(b, l); return d.state === 'mismatch' ? [{ layer: l.id, name: l.name, reason: d.reason, level: l.level ?? null }] : [] })
        if (!bad.length) continue
        if (!out.has(s._id)) out.set(s._id, new Map())
        out.get(s._id)!.set(lv._id, bad)
      }
    }
    return out
  })
  /** 有数据和底图对不上的图（每张图第一条，给一句话原因）。 */
  const mismatchScenes = computed(() => {
    const out = new Map<string, string>()
    for (const [id, lv] of mismatchLevels.value) { const first = [...lv.values()][0]?.[0]; if (first) out.set(id, `「${first.name}」${first.reason}`) }
    return out
  })
  /** 画布视野（场景像素；画布移动后告诉 store，给批量清单「只看视野内」）。 */
  const viewBounds = ref<{ minX: number; minY: number; maxX: number; maxY: number } | null>(null)
  /**
   * 当前图藏起来的图层 / 分类 / 对象（M4 B2：只存本机，按图各记各的，绝不写战役存档）。
   * 本机有这张图的记录 = 完全按记录；没有 = 默认（文件里 visible:false 的层藏着、画图用的底子不勾、网格自带的显示设置）。没勾的不画、点不到、不列在附近；位置链不看它。
   */
  const hiddenKeys = computed(() => {
    const s = current.value
    if (!s) return new Set<string>()
    return upgradeMarks(effectiveHidden(ui.value?.hidden[s._id], () => defaultsOf(s)), s._id)
  })
  /** 只看（稿 §3.2.1）：画出来当背景，在地图上点不中，也不进附近。用户自己勾的，不看是哪一种东西。 */
  const behindKeys = computed((): ReadonlySet<string> => new Set(current.value ? ui.value?.behind[current.value._id] ?? [] : []))
  function setBehind(key: string, on: boolean): void {
    const u = ui.value, s = current.value
    if (!u || !s) return
    const next = withShown(u.behind[s._id] ?? [], [key], !on)
    if (next.length) u.behind[s._id] = next; else delete u.behind[s._id]
  }
  const isBehind = (key: string): boolean => { if (!behindKeys.value.size) return false; const h = featureAt(key); return !!h && isFeatureHidden(behindKeys.value, h.layer, h.feature) }
  const defaultsOf = (s: SceneData): Set<string> => {
    const has = new Map(levelsOf(s).map((lv) => [lv._id, fileApi.basesOn(s._id, lv._id).length > 0 || ['image', 'tiles', 'unknown'].includes(baseOf(lv).kind)]))
    const here = s._id === current.value?._id ? level.value?._id : levelsOf(s)[0]?._id
    return defaultHidden(allLayers.value.filter((l) => l.scene === s._id), gridOf(s)?.visible === false, (l) => !!has.get(l.level ?? here ?? ''))
  }
  /**
   * 动过勾选的图（有本机记录）又加了文件：新文件里默认不勾的也记进去，不然新来的底子会全冒出来。文件读完才知道有什么，所以先记下来源，读完再补。
   * 还没读完就动了勾选的（刚打开图、数据还在读）也走这里。
   */
  const unjudged = shallowReactive(new Map<string, Set<string>>())
  function judgeLater(sceneId: string, sourceIds: Iterable<string>): void {
    if (!ui.value?.hidden[sceneId]) return
    unjudged.set(sceneId, new Set([...(unjudged.get(sceneId) ?? []), ...sourceIds]))
    judgeNow()
  }
  function judgeNow(): void {
    const u = ui.value
    for (const [sceneId, ids] of unjudged) {
      const s = byId.value.get(sceneId), record = u?.hidden[sceneId]
      if (!s || !record) { unjudged.delete(sceneId); continue }
      const mine = allLayers.value.filter((l) => l.scene === sceneId && l.origin?.source), ready = [...ids].filter((id) => { const ls = mine.filter((l) => l.origin!.source === id); return ls.length > 0 && ls.every((l) => !l.pending || l.visible === false) })
      if (!ready.length) continue
      const heads = mine.filter((l) => ready.includes(l.origin!.source!)).map((l) => l.id), more = [...defaultsOf(s)].filter((k) => heads.some((id) => k === id || k.startsWith(`${id}|`) || k.startsWith(`${id}/`)))
      if (more.length) u!.hidden[sceneId] = [...new Set([...record, ...more])]
      for (const id of ready) ids.delete(id)
      if (!ids.size) unjudged.delete(sceneId)
    }
  }
  watch(() => (unjudged.size ? allLayers.value : null), (now) => { if (now) judgeNow() })
  /** 改藏起来的键（整组换，本机）；不写存档，不触发「未保存修改」，只读窗也能改。 */
  function setHidden(keys: string[]): void {
    const u = ui.value, s = current.value
    if (!u || !s) return
    const first = !u.hidden[s._id]
    u.hidden[s._id] = [...new Set(keys)]
    if (first) judgeLater(s._id, allLayers.value.flatMap((l) => (l.scene === s._id && l.pending && l.visible !== false && l.origin?.source ? [l.origin.source] : [])))
  }
  /** 回到数据原样的勾选（清掉这张图的本机记录）。 */
  function resetHidden(): void {
    const u = ui.value, s = current.value
    if (u && s) { delete u.hidden[s._id]; delete u.behind[s._id]; unjudged.delete(s._id) }
  }
  /** 导入时照作者工程设一张图的开局显示（P8-F B4：QGIS 没勾的层藏着、互斥组 = 镜片）；镜片同名的换成新的。本机界面态，不进存档。 */
  function setSceneView(sceneId: string, hidden: string[], lenses: Array<{ name: string; hidden: string[] }>): void {
    const u = ui.value
    if (!u) return
    u.hidden[sceneId] = [...new Set(hidden)]
    const names = new Set(lenses.map((l) => l.name))
    if (lenses.length) u.lenses[sceneId] = [...(u.lenses[sceneId] ?? []).filter((l) => !names.has(l.name)), ...lenses]
  }
  /** 作者组织文件（.qgs 等）原件存进资产库，地址记在场景 flags.source（P8-F 执行文档 §3）。 */
  async function setSceneSource(sceneId: string, file: File, mime: string): Promise<void> {
    const src = await app.svc().assets.storeBytes(new Uint8Array(await file.arrayBuffer()), mime)
    if (!src) throw new Error(`这个文件类型还不能存：${file.name}`)
    await edit(sceneId, (s) => withSceneFlag(s, 'source', src))
  }
  /** 能画的图层 + 各自的坐标换算（没底图、对不上的不在里面）。 */
  const drawable = computed(() => sceneLayers.value.flatMap((layer) => { const toPx = toScenePx(base.value, layer); return toPx ? [{ layer, toPx }] : [] }))
  /** 画布要画的东西（场景像素）。 */
  /** SVG 图形编号 → 左栏里的对象键（一个地点可能有图标、港口、名字好几个图形）；关着的不算。 */
  const svgObjects = computed(() => { const m = new Map<string, string>(); for (const { layer: l } of drawable.value) if (l.meta?.paintedByBase && !hiddenKeys.value.has(l.id)) for (const f of l.features) if (!isFeatureHidden(hiddenKeys.value, l, f)) for (const p of Array.isArray(f.properties._parts) ? f.properties._parts as string[] : [f.id]) m.set(p, `${l.id}/${f.id}`); return m })
  const svgObjectOf = (id: string): string | null => svgObjects.value.get(id) ?? null
  /** 关掉了的 SVG 地点（图形编号）：画面上也要藏。 */
  const svgHidden = computed(() => drawable.value.flatMap(({ layer: l }) => (l.meta?.paintedByBase ? l.features.filter((f) => isFeatureHidden(hiddenKeys.value, l, f)).flatMap((f) => (Array.isArray(f.properties._parts) ? f.properties._parts as string[] : [f.id])) : [])))
  /** 画的和名字标签用这个。 */
  /** 限知下没探到的要素不画、不列、点不中。 */
  function onlyKnown(items: ReturnType<typeof drawItems>): ReturnType<typeof drawItems> {
    const at = gateHere()
    if (!at) return items
    return { regions: items.regions.filter((r) => knownGeometry(r.geometry, at)), streets: items.streets.filter((r) => knownShape({ type: 'path', points: r.points }, at)), markers: items.markers.filter((r) => at(r.x, r.y)) }
  }
  const featureItems = computed(() => onlyKnown(drawItems(drawable.value, hiddenKeys.value)))
  /** 点得中的：画着的里面去掉只看的。点选、悬停、框选、双击、吸附、附近都问这个。 */
  const pickItems = computed(() => (behindKeys.value.size ? onlyKnown(drawItems(drawable.value, new Set([...hiddenKeys.value, ...behindKeys.value]))) : featureItems.value))
  /** 这张图上的区块层，统一换成场景像素（经纬度的层也算所在 / 附近；P8-F）。 */
  const regionLayersPx = computed(() => (current.value ? regionsOn(current.value._id, level.value?._id ?? null) : []))
  /** 一张图的底图：当前这张照正开着的楼层，别的照它开局那一层。 */
  const levelOn = (scene: SceneData, id: string | null): LevelData | null => { const all = levelsOf(scene); return (id ? all.find((l) => l._id === id) : null) ?? (scene._id === current.value?._id ? level.value : null) ?? initialLevelOf(scene) ?? all[0] ?? null }
  const baseOn = (scene: SceneData, l: LevelData | null): ReturnType<typeof effectiveBase> => (scene._id === current.value?._id && l?._id === level.value?._id ? base.value : effectiveBase(l, !!l && fileApi.basesOn(scene._id, l._id).length > 0))
  const regionsKept = new Map<string, { from: MapLayer[]; base: string; out: MapLayer[] }>()
  /** 一张图一层楼上的区域，换算成场景像素。右栏「所在」和左栏【笔记】用的是同一份；图层没变就交回同一个数组（区域索引按数组记着，不重建）。 */
  function regionsOn(sceneId: string, levelId: string | null = null): MapLayer[] {
    const s = byId.value.get(sceneId)
    if (!s) return []
    const l = levelOn(s, levelId), b = baseOn(s, l), from = layersOn(allLayers.value, sceneId, l?._id ?? null).flatMap((x) => { const own = x.spatial?.set?.chain === false ? null : pinFaces(x), r = x.spatial?.chain ? asRegions(x) : own ? asRegions(own) : null; return r ? [r] : [] }), sign = JSON.stringify(b), key = `${sceneId}|${l?._id ?? ''}`, old = regionsKept.get(key)
    if (old && old.base === sign && old.from.length === from.length && old.from.every((x, i) => x === from[i])) return old.out
    const out = from.flatMap((x) => { const toPx = toScenePx(b, x); return toPx ? [projectLayer(x, toPx)] : [] })
    regionsKept.set(key, { from, base: sign, out })
    return out
  }
  /** 任何一张图上的要素的代表点（那张图的场景像素）。 */
  function pointOn(key: string): { x: number; y: number } | null {
    const hit = featureAt(key), s = hit ? byId.value.get(hit.layer.scene) : null, a = hit ? anchorOf(hit.feature) : null
    if (!hit || !s || !a) return null
    const toPx = toScenePx(baseOn(s, levelOn(s, hit.layer.level ?? null)), hit.layer)
    if (!toPx) return null
    const [x, y] = toPx(a.x, a.y)
    return { x, y }
  }
  /** 按键（图层编号/要素编号）找当前图上的要素。 */
  //   当前层上没有时再找本战役别的图 / 别的层（数据表页的「详情」看的可能不是当前层上的数据）。
  const featureAt = (given: string) => { const key = areaAlias.value.get(given) ?? given; return findFeature(sceneLayers.value, key) ?? findFeature(allLayers.value, key) ?? findFeature(tableLayers.value, key) }
  /** 要素的代表点（场景像素；画不了的层 = null）。 */
  function featurePoint(key: string): { x: number; y: number } | null {
    const hit = featureAt(key)
    return hit && (hit.layer.scene === current.value?._id || hit.layer.space === 'px') ? pointOn(key) : null
  }
  /** 一个东西在哪几块区域里，从大到小（和左栏【笔记】那棵树同一套）；自己就是区域的，只列它的上级。 */
  function featureAreas(key: string): Array<{ key: string; name: string }> {
    const hit = featureAt(key), at = featurePoint(key)
    return !hit || !at ? [] : areasAround(at, hit.layer.spatial?.chain ? key : undefined).filter((a) => a.key !== key)
  }
  /** 眼前这张图上的一个点在哪几块区域里，从大到小。 */
  function areasAround(at: { x: number; y: number }, self?: string): Array<{ key: string; name: string }> {
    return areaPathOf(regionLayersPx.value, at, self).flatMap((k) => { const r = featureAt(k); return r ? [{ key: k, name: featureName(r.layer, r.feature) || '未命名' }] : [] })
  }
  const layerOrThrow = (id: string): MapLayer => { const l = allLayers.value.find((x) => x.id === id); if (!l) throw new Error(`找不到图层：${id}`); return l }
  /** 加几层到一张图（level 给了 = 只在那层楼）。同一来源（source.key）在这张图上已有 = 整层换掉（再导一次同一个包 = 更新）。交回各层编号。 */
  function addLayers(sceneId: string, drafts: readonly LayerDraft[], levelId: string | null = null): string[] {
    sceneOrThrow(sceneId)
    const ids: string[] = []
    const inputs = drafts.map((d) => {
      const same = d.source ? allLayers.value.find((l) => l.scene === sceneId && l.source?.key === d.source!.key) : undefined
      const id = same?.id ?? docId()
      ids.push(id)
      return { ...d, id, scene: sceneId, ...(levelId ? { level: levelId } : {}) }
    })
    write((map) => {
      const next = putLayers(map, inputs)
      if (next.journal !== undefined && !Array.isArray(next.journal)) throw new Error('笔记目录损坏，无法导入')
      return { ...next, ...collectNotes(next.layers as unknown[], next.journal ?? []) }
    })
    return ids
  }
  function setFeatures(layerId: string, ids: readonly string[], props: Record<string, unknown>): void { layerOrThrow(layerId); write((map) => setFeatureProps(map, layerId, ids, props)) }
  function removeFeatures(layerId: string, ids: readonly string[], opts: DeleteOpts = {}): void { layerOrThrow(layerId); write((map) => { const next = deleteFeatures(map, layerId, ids); return relsAfter(map, next, lostFeatures(map, next, layerId, ids), opts).map }) }
  function removeLayer(layerId: string): void { layerOrThrow(layerId); write((map) => deleteLayer(map, layerId)) }
  function editLayer(layerId: string, change: { name?: string; style?: LayerStyle }): void {
    layerOrThrow(layerId)
    if (change.name !== undefined && !change.name.trim()) throw new Error('图层名字不能为空')
    write((map) => patchLayer(map, layerId, { ...change, ...(change.name !== undefined ? { name: change.name.trim() } : {}) }))
  }
  /**
   * 图层的图标规则（5A B3 的写入，设计 §7.1 / §8 / §12）：cat = 分类值（真实值，不是翻译后的显示名）→ 这一类用这个图标；cat = null → 图层默认图标。
   * icon = null 清除这一条。只改这一条规则，不逐点摊写；一次写入、一步撤销（进地图 ↶↷ 历史）。
   */
  function setIconRule(layerId: string, cat: string | null, icon: PointIcon | null): WriteResult {
    if (readOnly.value) throw new WriteError('readOnly', '这个窗口只能查看，不能修改')
    const l = allLayers.value.find((x) => x.id === layerId)
    if (!l) throw new WriteError('notFound', '这个图层已经不在图上了')
    if (icon && !readPointIcon(icon)) throw new WriteError('invalid', '这个图标的写法不对，没有设置')
    const before = JSON.parse(JSON.stringify(l.style ?? {})) as LayerStyle
    const next = JSON.parse(JSON.stringify(before)) as LayerStyle
    if (cat === null) { if (icon) next.defaultIcon = JSON.parse(JSON.stringify(icon)); else delete next.defaultIcon }
    else {
      const m: Record<string, unknown> = { ...(next.categoryIcons ?? {}) }
      if (icon) m[cat] = JSON.parse(JSON.stringify(icon)); else delete m[cat]
      if (Object.keys(m).length) next.categoryIcons = m; else delete next.categoryIcons
    }
    if (JSON.stringify(before) === JSON.stringify(next)) return unchanged(layerId)
    try { write((map) => patchLayer(map, layerId, { style: next })) } catch (e) { throw new WriteError('failed', `没写进去，原样没动：${failMessage(e)}`) }
    remember({ type: 'layer-style', layer: layerId }, { style: before }, { style: next })
    return written(layerId)
  }
  /** 这一层的面要不要当作区域（笔记按它分组，右栏的所在也用它）：一次写入、一步撤销。 */
  function setAsRegions(layerId: string, on: boolean): WriteResult {
    if (readOnly.value) throw new WriteError('readOnly', '这个窗口只能查看，不能修改')
    const l = allLayers.value.find((x) => x.id === layerId)
    if (!l) throw new WriteError('notFound', '这个图层已经不在图上了')
    if (!!l.spatial?.chain === on) return unchanged(layerId)
    const before = l.spatial?.set?.chain
    try { write((map) => setLayerSpatial(map, [layerId], { chain: on })) } catch (e) { throw new WriteError('failed', `没写进去，原样没动：${failMessage(e)}`) }
    remember({ type: 'layer-fields', layer: layerId, keys: ['chain'] }, before === undefined ? {} : { chain: before }, { chain: on })
    return written(layerId)
  }
  /** 一层的 GeoJSON 原样（导出用）：按这一层的能力（caps.geojson）——来源子层不从这里导（显示缓存的坐标可能丢末位），导出给原件（sourceFiles）。 */
  const layerExport = (id: string) => (allLayers.value.find((l) => l.id === id)?.caps?.geojson === false ? null : layerGeoJson(raw.value, id))
  /** 一层用到的原件（导出 / 下载原文件用；字节在资产库按哈希取）。 */
  const sourceFiles = (layerId: string) => src.layerFiles(layerId)
  /** 子层的空间计算 / 名称字段（可批量）。 */
  /**
   * 图层设置页改名称列 / 分类列 / 图标列（P8-5A §4A.6）：一次写入，进地图 ↶↷ 历史；值 undefined = 回到作者设定，空串 = 明确不用。
   */
  function setLayerFields(layerId: string, change: { name?: string | undefined; category?: string | undefined; icon?: string | undefined }): void {
    if (readOnly.value) throw new Error('只读')
    const l = layerOrThrow(layerId)
    const keys = (['name', 'category', 'icon'] as const).filter((k) => k in change)
    const cur = (k: (typeof keys)[number]): string | undefined => (l.meta ? l.meta.fieldSet?.[k] : (l.fields as Record<string, string | undefined>)[k])
    const before: Record<string, unknown> = {}, after: Record<string, unknown> = {}
    for (const k of keys) { if (cur(k) !== undefined) before[k] = cur(k); if (change[k] !== undefined) after[k] = change[k] }
    write((map) => setLayerSpatial(map, [layerId], change))
    remember({ type: 'layer-fields', layer: layerId, keys }, before, after)
  }
  /** 坐标表的坐标列（设计 §9.3）：横列 / 纵列 / 坐标类型，选了即生效，一步撤销（同名称列 / 分类列 / 图标列）。值 undefined = 回到没选。 */
  function setLayerCoords(layerId: string, change: { xCol?: string | undefined; yCol?: string | undefined; coordType?: 'pixel' | 'lnglat' | 'latlng' | undefined }): void {
    if (readOnly.value) throw new Error('只读')
    const l = layerOrThrow(layerId)
    if (!l.meta) throw new Error('只有导入的表才能设坐标列')
    const keys = (['xCol', 'yCol', 'coordType'] as const).filter((k) => k in change)
    const cs = l.meta.coordSet
    const cur: Record<string, unknown> = { xCol: cs?.x, yCol: cs?.y, coordType: cs?.type }
    const before: Record<string, unknown> = {}, after: Record<string, unknown> = {}
    for (const k of keys) { if (cur[k] !== undefined) before[k] = cur[k]; if (change[k] !== undefined) after[k] = change[k] }
    write((map) => setLayerSpatial(map, [layerId], change))
    remember({ type: 'layer-fields', layer: layerId, keys }, before, after)
  }
  function setSpatial(layerIds: readonly string[], change: SpatialChange): void { for (const id of layerIds) layerOrThrow(id); write((map) => setLayerSpatial(map, layerIds, change)) }
  function rescaleLayers(sceneId: string, sx: number, sy: number): void {
    if (!allLayers.value.some((l) => l.scene === sceneId)) return
    // 按原图像素换算的来源数据：原件坐标自动跟着场景缩放，对它的位置修改（记的是场景像素）也要同比例缩放（共用同一格修改的先分离落点）
    const framed = new Map<string, { parent?: string; kind?: string }>()
    for (const [sid, l] of src.loadedSources.value) for (const it of l.items) if (isObject(it.detail.pixelFrame)) framed.set(`${sid}\u0000${it.key}`, { parent: typeof it.detail.parent === 'string' ? it.detail.parent : undefined, kind: it.kind })
    let pairs: Array<[string, string]> = []
    write((map) => { const r = scaleSceneSourceEdits(scaleSceneLayers(map, sceneId, sx, sy), sceneId, sx, sy, framed, docId); pairs = r.pairs; return r.map })
    if (pairs.length) { drawHistory.value = rewriteHistory(drawHistory.value, pairs); rekeySelection(pairs) }
  }


  /** 导入进度（包里瓦片多时一张张存）。 */
  const importProgress = ref<{ step: string; done: number; total: number } | null>(null)

  /**
   * 导入 VTT 场景（P8-F B1 / B2）：UVTT 拼好的 / FVTT 导出的官方场景，底图存进图片表后原样交官方 Scene 类洗（楼层高度、灯的范围在小窗里按官方每格距离算）。
   * 编号撞了换新编号（同 7b FVTT 日志）；放进选的地图集；一个场景时用填的名字。交回新建的地图编号。
   */
  async function importScenes(drafts: readonly SceneDraft[], target: { atlas: string | null; folder?: string | null; parent: string | null; name: string; /** 建好不打开（整批导入用）。 */ quiet?: boolean }): Promise<string[]> {
    const atlas = target.atlas ?? atlasId.value ?? await createAtlas(DEFAULT_ATLAS_NAME)
    const folder = folderIn(atlas, target.folder)
    const taken = new Set(scenes.value.map((s) => s._id))
    const out: string[] = []
    try {
      for (const [n, d] of drafts.entries()) {
        importProgress.value = { step: '存底图', done: n, total: drafts.length }
        const srcs: Record<string, string> = {}
        for (const [key, img] of Object.entries(d.images)) {
          const src = img.asset ?? await pause(() => app.svc().assets.storeBytes(img.bytes!, img.type))
          if (!src) throw new Error(`这个图片类型还不能存：${img.type}（${img.name}）`)
          srcs[key] = src
        }
        // 场景里别处引用的文件（图钉图标、图块、棋子）：存进图片表，等于原引用路径的字符串改指存下的那份（只换整串相等的，不动别的）
        const swap = new Map<string, string>()
        for (const [ref, img] of Object.entries(d.files ?? {})) {
          const src = img.asset ?? await pause(() => app.svc().assets.storeBytes(img.bytes!, img.type))
          if (!src) throw new Error(`这个图片类型还不能存：${img.type}（${img.name}）`)
          swap.set(ref, src)
        }
        // 只换媒体字段里的引用；flags、插件参数里同样的字符串原样
        const raw = swap.size ? mapFvttRefs(d.data, (_where, ref) => swap.get(ref)) : d.data
        const _id = typeof raw._id === 'string' && raw._id && !taken.has(raw._id) ? raw._id : docId()
        taken.add(_id)
        const flags = isObject(raw.flags) ? raw.flags : {}
        const mine = flagsFor(target.parent, d.name)[MAP_FLAG]
        // 一层楼的版本清单（Day / Night，和各版自己的明暗）：图存进图片表，编号用草稿里配好的（对象按它记属于哪几版）；当前版本 = 第一个
        const extra = new Map<string, Record<string, unknown>[]>()
        for (const [lid, v] of Object.entries(d.versionImages ?? {})) {
          const list: Record<string, unknown>[] = [{ ...v.first }]
          for (const { image, ...o } of v.others) {
            const src = await pause(() => app.svc().assets.storeBytes(image.bytes, image.type))
            if (!src) throw new Error(`这个图片类型还不能存：${image.type}（${image.name}）`)
            list.push({ ...o, src })
          }
          extra.set(lid, list)
        }
        const withVersions = (l: Record<string, unknown>): Record<string, unknown> => {
          const list = typeof l._id === 'string' ? extra.get(l._id) : undefined
          return list ? withSceneFlag(withSceneFlag(l, 'versions', list), 'version', list[0]!.id) : l
        }
        const levels = Array.isArray(raw.levels) ? (raw.levels as Record<string, unknown>[]).map((l) => withVersions(typeof l._id === 'string' && srcs[l._id] ? { ...l, background: { ...(isObject(l.background) ? l.background : {}), src: srcs[l._id] } } : l)) : undefined
        const data = { ...raw, _id, folder, sort: endSort(stateRaw(), atlas, target.parent), name: drafts.length === 1 && target.name.trim() ? target.name.trim() : d.name, flags: { ...flags, [MAP_FLAG]: { ...(isObject(flags[MAP_FLAG]) ? flags[MAP_FLAG] : {}), ...mine } }, ...(levels ? { levels } : {}) }
        const scene = await kernel({ kind: 'create', data, background: srcs[''] ?? null, ...(d.floors ? { floors: d.floors } : {}), ...(d.lightCells ? { lightCells: d.lightCells } : {}) })
        write((map) => addScene(map, scene))
        out.push(_id)
      }
    } finally { importProgress.value = null }
    if (out[0] && !target.quiet) open(out[0])
    return out
  }

  /** 删图影响（确认弹窗用）。 */
  const deleteImpact = (id: string) => deleteImpactOf(scenes.value, read.value.view.positions, id)

  // ───────── 地图包（.trpgsave，format: trpg-map；设计 M6）：读出来 → 勾选 → 放入本战役 / 存到地图库 / 找回缺的原版 ─────────
  /** 读一个地图包：不是地图包（存档 / 备份）= null；不完整 / 损坏抛错。不写任何东西。 */
  async function readMapPackage(file: File): Promise<MapPackage | null> {
    // 带「书架引用」的旧式地图包先把本机书架里有的版本读进来；不是这种包（读不出引用）就不用
    let versions: string[]
    try { versions = await refsInPackage(file) } catch { versions = [] }
    await lib.ensure(versions)
    const got = await unpackMaps(file, true, lib.lookup)
    if (!got) return null
    const items = readMap(got.block).view.scenes.flatMap((s) => { const docs = docsOfMap(got.block, s._id); return docs ? [{ id: s._id, docs }] : [] })
    return { block: got.block, images: got.images, items }
  }
  const packageItems = (pkg: MapPackage, ids: readonly string[]) => [...docsOfMaps(pkg.block, ids)].map(([map, docs]) => ({ map, version: 'package', docs }))
  /** 地图包里选定的图和战役里现有的哪几张重复。 */
  const packageAgain = (pkg: MapPackage, ids: readonly string[], target: CopyInto = {}) => overlay.copiesAgain(packageItems(pkg, ids), target, pkg.block)
  /**
   * 地图包里选定的图放进本战役：只把选中的图用到的原件存进资产库（没选的图的图片不存，不留孤件），再各自独立的一份放入（同名自动加（2），父子关系保留）。
   * 不指定地图集 = 按包里原来的地图集各新建一个同名集（不并进已有的集）。fresh 给了 = 把这一次新存的哈希记进去（整批失败要退回时清）。
   */
  async function placeMapPackage(pkg: MapPackage, ids: readonly string[], target: CopyInto = {}, fresh?: string[]): Promise<MapRef[]> {
    versionWritable('导入地图包')
    const picked = packageItems(pkg, ids)
    const docs = picked.map((i) => i.docs)
    const need = collectOriginalHashes(docs, collectAssetHashes(docs))
    await pause(async () => { await transfers.storeImages(new Map([...pkg.images].filter(([hash]) => need.has(hash))), fresh ?? []); await refreshLineage() })
    const added = await overlay.addCopies(picked, target, pkg.block)
    await settlePending(app.svc().db, [...need])
    return added
  }
  /**
   * 一次确认写入：地图包（可以几个）+ 散文件的导入计划放在同一个事务里。任何一块失败 = 地图段整个退回导入前的样子、这次新存的原件字节一起清掉，
   * 不会只成功一半再被重复导入。散文件那块自己的失败（placePlan）同样先退回、再由这里退到更早的状态。
   * 提交成功后清理多余原件失败只记在 place.cleanup 里（地图已经好了，不要重试导入）。
   */
  async function placeAll(batch: { packages: ReadonlyArray<{ pkg: MapPackage; ids: readonly string[]; /** newAtlas = 新建一个地图集放进去（也在这个事务里，失败一起退回）；都不给 = 按包里原来的地图集。 */ target?: CopyInto }>; files?: { analysis: ImportAnalysis; plan: ImportPlan } }): Promise<{ maps: MapRef[]; place: PlaceResult | null; /** 这一次新存进资产库的地图包原件（导入到地图库时，取消 / 没存成要靠它清掉）。 */ fresh: string[]; /** 这一次新建的地图集（导入到地图库时，草稿里的这些集用完要去掉）。 */ atlases: string[]; /** 放进来的每张图原来所在的地图集名（地图包里的集名；没有集 = 空）：导入到地图库时按它放，不拿草稿里为避重名改过的名字。 */ origins: Record<string, string> }> {
    versionWritable('导入地图')
    // 散文件那一批先占住再写任何东西（包括地图包）；正在写的同一批在这里就拒绝
    const release = batch.files ? importApi.claim(batch.files.analysis) : null
    const stop = watchEdits()
    const before = structuredClone(stored.value ?? {}), since = structuredClone(raw.value)
    const fresh: string[] = []
    const folderIds = (): Set<string> => new Set(((stored.value as { folders?: Array<{ _id?: string; type?: string }> } | undefined)?.folders ?? []).filter((f) => f.type === 'Scene').map((f) => String(f._id)))
    const had = folderIds()
    const origins: Record<string, string> = {}
    try {
      const maps: MapRef[] = []
      for (const p of batch.packages) {
        const t = p.target ?? {}
        const got = await placeMapPackage(p.pkg, p.ids, { since, ...t }, fresh)
        maps.push(...got)
        const folders = (Array.isArray(p.pkg.block.folders) ? p.pkg.block.folders : []) as Array<{ _id?: string; name?: string; type?: string }>
        for (const r of got) {
          const item = p.pkg.items.find((i) => i.id === r.from)
          const fid = typeof item?.docs.scene.folder === 'string' ? item.docs.scene.folder : ''
          const top = atlasOfFolder(readMap(p.pkg.block).view, fid)
          origins[r.map] = folders.find((f) => f._id === top)?.name ?? ''
        }
      }
      const place = batch.files ? await importApi.runPlan(batch.files.analysis, batch.files.plan, { open: false, against: before, since }) : null
      return { maps, place, fresh, atlases: [...folderIds()].filter((id) => !had.has(id)), origins }
    } catch (e) {
      const back = keeping(before, 'stored')
      if (JSON.stringify(stored.value ?? {}) !== JSON.stringify(back)) writeStored(() => back)
      const snap = structuredClone(stored.value ?? {})
      const used = collectOriginalHashes(snap, collectAssetHashes(snap))
      await deleteUnreferencedBlobs(app.svc().db, fresh.filter((h) => !used.has(h)), { pendingToo: true }).catch((u: unknown) => console.warn('[trpg-assistant] 退回导入时清理新存的原件没成功', u))
      throw e
    } finally { release?.(); stop() }
  }
  /** 地图包里一张图的内容目录（和别处同一个算法；读取目录没打开的数量报未知）。 */
  const docsContent = (key: string, d: BaseDocs): MapCatalog => src.versionCatalog(`pkg:${key}`, d)

  /**
   * 缺地图库原版的旧图（M7 D15-A 「重新选择替代底图」）：用一张空白底图接管，本战役自己的修改、图层、笔记、位置原样保留（不丢），
   * 接管后是普通的独立图，再用地图设置里的 [换图] 选新的底图。不动历史存档。
   */
  async function adoptMissingAsBlank(mapId: string): Promise<void> {
    versionWritable('接管缺失的地图')
    const ref = refsOf(stored.value).find((r) => r.map === mapId)
    if (!ref) throw new Error('这张地图不在缺失清单里')
    const scene = await kernel({ kind: 'create', data: { _id: mapId, name: ref.name || '地图' }, background: null }) as unknown as Record<string, unknown>
    const blank = { scene, layers: [], notes: [], nfolders: [], sources: [] } as unknown as BaseDocs
    const r = detachRefs(stored.value ?? {}, (v) => (v === ref.version ? blank : lib.lookup(v)))
    if (!r.detached.some((d) => d.map === mapId)) throw new Error('没能接管这张地图')
    writeStored(() => r.stored)
  }

  /** 这批新存的原件没人引用了就清掉（导入到地图库：取消 / 全部跳过 / 没存成）。有人在用的（已存进地图库、战役、存档……）整个引用核查里认出来、一个都不删。 */
  /** 这批新存的原件已经写进地图库：划掉待清单记号。 */
  const settleFresh = (hashes: readonly string[]): Promise<void> => settlePending(app.svc().db, hashes)
  async function discardFresh(hashes: readonly string[]): Promise<void> {
    if (!hashes.length) return
    await lib.flush().catch(() => undefined) // 草稿里这批图刚去掉：先等写完，核查才不会还看到旧引用
    await deleteUnreferencedBlobs(app.svc().db, hashes, { pendingToo: true }).catch((u: unknown) => console.warn('[trpg-assistant] 清理没用上的新存原件没成功', u))
  }

  function beginShelfImport(): void {
    if (readOnly.value) throw new Error('插件在另一个窗口里已打开，这个窗口只能查看，不能导入')
    shelfImport.value = true
    if (!lib.work) void lib.loadWork().catch((e: unknown) => console.error('[trpg-assistant] 读地图库草稿失败', e))
  }
  /** 导入到地图库结束：草稿里这次导入的图（和这次新建的空地图集）去掉（存好了的已在书架，取消的就丢掉），写入口切回战役。 */
  function endShelfImport(discard: readonly string[] = [], atlases: readonly string[] = []): void {
    if (shelfImport.value && (discard.length || atlases.length)) {
      let next: Record<string, unknown> = (isObject(raw.value) ? raw.value : {}) as Record<string, unknown>
      for (const id of discard) if (next.scenes && Array.isArray(next.scenes) && (next.scenes as Array<{ _id?: string }>).some((x) => x._id === id)) next = deleteScene(next, id).map
      // 草稿导入时这次新建的地图集：里面的图去掉以后就空了，一起去掉（不留一堆「名（3）」的空集在书架上）
      if (atlases.length && Array.isArray(next.folders)) {
        const scenes = (Array.isArray(next.scenes) ? next.scenes : []) as Array<{ folder?: unknown }>
        const kept = new Set(foldersUsed(next.folders as Record<string, unknown>[], scenes.map((s) => s.folder)))
        next = { ...next, folders: (next.folders as Record<string, unknown>[]).filter((f) => !atlases.includes(String(f._id)) || kept.has(f)) }
      }
      write(() => next)
    }
    shelfImport.value = false
  }

  /**
   * 删图（D13-A，只删当前战役这一份，不动书架、别的战役、历史存档）：默认下级上移一级、队伍在这张图上 → 变「还没放」，上移的下级逐张交官方洗；
   * withChildren = 连下级一起删；withNotes = 上面的笔记也删（还放在别处的不删）；saveFirst = 删之前先把要删的图存到地图库（同名地图集沿用，没有就新建；重复的另存），存不成功就整个中止，一张都不删。
   */
  async function remove(id: string, opts: { withChildren?: boolean; saveFirst?: boolean } & DeleteOpts = {}): Promise<void> {
    versionWritable('删除地图')
    const doomed = opts.withChildren ? [...descendantsOf(raw.value, id), id] : [id]
    if (opts.saveFirst) {
      const s = byId.value.get(id)
      const atlas = s ? atlasList.value.find((a) => a._id === atlasOf(s))?.name : undefined
      await shelfSave.saveBeforeDelete(doomed, atlas ?? DEFAULT_ATLAS_NAME)
    }
    if (opts.withChildren) {
      const { map } = deleteSceneTree(raw.value, id, opts)
      write(() => map)
    } else {
      const { map, movedUp } = deleteScene(raw.value, id, opts)
      const after = readMap(map).view.scenes
      let next: Record<string, unknown> = map
      for (const child of movedUp) {
        const s = after.find((x) => x._id === child)
        if (s) next = replaceScene(next, await kernel({ kind: 'clean', data: s as Record<string, unknown> }))
      }
      write(() => next)
    }
    if (local.value?.scene && doomed.includes(local.value.scene)) local.value.scene = null
  }
  /**
   * 删之前会影响什么（确认窗用；只算，不写）：几个地点、哪几张表、断开几条关联、上面哪几篇笔记（elsewhere = 还放在别处，不会跟着删）、哪几篇笔记里放着这些表。
   * 问删地图（连不连下级）、删地图集连图、删一份文件（all = 每一处都删）、删几样东西（地点、图块、图钉、人物、物品）。
   */
  async function deletionLoss(what: DeletionTarget): Promise<DeletionLoss> {
    const was = raw.value
    let next: Record<string, unknown> = (isObject(was) ? was : {}) as Record<string, unknown>
    if ('scene' in what) next = what.withChildren ? deleteSceneTree(was, what.scene).map : deleteScene(was, what.scene).map
    else if ('atlas' in what) next = deleteAtlas(was, what.atlas, null).map
    else if ('folder' in what) next = removeFolderOp(was, what.folder, 'delete').map
    else if ('table' in what) next = removeTable(was, what.table)
    else if ('file' in what) { const ref = fileRefOf(what.file); if (!ref) throw new Error('认不出这一行是什么文件'); next = what.all ? deleteFile(was, ref, what.at) : removeFile(was, ref, what.at) }
    const refs = 'refs' in what ? what.refs : [], loss = lossOf(was, next, refs), gone = new Set(loss.sources), dead = deadBetween((isObject(was) ? was : {}) as Record<string, unknown>, next, refs)
    const places = 'refs' in what ? refs.filter((r) => r.kind === 'feature' && !isTableLayer(r.layer)).length : await tableApi.placesWhere((layer) => (parseSourceLayerId(layer) ? dead({ kind: 'feature', layer, feature: '\u0000' }) : !(Array.isArray(next.layers) ? next.layers : []).some((l) => isObject(l) && l.id === layer)))
    return { ...loss, places, tables: gone.size ? (await tableApi.tables()).filter((t) => gone.has(t.source)).map((t) => ({ source: t.source, item: t.item, name: t.name, count: t.count })) : [] }
  }

  // ───────── 我的位置（P8-1 修订 §8-4：只有两个入口——右栏「我的位置」点地图放置；P8-2 起详情页 [移动到这里]） ─────────
  const sceneScale = ref(1)
  const onMap = computed(() => subjects.value.filter(({ position: p }) =>
    p?.point && p.scene === current.value?._id && (!p.level || p.level === level.value?._id)))
  const radiusPreview = ref<number | null>(null)
  /** 这张图一格的场景像素（没校准 = null，半径按 % 图宽算）。 */
  const cellPx = computed(() => { const g = gridOf(current.value); return g && g.calibrated && g.type !== 0 ? cellSizeOf(g) : null })
  /** 附近距离怎么量：拉伸、斜着的六边形换回正的再量（和测距同一个结果）；别的图 = 直线长。 */
  const gridLength = computed(() => { const e = gridOf(current.value)?.exact; return e ? (dx: number, dy: number): number => { const q = turnIn(e, { x: dx, y: dy }); return Math.hypot(q.x, q.y) } : undefined })
  /** 附近半径（占图宽的比例）：本机按图记忆，没记过 = 默认 8% 图宽（已校准折合整格）；不读写 positions.radius（M4 B3）。 */
  const radiusSaved = computed(() => nearbyRadiusFraction(radiusOf(ui.value?.nearby[current.value?._id ?? '']?.radius, current.value?.width ?? 0, cellPx.value, current.value?.height ?? undefined)))
  /** 画布上的参考圈用：拖动中跟着拇指（预览值），松手后 = 记下的半径。列表只认记下的半径（拖动中不乱跳）。 */
  const radius = computed(() => nearbyRadiusFraction(radiusPreview.value ?? radiusSaved.value))
  const ringVisible = computed(() => !local.value?.ringWhileAdjusting || adjusting.value)
  const adjusting = ref(false)
  const fadeRing = ref(false)
  // 附近查询只算设成「参与附近」的层（几何只决定能不能算，不决定参不参与）
  // 附近只看「参与附近」，不看显示开关（显示、附近、位置链各管各的：藏着但参与附近的照样算）
  const index = computed(() => nearbyIndex(drawItems(drawable.value.filter((d) => d.layer.spatial?.nearby !== false), new Set())))
  const nearby = computed(() => partyMarker.value ? buildNearby(index.value, partyMarker.value, current.value!.width ?? 0, radiusSaved.value, current.value!.name, gridLength.value) : [])
  /** 现在画着、又点得中的对象（键）。 */
  const drawnKeys = computed(() => new Set([...pickItems.value.regions, ...pickItems.value.streets, ...pickItems.value.markers].map((x) => x.key)))
  /** 右栏附近实际列出的行：左栏没勾的（整层、文件夹、单个对象）不列，和画布同一个结果（12-17、12-23 驾驶员定；后端 nearby 原样保留，供以后送 AI）。每一行都叫得出名字：没名字的写它的分类。 */
  const nearbyVisible = computed(() => onePerArea([...nearby.value.filter((r) => drawnKeys.value.has(r.key)).map((r) => { const h = r.name.trim() ? null : featureAt(r.key); return h ? { ...r, name: featureName(h.layer, h.feature) } : r }), ...nearbyObjects()], () => current.value?._id ?? ''))
  /** 场景里有叙事意义的东西（sceneView.narrative：图钉、有名区域、棋子、挂过笔记的对象）。勾选只管画布，这里不看。 */
  function nearbyObjects(): NearbyRow[] {
    const me = partyMarker.value, width = current.value?.width ?? 0
    if (!me || !(width > 0)) return []
    const range = nearbyRadiusFraction(radiusSaved.value) * width, measure = gridLength.value ?? Math.hypot
    return sceneObjects.value.narrative.flatMap((i) => {
      const at = nearestPointOf(i, me.x, me.y)
      if (!at || measure(at.x - me.x, at.y - me.y) > range) return []
      return [{ key: i.key, name: i.name, kind: 'place' as const, layerId: SCENE_NEARBY, distancePercent: (measure(at.x - me.x, at.y - me.y) / width) * 100, direction: directionFor(at.x - me.x, at.y - me.y), location: at }]
    })
  }
  function chainFor(p?: PositionData) {
    const s = p && byId.value.get(p.scene)
    return s ? positionChain(scenesIn(view.value, atlasOf(s)), allLayers.value, p!, regionsOn) : []
  }
  const chain = computed(() => chainFor(party.value ?? undefined))
  /** 拖队伍图钉时「现在松手会落在哪」（只是界面瞬时状态，不写任何东西）：右栏「在：…」据此实时回显。 */
  const dragPreview = ref<{ point: Point; at?: string } | null>(null)
  /** 右栏 / 下栏摘要显示的位置链：拖图钉中 = 假如松手会在哪；平时 = 真实位置。 */
  const liveChain = computed(() => {
    const d = dragPreview.value, s = current.value, lv = level.value
    if (!d || !s || !lv) return chain.value
    return chainFor({ scene: s._id, level: lv._id, point: { x: d.point.x, y: d.point.y }, ...(d.at ? { at: d.at } : {}) } as PositionData)
  })
  function choose(who: string, jump = false) {
    if (!local.value || !subjects.value.some(s => s.who === who)) return
    stopPicking()
    clearSelection()
    local.value.focus = who
    if (jump) locateParty()
  }
  function here(point: Point, at?: string): Destination {
    if (!current.value || placeBlocker.value || !level.value) throw new Error(placeBlocker.value ?? '请先打开地图')
    return { scene: current.value._id, level: level.value._id, point: { x: point.x, y: point.y }, at }
  }
  /** 标记能放的地方：有底图的图层上、图里面。 */
  function markable(point: Point, at?: string): Where {
    const to = here(point, at), s = current.value!
    if (!level.value || !holdsPlaces(s, level.value)) throw new Error('请先导入底图')
    if (!(point.x >= 0 && point.y >= 0 && point.x <= (s.width ?? 0) && point.y <= (s.height ?? 0))) throw new Error('要点在地图里面')
    return { scene: to.scene, ...(to.level ? { level: to.level } : {}), point: to.point!, ...(to.at ? { at: to.at } : {}) }
  }
  /** 队伍的一步：标记、编组、棋子一起写，一步撤销。label 给了就弹可撤销的提示。 */
  async function writeParty(step: PartyChange, label?: string): Promise<void> {
    if (ui.value?.tool) throw new Error('正在使用工具，队伍已锁定')
    const mark = undoMark()
    await writeTokens(step.tokens, undefined, { party: step.party })
    if (label) undoToast(label, mark)
    if (step.crowded) useToastStore().push('info', '周围没有足够的空格，有人叠着放了')
  }
  const reportParty = (e: unknown): void => { useToastStore().error(`没改成：${failMessage(e)}`) }
  const teamNamed = (who: string) => { const teams = teamsOf(raw.value, members.value.map((m) => m.id)); return teams.find((t) => t.who === who) ?? teams[0]! }
  const partyDone = (who: string): void => {
    if (local.value) local.value.focus = who
    clearSelection()
    if (!request.value) stopPicking()
  }
  /** 整队去那里（[放置]、「移到这里」）：棋子画法且有人展开着 = 围着落点展开；否则收拢着过去。 */
  function placeParty(point: Point, at?: string, who = focused.value.who) {
    const team = teamNamed(who), where = markable(point, at), s = teamState(raw.value, team, where.scene, where.level)
    const spread = partyStyle.value === 'token' && (s.here.length > 0 || s.away.length > 0)
    void writeParty(spread ? placeTeamHere(raw.value, team, where) : bringHere(raw.value, team, where)).catch(reportParty)
    partyDone(who)
  }
  /** 拖水滴。 */
  function dragParty(point: Point, at?: string, who = focused.value.who) {
    void writeParty(moveMarker(raw.value, teamNamed(who), markable(point, at))).catch(reportParty)
    partyDone(who)
  }
  /** 拖队伍棋子。 */
  function dragTeamToken(who: string, point: Point): Promise<void> {
    const done = writeParty(shiftMarker(raw.value, who, markable(point))).catch(reportParty)
    if (local.value) local.value.focus = who
    return done
  }
  /** 撤下当前这一队（坐标画法的 [清除]、编队里的 [撤下地图]）。 */
  function clearParty() {
    void writeParty(withdraw(raw.value, teamNamed(focused.value.who)), '已撤下本队').catch(reportParty)
    stopPicking()
    clearSelection()
  }
  /** 改附近半径（占图宽的比例；本机按图记忆，不写存档，只读窗也能改）。 */
  function setRadius(value: number): void {
    const u = ui.value, id = current.value?._id
    if (!u || !id) return
    u.nearby[id] = { ...(u.nearby[id] ?? {}), radius: clampRadius(value, maxRadius(current.value?.width ?? 0, current.value?.height ?? undefined)) }
  }
  /** 右栏附近的类别筛选 / 折叠（本机按图记忆）。 */
  function setNearbyView(change: { off?: string[]; fold?: string[] }): void {
    const u = ui.value, id = current.value?._id
    if (!u || !id) return
    const next = { ...(u.nearby[id] ?? {}), ...(change.off ? { off: [...new Set(change.off)] } : {}), ...(change.fold ? { fold: [...new Set(change.fold)] } : {}) }
    u.nearby[id] = next
  }
  function moveToFeature(key: string) {
    const point = featurePoint(key)
    if (!point) return
    const from = [featureItems.value, objectItems.value].find((x) => [...x.markers, ...x.regions, ...x.streets].some((m) => m.key === key)) ?? featureItems.value
    if (from.markers.some(m => m.key === key) || featureAt(key)?.feature.geometry?.type === 'Point') return placeParty(point, key)
    const area = from.regions.some(r => r.key === key)
    startPicking({
      hint: area ? '点区块里任一点' : '点线附近，自动吸附到线上',
      accept(p, scale) {
        const hit = landing(from, key, p, 18 * scale)
        if (!hit) {
          useToastStore().push('info', area ? '请点在选中的区块内' : '请再靠近选中的线')
          return false
        }
        placeParty(hit)
        return true
      },
    })
  }
  /** 画布要居中到的点（每次请求换一个 n，画布看到就移过去）。 */
  const focus = ref<{ x: number; y: number; n: number } | null>(null)
  /** 画布居中到当前图上的一个点（场景像素；例：顶栏搜索选中）。 */
  function focusOn(p: { x: number; y: number }): void { focus.value = { x: p.x, y: p.y, n: (focus.value?.n ?? 0) + 1 } }
  /** 跳到我的位置：打开那张图和那层，有点就居中。 */
  function locateParty(): void {
    const p = party.value
    if (!p || !byId.value.has(p.scene)) return
    open(p.scene)
    if (p.level && local.value) local.value.levels[p.scene] = p.level
    if (p.point) focus.value = { x: p.point.x, y: p.point.y, n: (focus.value?.n ?? 0) + 1 }
  }

  /** 左栏搜索：只搜当前地图集。 */
  const search = (text: string) => searchMaps(atlasScenes.value, text, sceneOrder.value)
  // ───────── 左栏地图树的行（P8-3 B1，设计 v6 D05）：全部地图集一棵树，每行的状态 / 份数 / 搜索命中都在这里算 ─────────
  /** 某个地图集里的图（null = 未归类）。 */
  const scenesOf = (atlasId: string | null) => scenesIn(view.value, atlasId)
  /** 一张图的状态（有底图 / 仅数据 / 空白）与份数，和地图设置「文件与数据」同一个目录。 */
  const rowFacts = (sceneId: string) => { const s = byId.value.get(sceneId); return s ? sceneRowFacts(s, src.catalog(sceneId)) : null }
  /** 我的位置所在的地图集（显示「集 · 图 · 层」用）。 */
  const partyAtlas = computed(() => { const s = party.value ? byId.value.get(party.value.scene) : null; return s ? atlasList.value.find((a) => a._id === atlasOf(s)) ?? null : null })
  const partyScene = computed(() => (party.value ? byId.value.get(party.value.scene) ?? null : null))
  const partyLevel = computed(() => (partyScene.value && party.value?.level ? levelsOf(partyScene.value).find((l) => l._id === party.value!.level) ?? null : null))
  /** 当前画布上要画的我的位置（同一张图、同一层、有点）。 */
  /** 队伍在本图怎么画。名册里一个队员都没有时只有「坐标」（放的是自己的位置）。 */
  const partyStyle = computed<'mark' | 'token'>(() => local.value?.partyMode[current.value?._id ?? ''] ?? (members.value.length ? 'token' : 'mark'))
  /** 坐标画法的水滴在哪。 */
  const partyPin = computed(() => (partyStyle.value === 'mark' ? teamPin(raw.value, teamNamed(focused.value.who), current.value?._id, level.value?._id) : null))
  const partyMarker = computed(() => {
    const p = party.value
    if (!p?.point || p.scene !== current.value?._id) return null
    if (p.level && p.level !== level.value?._id) return null
    return p.point
  })

  // ───────── 画图 / 网格 / 墙门 / 模板（UNIT 4，执行文档 P8-U4_画图网格测距 §3） ─────────
  /** 当前图的网格（官方字段；拖拉手时先用草稿，停手 0.3 秒再交官方洗、写存档：照 tavern-map scheduleGridSave）。 */
  const gridDraft = ref<{ scene: string; spec: GridSpec } | null>(null)
  const grid = computed<GridSpec | null>(() => {
    const s = current.value
    if (!s) return null
    if (gridDraft.value?.scene === s._id) return gridDraft.value.spec
    return gridOf(s)
  })
  /** 校准过的网格（用户校准过且 type ≠ 0；官方建图时补的默认网格不算）；没有 = null（附近半径、测距按 % 图宽）。 */
  const gridOn = computed(() => (grid.value && grid.value.calibrated && grid.value.type !== 0 ? grid.value : null))
  let gridSaving: Promise<void> = Promise.resolve()
  /** 网格有没应用的调整（P8-3 A2，设计 v5 T4：校准时只在画布预览，[应用校准] 才写一次，[取消调整] 回到进入前）。 */
  const gridDirty = computed(() => !!gridDraft.value && gridDraft.value.scene === current.value?._id)
  /** 改网格：只改草稿（画布马上按草稿画），不写存档。 */
  function setGrid(patch: Omit<Partial<GridSpec>, 'exact'> & { exact?: ExactGrid }): void {
    const s = current.value
    if (!s || readOnly.value) return
    const now = grid.value ?? gridOf({ grid: {} })!
    // 第一次校准：单位按骨架 §7.5.2 的「1 格 ≈ 5 尺」起（官方默认是 5 ft）
    const first = now.calibrated ? {} : { ...DEFAULT_SCALE }
    // 无网格 = 取消「已校准」；别的都算校准过
    gridDraft.value = { scene: s._id, spec: { ...now, ...first, ...patch, calibrated: patch.type !== 0 } }
  }
  /** [应用校准]：草稿一次写进存档。 */
  async function flushGrid(): Promise<void> {
    const d = gridDraft.value
    if (!d) return gridSaving
    gridSaving = gridSaving.then(async () => {
      try {
        const before = gridState(sceneOrThrow(d.scene) as Record<string, unknown>)
        await edit(d.scene, (sc) => withGrid(sc, { ...d.spec, exact: d.spec.type >= 2 ? d.spec.exact ?? null : null }))
        const after = gridState(sceneOrThrow(d.scene) as Record<string, unknown>)
        if (JSON.stringify(before) !== JSON.stringify(after)) rememberStep({ target: { type: 'grid', scene: d.scene }, before, after })
      } finally { if (gridDraft.value === d) gridDraft.value = null }
    })
    return gridSaving
  }
  /** 楼层高度（6C-1 §6）：这一层的棋子、灯、写了高度的墙跟着平移，一次写入、一步撤销。 */
  async function setFloorHeight(id: string, levelId: string, to: FloorHeight): Promise<void> {
    if (readOnly.value) throw new WriteError('readOnly', '这个窗口只能查看，不能修改')
    if (to.bottom !== null && to.top !== null && to.bottom > to.top) throw new WriteError('invalid', '底不能高过顶')
    const before = floorOf(sceneOrThrow(id), levelId)
    if (before.bottom === to.bottom && before.top === to.top) return
    await edit(id, (sc) => withFloor(sc, levelId, to))
    rememberStep({ target: { type: 'floor', scene: id, level: levelId }, before: { ...before }, after: { ...to } })
  }
  /** 多层设置「同时显示下层底图」（level.visibility.levels）：只改下层，原样保留更高楼层和其他字段，一步撤销。 */
  async function setLevelBelow(id: string, levelId: string, belowIds: readonly string[]): Promise<void> {
    if (readOnly.value) throw new WriteError('readOnly', '这个窗口只能查看，不能修改')
    const before = levelBelowOf(sceneOrThrow(id), levelId)
    const next = [...new Set(belowIds)]
    if (before.length === next.length && before.every((x) => next.includes(x))) return
    await edit(id, (sc) => withLevelBelow(sc, levelId, next))
    rememberStep({ target: { type: 'level-below', scene: id, level: levelId }, before: { below: [...before] }, after: { below: levelBelowOf(sceneOrThrow(id), levelId) } })
  }
  /** 昼夜、全局照明、环境光颜色（6C-1 §3）：一次一步撤销。 */
  async function setEnvironment(patch: EnvPatch): Promise<void> {
    const s = current.value
    if (!s || readOnly.value) return
    const at = level.value?._id ?? null, before = envState(s as unknown as Record<string, unknown>, at), version = darknessHome(s as unknown as Record<string, unknown>, at)
    if (Object.entries(patch).every(([k, v]) => before[k as keyof EnvState] === v)) return
    await edit(s._id, (sc) => withEnv(sc, at, patch))
    rememberStep({ target: { type: 'environment', scene: s._id, level: at, version }, before: { ...before }, after: { ...envState(sceneOrThrow(s._id) as Record<string, unknown>, at) } })
  }
  /** [取消调整] / 放弃离开：丢掉草稿，画布回到存档里的网格（不写存档）。 */
  function discardGrid(): void { gridDraft.value = null }
  /** 网格现在显不显示（本机观看开关；只读也能改，不写存档）。 */
  const gridShown = computed(() => !hiddenKeys.value.has(OBJECT_KEYS.grid))
  function setGridShown(on: boolean): void {
    const keys = new Set(hiddenKeys.value)
    if (on) keys.delete(OBJECT_KEYS.grid); else keys.add(OBJECT_KEYS.grid)
    setHidden([...keys])
  }
  /** 体系的测距规则（5e 地图模块登记；没有 = 直线 × 每格距离）。 */
  const measureRule = shallowRef<((grid: GridSpec, waypoints: readonly { x: number; y: number }[]) => Promise<number>) | null>(null)
  const walls = computed(() => (current.value ? wallsOf(current.value, level.value?._id) : []))
  /** 这一层现在看得见什么（唯一计算点 core/map/scene-view.ts）：左栏、画布、附近、搜索都读它。 */
  // ───────── 场景物件：唯一名单在 core/map/scene-view.ts，这里只有「现在怎样」这一个问法 ─────────
  const mapSourcesRaw = (): unknown => (raw.value as { sources?: unknown } | undefined)?.sources
  /** 指着旧内嵌数据层的键 → 场景物件（只在读的时候换）。 */
  const objectRef = <T extends { kind: string }>(ref: T): ReturnType<typeof presentRef<T>> => presentRef((raw.value ?? {}) as Record<string, unknown>, ref)
  const legacyRefs = (ref: { kind: string }): ReturnType<typeof legacyRefsOf> => legacyRefsOf(mapSourcesRaw(), ref)
  const limitedNow = (): boolean => local.value?.sight === 'limited'
  /** 书里同一个区块编号的图钉和区块，附近和搜索只出图钉那一条（按编号认，不按名字认）。 */
  function onePerArea<T extends { key: string }>(list: readonly T[], sceneOfRow: (r: T) => string): T[] {
    const told = list.map((r) => {
      const scene = sceneOfRow(r), note = r.key.startsWith('notes:') ? (byId.value.get(scene) as unknown as { notes?: Array<Record<string, any>> } | undefined)?.notes?.find((n) => n._id === r.key.slice(6)) : null // eslint-disable-line @typescript-eslint/no-explicit-any -- 场景原件按原样读
      const hit = note ? null : noteApi.featureAnywhere(r.key), props = (note ?? hit?.feature.properties) as Record<string, any> | undefined // eslint-disable-line @typescript-eslint/no-explicit-any -- 同上
      const area = (props?.libRef ?? props?.flags?.[MAP_FLAG]?.libRef)?.area
      return { r, at: typeof area === 'string' && area ? `${scene}|${area}` : '', shape: !!hit?.feature.geometry?.type.includes('Polygon') }
    })
    const pinned = new Set(told.flatMap((x) => (x.at && !x.shape ? [x.at] : [])))
    return told.flatMap((x) => (x.shape && pinned.has(x.at) ? [] : [x.r]))
  }
  /** 这张图上挂了笔记的场景物件（集合:编号）。 */
  const heldOn = (scene: string): Set<string> => new Set(readNoteLinks((raw.value as { noteLinks?: unknown } | undefined)?.noteLinks).flatMap((l) => { const h = objectRef(l.holder); return h.kind === 'embedded' && h.scene === scene ? [`${h.field}:${h.id}`] : [] }))
  /** 名单向外面问的东西：图钉、图块的名字，和旧数据层上做过的改动。每张图一份（名单按它缓存）。 */
  // 图标只跟着来源、图层走：挪棋子、存探索图时它们没变，就还用原来那份
  const keyed = computed((old: { from: unknown[]; map: ReturnType<typeof legacyKeyIndex<MapLayer>> } | undefined) => {
    const layers = allLayers.value, from = [mapSourcesRaw(), rawLayers.value, src.sourceLayerViews.value, local.value?.sight]
    return old && from.every((x, i) => x === old.from[i]) ? old : { from, map: legacyKeyIndex(mapSourcesRaw(), layers) }
  })
  const sourceKeys = computed(() => keyed.value.map)
  /** 人物编号 → 名字（人物记录里现在的）；只有名字变了才重算画面。 */
  const personNames = computed(() => {
    const rows = new Map(useRosterStore().rows.map((r) => [r.id, r.img]))
    return JSON.stringify(((campaign.workspace?.data.kernel as { actors?: Array<{ id: string; name?: string; doc?: { img?: unknown } }> } | undefined)?.actors ?? []).map((a) => [a.id, a.name ?? '', usableImage(a.doc?.img ?? rows.get(a.id))]))
  })
  const sourcesNow = computed(mapSourcesRaw)
  const facesBy = computed(() => ({ people: new Map((JSON.parse(personNames.value) as Array<[string, string, string]>).map(([id, name, img]) => [id, { name, img }])), pin: noteApi.pinFace.value, sources: sourcesNow.value, keys: sourceKeys.value, per: new Map<string, Faces>() }))
  /** 来源带来的图钉现在的图标：和右栏、选图标那一页同一个算法。 */
  const iconIn = (all: { keys: typeof sourceKeys.value }, scene: string) => (collection: string, id: string): PinLook | null | undefined => {
    const hit = all.keys.get(objectKey(scene, collection, id))?.[0]
    if (!hit) return undefined
    const { layer: l, feature: f } = hit
    const e = effectiveIcon(l, f), st = readFeatureStyle(f.properties[FEATURE_STYLE_KEY])
    return e ? { icon: e.icon, px: iconPxOf(st, e.level), color: shownColor(l, f, '#c9574b') } : st?.noIcon ? null : undefined // 没换过图标：原件自带的照画
  }
  function facesOf(scene: string): Faces {
    const all = facesBy.value
    let f = all.per.get(scene)
    if (!f) all.per.set(scene, f = { person: (id: string) => all.people.get(id)?.name || undefined, avatar: (id: string) => all.people.get(id)?.img || undefined, pin: all.pin, asset: (src) => tileOrigin.assetNameOf(src), edit: legacyEdits(all.sources, scene), icon: iconIn(all, scene) })
    return f
  }
  const viewOfScene = (scene: unknown, levelId: string, marks: ReadonlySet<string>, sceneId: string): ReturnType<typeof sceneView> => sceneView(scene, { level: levelId, limited: limitedNow(), marks, held: heldOn(sceneId), faces: facesOf(sceneId) })
  /** 这一层现在看得见什么：左栏、画布、附近、右栏都读它。 */
  /** 限知下当前看不见的、只感到轮廓的棋子（map-sight 写进来；没在算 = 空）。 */
  const unseen = shallowRef<ReadonlySet<string>>(new Set()), sensed = shallowRef<ReadonlySet<string>>(new Set())
  /** 限知下站在黑处的自己人：照样在，画面上补一圈轮廓，不然找不到。 */
  const inDark = shallowRef<ReadonlySet<string>>(new Set())
  /** 筛完和上次一件不差就交回同一份：画布、名单、图钉都跟着它，不白重画。 */
  type Shown = ReturnType<typeof viewOfScene>
  const sceneObjects = computed((old: Shown | undefined): Shown => {
    const now = filtered(), alike = (a: readonly unknown[], b: readonly unknown[]): boolean => a.length === b.length && a.every((x, i) => x === b[i])
    return old && old.lighting === now.lighting && alike(old.items, now.items) && alike(old.paint, now.paint) && alike(old.narrative, now.narrative) && alike(old.templates, now.templates) ? old : now
  })
  function filtered(): Shown {
    const all = seenObjects.value, at = gateHere()
    if (!unseen.value.size && !at) return all
    // 棋子按“现在看不看得见”（unseen）；别的东西探到过才有。图块是画面本身，由黑幕盖
    const known = new Map<string, boolean>()
    const ok = (i: (typeof all.items)[number]): boolean => {
      if (unseen.value.has(i.key)) return false
      if (!at || i.collection === 'tokens' || i.collection === 'tiles' || i.collection === 'levels') return true
      let v = known.get(i.key)
      if (v === undefined) known.set(i.key, v = knownShape(i.shape, at))
      return v
    }
    // 看不见的门画最后看见时的样子，不透露现在开没开
    const doors = new Map(!at ? [] : ((drawn.value as unknown as { walls?: Array<Record<string, unknown>> } | null)?.walls ?? []).flatMap((w) => { const ds = doorSeenOf(w); return ds !== null && !fogGate.value?.sees(w) ? [[String(w._id), ds] as const] : [] }))
    const shown = (list: typeof all.items): typeof all.items => { const kept = list.filter(ok); return !doors.size ? kept : kept.map((i) => { const ds = i.collection === 'walls' ? doors.get(i.id) : undefined; return ds === undefined || i.doorState === undefined ? i : { ...i, doorState: ds, ...(i.art?.door ? { art: { ...i.art, door: { ...i.art.door, open: ds === 1 } } } : {}) } }) }
    return { ...all, items: shown(all.items), paint: shown(all.paint as typeof all.items), narrative: all.narrative.filter(ok) }
  }
  const positionsNow = computed((old: unknown): unknown => (old && JSON.stringify(old) === JSON.stringify(view.value.positions) ? old : view.value.positions))
  /** 拿在手里的灯：棋子的加上那个人的高度；收拢着的队伍带的灯（6C-2 §5）记在标记上，站在本层地面上。 */
  function withMarkerLights(seen0: ReturnType<typeof viewOfScene>): ReturnType<typeof viewOfScene> {
    const units = (drawn.value as { grid?: { units?: unknown } } | null)?.grid?.units
    const explore = systemExplore(campaign.workspace ? app.svc().rules.get(campaign.workspace.ruleId)?.family ?? null : null)
    const seen = !seen0.lighting?.lights.some((l) => l.carried) ? seen0
      : { ...seen0, lighting: { ...seen0.lighting, lights: seen0.lighting.lights.map((l) => (l.carried ? { ...l, doc: { ...l.doc, elevation: Number(l.doc.elevation) + eyeHeight(explore, units, l.carried) } } : l)) } }
    const carried = (positionsNow.value as Array<{ who: string; scene?: string; level?: string; point?: { x: number; y: number }; folded?: unknown[]; vision?: { light?: Record<string, unknown> } }>)
      .filter((p) => p.scene === drawn.value?._id && p.point && p.folded?.length && (!p.level || p.level === levelId.value) && (Number(p.vision?.light?.dim) > 0 || Number(p.vision?.light?.bright) > 0))
    if (!carried.length || !seen.lighting) return seen
    return { ...seen, lighting: { ...seen.lighting, lights: [...seen.lighting.lights, ...carried.map((p) => ({ id: `party:${p.who}`, x: p.point!.x, y: p.point!.y, doc: { config: p.vision!.light!, walls: true, elevation: groundOf(drawn.value, levelId.value || undefined) + eyeHeight(explore, units, 1) } }))] } }
  }
  /** 限知下的“探到过没有”（map-explored 登记；每次记忆或视野变就换一个新对象，让下面这些重算）。 */
  const fogGate = shallowRef<{ at(scene: string, level: string | null): ((x: number, y: number) => boolean) | null; prepare(scenes: readonly string[]): Promise<void>; /** 现在看不看得见这扇门。 */ sees(wall: Record<string, unknown>): boolean } | null>(null)
  const gateHere = (): ((x: number, y: number) => boolean) | null => (current.value ? fogGate.value?.at(current.value._id, level.value?._id ?? null) ?? null : null)
  /** 限知下这一点（本图本层）探到过没有；全知 = 都认得。 */
  const knownAt = (p: { x: number; y: number }): boolean => { const at = gateHere(); return !at || at(p.x, p.y) }
  /** 画的那份：只是探索图换了引用就还用原来的，不把全图的东西重过一遍。 */
  const drawn = computed((old: SceneData | null | undefined): SceneData | null => (old && sameButExplored(old, current.value) ? old : current.value))
  const levelId = computed(() => level.value?._id ?? '')
  const seenObjects = computed(() => {
    const seen = withMarkerLights(viewOfScene(drawn.value, levelId.value, hiddenKeys.value, drawn.value?._id ?? ''))
    // 队伍选了「坐标」画法：队员棋子不画、点不到（要素列表里照样有），只改画法不动数据
    if (partyStyle.value !== 'mark') return seen
    // 只藏当前这一队：别的小队照常显示
    const ids = new Set(teamNamed(focused.value.who).ids)
    const hide = new Set(((drawn.value?.tokens ?? []) as Array<Record<string, unknown>>).filter((t) => ids.has(personOf(t as never) ?? '')).map((t) => `tokens:${String(t._id)}`))
    return hide.size ? { ...seen, paint: seen.paint.filter((i) => !hide.has(i.key)) } : seen
  })
  /** 整张图这个视角看得见的东西。 */
  const thingsOf = (sceneId: string): ReturnType<typeof sceneThings> => sceneThings(byId.value.get(sceneId), { limited: limitedNow() }, facesOf(sceneId))
  /** 这件东西是谁、怎么打开、改到哪里（core/map/scene-object.ts，只此一处）。 */
  /** 每张图上的东西归谁（content/ownership.ts 的结果，按图缓存；存档或原件清单变了才重算）。 */
  const ownersBy = computed(() => ({ map: raw.value as Record<string, unknown>, originals: importApi.originals.value, per: new Map<string, Ownership>() }))
  function ownersOf(scene: string): Ownership {
    const all = ownersBy.value
    let o = all.per.get(scene)
    if (!o) all.per.set(scene, o = ownershipOf(all.map, scene, all.originals))
    return o
  }
  function sceneObject(ref: { scene: string; collection: string; id: string }): ResolvedObject {
    const t = thingsOf(ref.scene).byKey.get(`${ref.collection}:${ref.id}`)
    const loaded = !unreadScenes.value.has(ref.scene)
    return resolveSceneObject(ref, { userPin: !!t?.pinned, owner: () => ownersOf(ref.scene).objectOwner(ref.collection, ref.id), keys: (sourceKeys.value.get(objectKey(ref.scene, ref.collection, ref.id)) ?? []).map((x) => x.key), loaded })
  }
  /** 带场景物件的来源还没读出来的那几张图。 */
  const unreadScenes = computed(() => new Set([
    ...sources.value.filter((s) => (s.reader === 'fvtt' || s.reader === 'uvtt') && !src.loadedSources.value.has(s.id)).flatMap((s) => s.uses.flatMap((u) => (u.as === 'data' && u.scene ? [u.scene] : []))),
    ...allLayers.value.flatMap((l) => (l.pending ? [l.scene] : [])),
  ]))
  /** 选中并打开场景里的一件；看不见、没了 = false，什么都不动。各入口只用它。 */
  function openSceneObject(collection: string, id: string, scene = current.value?._id ?? '', from?: 'pane'): boolean {
    if (collection === 'levels') {
      const target = byId.value.get(scene)
      if (!target || !levelsOf(target).some((l) => l._id === id)) return false
      if (current.value?._id !== scene) open(scene)
      openLevel(id)
      clearSelection()
      return true
    }
    const t = thingState({ scene, field: collection, id })
    if (t.state !== 'ok') return false
    const { select: s } = sceneObject({ scene, collection, id })
    goTo(scene, s.kind, s.id, t.levels, from)
    return true
  }
  /** 「集合:编号」写法的同一个动作（画布命中、叠选卡、附近、搜索、左栏交来的都是它）。 */
  const openThing = (key: string, scene?: string): boolean => { const i = key.indexOf(':'); return openSceneObject(key.slice(0, i), key.slice(i + 1), scene) }
  /** 现在选中的是场景里的哪一件（「集合:编号」）；在图上编辑时选中的是它的要素键，也认得。 */
  const pickedThing = computed(() => (selected.value ? thingKeyOf(selected.value) : null))
  function thingKeyOf(s: { kind: string; id: string }): string | null {
    if (s.kind === 'object') return s.id
    if (s.kind === 'tile') return `tiles:${s.id}`
    if (s.kind === 'pin') return `notes:${s.id}`
    const i = s.id.lastIndexOf('/'), h = i > 0 ? objectRef({ kind: 'feature', layer: s.id.slice(0, i), feature: s.id.slice(i + 1) }) as { kind: string; field?: string; id?: string } : null
    return h?.kind === 'embedded' ? `${h.field}:${h.id}` : null
  }
  /** 画着的来源图钉、绘图，按要素画法排好（在图上编辑、把队伍移过去时用；平时的点选走 sceneObjects）。 */
  const objectItems = computed(() => {
    const on = new Set(sceneObjects.value.paint.map((i) => i.key)), here = current.value
    if (!here) return drawItems([], new Set())
    return drawItems(layersOn(allLayers.value.filter((l) => l.scene === here._id && isLegacy(l)), here._id, level.value?._id ?? null).flatMap((l) => {
      const toPx = toScenePx(base.value, l), features = l.features.filter((f) => { const h = objectRef({ kind: 'feature', layer: l.id, feature: String(f.id) }) as { field?: string; id?: string }; return on.has(`${h.field}:${h.id}`) })
      return toPx && features.length ? [{ layer: { ...l, features }, toPx }] : []
    }), new Set())
  })
  /** 右栏、下栏现在该出哪一份说明；没选中、已经不在、看不见 = null。来源带来的图钉、绘图用要素那一份。 */
  function paneOf(s: { kind: string; id: string } | null | undefined): { kind: 'feature' | 'tile' | 'pin' | 'svg' | 'object'; id: string; /** 画法照原件的场景图钉：它指着的笔记由这个编号查。 */ pin?: string } | null {
    if (!s || s.kind === 'party') return null
    if (s.kind === 'svg') return svgIndex.value?.entities.some((x) => x.id === s.id) ? { kind: 'svg', id: s.id } : null
    if (s.kind === 'tile') return sceneTiles.value.some((t) => t.id === s.id) ? { kind: 'tile', id: s.id } : null
    const key = thingKeyOf(s), here = key ? sceneObjects.value.items.find((i) => i.key === key) : null
    if (key && !here) return null
    if (here) {
      const { write: w } = sceneObject({ scene: current.value!._id, collection: here.collection, id: here.id })
      const pin = here.collection === 'notes' ? { pin: here.id } : {}
      return w.to === 'pin' ? { kind: 'pin', id: here.id } : w.to === 'source' ? { kind: 'feature', id: w.key, ...pin } : { kind: 'object', id: here.key, ...pin }
    }
    return s.id.includes('/') && featureAt(s.id) ? { kind: 'feature', id: s.id } : null
  }
  /** 这件东西现在：在 / 看不见 / 没了。「没了」只在原件里真没有时给；看不见的不给名字。 */
  function thingState(ref: { scene: string; field: string; id: string }): { state: 'ok' | 'hidden' | 'gone'; name: string; levels: string[] } {
    const s = byId.value.get(ref.scene), none = { name: '', levels: [] as string[] }
    if (!s) return { state: 'gone', ...none }
    if (ref.field === 'levels') { const l = levelsOf(s).find((x) => x._id === ref.id); return l ? { state: 'ok', name: l.name, levels: [l._id] } : { state: 'gone', ...none } }
    const all = thingsOf(ref.scene), key = `${ref.field}:${ref.id}`, hit = all.byKey.get(key)
    if (hit) return { state: 'ok', name: hit.name, levels: hit.levels }
    const extra = all.hidden.has(key) || all.removed.has(key) ? null : unlisted(s, ref.field, ref.id, limitedNow())
    return extra && !extra.hidden ? { state: 'ok', name: extra.name, levels: [] } : { state: extra || all.hidden.has(key) ? 'hidden' : 'gone', ...none }
  }
  /** 限知下这个要素探到过没有（要素坐标是图层自己的，先换到画布上）。 */
  function knownFeature(layer: MapLayer, geometry: { type: string; coordinates?: unknown } | null): boolean {
    const here = current.value?._id === layer.scene, s = byId.value.get(layer.scene)
    const toPx = toScenePx(here ? base.value : baseOf((s ? levelsOf(s)[0] : null) ?? null), layer)
    // 搜索结果不分楼层：哪一层探到过都算
    return (s ? levelsOf(s) : []).some((l) => { const at = fogGate.value?.at(layer.scene, l._id); return !at || (!!toPx && knownGeometry(geometry, (x, y) => at(...toPx(x, y)))) })
  }
  /** 顶栏搜索里的场景物件：整张图过一遍，挑有叙事意义的。 */
  function searchObjects(text: string, scenesWanted: ReadonlyArray<{ _id: string }>): FeatureHit[] {
    const q = text.normalize('NFKC').trim().toLowerCase()
    if (!q) return []
    const out: FeatureHit[] = []
    for (const s of scenesWanted) {
      const full = byId.value.get(s._id) as unknown as { levels?: Array<{ _id: string }> } | undefined, seen = new Set<string>()
      for (const lv of full?.levels?.length ? full.levels : [{ _id: '' }]) {
        const at = fogGate.value?.at(s._id, lv._id || null) // 限知：别的层、别的图读它们存着的探索图，没探过的不出
        for (const i of viewOfScene(full, lv._id, new Set(), s._id).narrative) {
          if (seen.has(i.key) || !i.name.normalize('NFKC').toLowerCase().includes(q) || (at && (i.collection === 'tokens' ? unseen.value.has(i.key) || !knownShape(i.shape, at) : !knownShape(i.shape, at)))) continue
          seen.add(i.key)
          out.push({ key: i.key, label: i.name, layer: SCENE_NEARBY, layerName: '场景物件', scene: s._id, ...(lv._id ? { level: lv._id } : {}) })
        }
      }
    }
    return out
  }
  const templates = computed(() => (current.value ? templatesOf(current.value) : []))

  /** 画图撤销历史（本机内存；退出画图、切层、同战役切图都保留，最多 10 步；规划 12-21 裁决）。拖动一次、批量一次、跨图复制一次、「分离 + 这次修改」都是一步。 */
  const drawHistory = shallowRef<DrawHistory>(emptyHistory())
  function remember(target: DrawTarget, before: Record<string, unknown> | null, after: Record<string, unknown> | null, layerName?: DrawStep['layerName']): void {
    drawHistory.value = pushStep(drawHistory.value, { target, before, after, ...(layerName ? { layerName } : {}) })
  }
  /** 批量里的几次写入共用一步历史、失败整批退回（core/map/batch-run.ts；P8-5D 步骤5）。 */
  const batch = createBatch({ push: (step) => { drawHistory.value = pushStep(drawHistory.value, step) }, compensate: (step) => applyStep(step, 'before') })
  function rememberStep(step: DrawStep | null): void { if (!step) return; if (batch.collect(step)) return; drawHistory.value = pushStep(drawHistory.value, step) }
  const batchStep = <T>(run: () => Promise<T> | T): Promise<T> => batch.run(run)
  /** 手里的键（图层编号/要素编号）里写着被分离的旧图层编号前缀 → 换成新的。 */
  const rekey = (key: string, pairs: ReadonlyArray<[string, string]>): string => rewriteIds(key, pairs) as string
  /** 选中的东西指着被分离的图层时，跟着换成新键（右栏、画布高亮不丢）。 */
  function rekeySelection(pairs: ReadonlyArray<[string, string]>): void {
    if (!pairs.length || !ui.value) return
    const fix = <T extends { kind: string; id: string } | null>(v: T): T => (v ? { ...v, id: rekey(v.id, pairs) } : v)
    ui.value.selected = fix(ui.value.selected) as typeof ui.value.selected
    refix((id) => rekey(id, pairs))
  }
  /** 换文件以后对象键、图层编号变了：本机记的显隐、撤销记录、当前选中跟着换（都不进存档）。整串相等才换。 */
  function rekeyLocal(keys: ReadonlyArray<KeyPair>, layers: ReadonlyArray<KeyPair>): void {
    const byKey = new Map(keys), byLayer = new Map(layers)
    const fix = (k: string): string => { const hit = byKey.get(k) ?? byLayer.get(k); if (hit) return hit; const i = k.search(/[/|]/); const l = i > 0 ? byLayer.get(k.slice(0, i)) : undefined; return l ? `${l}${k.slice(i)}` : k }
    const u = ui.value
    if (u) {
      for (const [scene, list] of Object.entries(u.hidden)) u.hidden[scene] = list.map(fix)
      for (const list of Object.values(u.lenses)) for (const l of list) l.hidden = l.hidden.map(fix)
      if (u.selected && 'id' in u.selected) u.selected = { ...u.selected, id: fix(u.selected.id) } as typeof u.selected
    }
    refix(fix)
    const step = (s: DrawStep): DrawStep => {
      const t = s.target
      const target: DrawStep['target'] = t.type === 'feature' ? (() => { const n = fix(`${t.layer}/${t.id}`), i = n.indexOf('/'); return { ...t, layer: n.slice(0, i), id: n.slice(i + 1) } })()
        : t.type === 'layer-style' || t.type === 'layer-fields' ? { ...t, layer: fix(t.layer) } : t.type === 'rekey' ? { ...t, pairs: t.pairs.map(([a, b]) => [fix(a), fix(b)] as [string, string]) } : t
      return { ...s, target, ...(s.layerName ? { layerName: { ...s.layerName, layer: fix(s.layerName.layer) } } : {}), ...(s.parts ? { parts: s.parts.map(step) } : {}) }
    }
    drawHistory.value = { past: drawHistory.value.past.map(step), future: drawHistory.value.future.map(step) }
  }
  const failMessage = (e: unknown): string => (e instanceof Error ? e.message : String(e))
  /**
   * 独立对象写入的唯一入口（5D 步骤1）：改名 / 属性 / 分类 / 图标 / 样式 / 位置 / 形状 / 删除 / 恢复都走这里。
   *   1. 只读 → readOnly；图层不在 → notFound
   *   2. 来源图层：这一处落点和别处共用同一项（同一份来源挂在几个落点上）→ 先分离成独立副本（分离 + 这次修改 = 一步历史，原件和文件按哈希共享）
   *   3. 在临时结果上算好（算不出 = invalid，什么都没写）→ 一次提交（提交失败 = failed，原样不动）→ 一步历史
   * ids 是同一图层里的几个对象（批量 = 一次提交、一步历史）。交回写完后第一个对象的键（落点分离后图层编号会换）。
   */
  /** 东西被删了：关联两头断开、挂接去掉（withNotes = 上面的笔记也删），和删除同一次写入、同一步撤销。 */
  function relsAfter(before: unknown, next: Record<string, unknown>, lost: readonly TargetRef[], opts: DeleteOpts = {}): { map: Record<string, unknown>; step: DrawStep | null } {
    if (!lost.length) return { map: next, step: null }
    // 来源带来的图钉、绘图：笔记和关联可能记在场景里那一件上，也可能记在旧键上，两种都算它的
    const was = isObject(before) ? before : {}, keys = new Set(lost.flatMap((x) => { const now = presentRef(was, x) as TargetRef; return [x, now, ...legacyRefsOf(was.sources, now)] }).map(refKey)), r = cutDead(isObject(before) ? before : {}, next, (x) => keys.has(refKey(x)), opts)
    return { map: r.map, step: r.patch && { target: { type: 'rels' }, before: { cut: r.patch }, after: { cut: r.patch } } }
  }
  /** 这几条改之前、改之后各一步；删掉的记下原来排第几，靠后的先记（撤销是倒着放回的，靠前的先回位，次序才对）。 */
  function featureSteps(was: unknown, layer: string, ids: readonly string[], before: ReadonlyArray<Record<string, unknown> | null>, after: ReadonlyArray<Record<string, unknown> | null>): DrawStep[] {
    return ids.map((id, i) => { const index = before[i] && !after[i] ? featureIndex(was, layer, id) : -1; return { index, step: { target: { type: 'feature', layer, id, ...(index >= 0 ? { index } : {}) }, before: before[i]!, after: after[i]! } satisfies DrawStep } })
      .sort((a, b) => b.index - a.index).map((x) => x.step)
  }
  /** 这一层还在不在。表不要求先读出来：独立的表不跟着哪张图，没人替它先打开；存档里有这张表就能改。 */
  const layerFor = (id: string): boolean => { const at = isTableLayer(id) ? parseSourceLayerId(id) : null; return at ? sources.value.some((s) => s.id === at.source && s.uses.some((u) => u.as === 'table')) : allLayers.value.some((x) => x.id === id) }
  function commitObject(layerId: string, ids: readonly string[], run: (map: unknown, layer: string) => Record<string, unknown>, opts: { layerName?: (layer: string) => DrawStep['layerName'] } & DeleteOpts = {}): WriteResult {
    if (readOnly.value) throw new WriteError('readOnly', '这个窗口只能查看，不能修改')
    if (!layerFor(layerId)) throw new WriteError('notFound', '这个对象已经不在图上了')
    // 表只有一份，到处看的都是它：不按落点分开
    const at = isTableLayer(layerId) ? null : parseSourceLayerId(layerId)
    let map: unknown = raw.value
    let target = layerId
    const parts: DrawStep[] = []
    const notes: string[] = []
    let splitPairs: Array<[string, string]> = []
    try {
      if (at) {
        const item = src.loadedSources.value.get(at.source)?.items.find((i) => i.key === at.item)
        const iso = isolateLayer(map, layerId, at, { parent: typeof item?.detail.parent === 'string' ? item.detail.parent : undefined, kind: item?.kind }, docId)
        if (iso.split) {
          map = iso.map; target = iso.layerId; splitPairs = iso.split.pairs; parts.push(iso.split.step)
          notes.push('这份数据在别的地方也放着，这一处已经成了独立的一份，改它不会动别处')
          if (item?.detail.pixelFrame && Object.values(sourceEditsOf(map, iso.layerId)).some((e) => isObject(e) && 'geometry' in e)) notes.push('两处的底图大小可能不同：已改过的位置原样保留，如果和底图对不上，用「恢复原位」')
        }
      }
      const before = ids.map((id) => rawFeature(map, target, id))
      const done = run(map, target)
      const after = ids.map((id) => rawFeature(done, target, id))
      const { map: next, step: relStep } = relsAfter(map, done, lostFeatures(map, done, target, ids), opts)
      const same = before.every((b, i) => JSON.stringify(b) === JSON.stringify(after[i])) && !splitPairs.length
      if (same) return unchanged(`${layerId}/${ids[0] ?? ''}`)
      try { write(() => next) } catch (e) {
        if (e instanceof TrpgError && e.code === 'E_READ_ONLY') throw new WriteError('readOnly', failMessage(e))
        throw new WriteError('failed', `没写进去，原样没动：${failMessage(e)}`)
      }
      if (splitPairs.length) { drawHistory.value = rewriteHistory(drawHistory.value, splitPairs); rekeySelection(splitPairs) }
      parts.push(...featureSteps(map, target, ids, before, after).map((x) => ({ ...x, ...(opts.layerName?.(target) ? { layerName: opts.layerName(target)! } : {}) })))
      if (relStep) parts.push(relStep)
      rememberStep(groupOf(parts))
      return written(`${target}/${ids[0] ?? ''}`, notes)
    } catch (e) {
      if (e instanceof WriteError) throw e
      throw new WriteError('invalid', failMessage(e))
    }
  }
  /**
   * 一次改好几个图层里的对象（批量：改类型 / 外观 / 图标、删除、换图层；P8-5D 步骤5）：和 commitObject 同一套规则（独立落点先分离、
   * 在临时结果上算完、一次提交、一步历史），只是跨好几个图层。任何一个图层算不出 = 全部没写。
   */
  function commitMany(groups: ReadonlyArray<{ layerId: string; ids: readonly string[]; run: (map: unknown, layer: string) => Record<string, unknown> }>, opts: { rekey?: ReadonlyArray<KeyPair> } & DeleteOpts = {}): WriteResult {
    if (readOnly.value) throw new WriteError('readOnly', '这个窗口只能查看，不能修改')
    let map: unknown = raw.value
    const parts: DrawStep[] = []
    const notes: string[] = []
    const pairs: Array<[string, string]> = []
    let firstKey = ''
    let changed = false
    const moving = new Set((opts.rekey ?? []).map(([a]) => a))
    try {
      for (const g of groups) {
        if (!g.ids.length) continue
        if (!layerFor(g.layerId)) throw new WriteError('notFound', '有对象已经不在图上了，这次没有改')
        const at = isTableLayer(g.layerId) ? null : parseSourceLayerId(g.layerId)
        let target = g.layerId
        if (at) {
          const item = src.loadedSources.value.get(at.source)?.items.find((i) => i.key === at.item)
          const iso = isolateLayer(map, g.layerId, at, { parent: typeof item?.detail.parent === 'string' ? item.detail.parent : undefined, kind: item?.kind }, docId)
          if (iso.split) {
            map = iso.map; target = iso.layerId; pairs.push(...iso.split.pairs); parts.push(iso.split.step); changed = true
            notes.push('这份数据在别的地方也放着，这一处已经成了独立的一份，改它不会动别处')
          }
        }
        const before = g.ids.map((id) => rawFeature(map, target, id))
        const next = g.run(map, target)
        const after = g.ids.map((id) => rawFeature(next, target, id))
        // 换图层的不算删：下面整个换成新键
        const was = map, cut = relsAfter(map, next, lostFeatures(map, next, target, g.ids.filter((id) => !moving.has(`${g.layerId}/${id}`))), opts)
        map = cut.map
        if (!firstKey) firstKey = `${target}/${g.ids[0]}`
        if (g.ids.some((_, i) => JSON.stringify(before[i]) !== JSON.stringify(after[i]))) changed = true
        parts.push(...featureSteps(was, target, g.ids, before, after))
        if (cut.step) parts.push(cut.step)
      }
      // 换了图层 / 重新分配编号：存档里写着旧要素键的关联、笔记提及、队伍位置一起换成新键（同一次提交；撤销一起换回）
      const rk = (opts.rekey ?? []).filter(([a, b]) => a !== b)
      if (rk.length) {
        const fixed = rekeyRefs(map, rk)
        if (fixed !== map) { map = fixed; parts.push({ target: { type: 'rekey', pairs: rk.map(([a, b]) => [a, b] as [string, string]) }, before: null, after: null }) }
      }
      if (!changed) return unchanged(firstKey)
      try { write(() => map as Record<string, unknown>) } catch (e) {
        if (e instanceof TrpgError && e.code === 'E_READ_ONLY') throw new WriteError('readOnly', failMessage(e))
        throw new WriteError('failed', `没写进去，原样没动：${failMessage(e)}`)
      }
      if (pairs.length) { drawHistory.value = rewriteHistory(drawHistory.value, pairs); rekeySelection(pairs) }
      rememberStep(groupOf(parts))
      return written(firstKey, notes)
    } catch (e) {
      if (e instanceof WriteError) throw e
      throw new WriteError('invalid', failMessage(e))
    }
  }
  const sourceEditsOf = (map: unknown, layerId: string): Record<string, unknown> => {
    const p = parseSourceLayerId(layerId)
    const list = isObject(map) && Array.isArray(map.sources) ? map.sources : []
    const s = p ? list.find((x) => isObject(x) && x.id === p.source) : undefined
    return isObject(s) && isObject(s.edits) ? s.edits : {}
  }
  function clearDrawHistory(): void { drawHistory.value = emptyHistory() }
  /**
   * 撤销提示条只管「它自己那一步」（规划 §0.2 第 3 条：有后续命令时旧提示失效；无变化不入历史、不出提示）：
   *   做之前 mark = undoMark()，做完 undoToast(话, mark)：这次没有新的一步（无变化 / 失败）就不出提示；
   *   提示条上点 [撤销] 时，最近一步还是它那一步才撤；之后又有新操作了就说明白、不撤错的那一步。出新提示时旧的撤销提示撤掉。
   */
  const undoMark = (): DrawStep | null => drawHistory.value.past.at(-1) ?? null
  let merging: { step: DrawStep; mark: MergeMark } | null = null
  /** 这一次记的步（prev 之后记的那一步）和上一次同 key 的并成一步（棋子高度连按）。 */
  function mergeSteps(prev: DrawStep | null, key: string, now = Date.now()): void {
    const last = undoMark()
    if (!last || last === prev) return
    const mark = { key, at: now }
    drawHistory.value = mergeLast(drawHistory.value, merging, mark)
    merging = { step: undoMark()!, mark }
  }
  /** 刚记下的这一步并进 first 那一步，撤销一次一起回去。 */
  function joinSteps(first: DrawStep | null): void { drawHistory.value = joinLast(drawHistory.value, first) }
  function undoToast(message: string, mark: DrawStep | null, extra: { actions?: ToastAction[] } = {}): boolean {
    const mine = drawHistory.value.past.at(-1)
    if (!mine || mine === mark) return false
    const toast = useToastStore()
    for (const t of [...toast.toasts]) if (t.kind === 'undo') toast.dismiss(t.id)
    toast.push('undo', message, { ...extra, undo: async () => {
      if (drawHistory.value.past.at(-1) !== mine) { toast.info('这一步之后又有新的修改了，请用 ↶ 一步步撤销'); return }
      try { await undoDraw() } catch (e) { toast.error(`没能撤销：${failMessage(e)}`) }
    } })
    return true
  }

  /** 手画层里「类型名」存在哪个属性（道路 / 河流层叫 type，其余叫 category）；界面一律传 category，由这里换成层自己的字段。 */
  const drawnCategoryField = (kind: LayerKind): string => (kind === 'road' || kind === 'river' ? 'type' : 'category')
  /** 手画图层：有就用；没有 = 交回新层的写法（和第一笔一起写，一次画图 = 一步撤销）。 */
  function drawnLayer(kind: LayerKind): { id: string; put: ((map: unknown) => Record<string, unknown>) | null } {
    const s = current.value, lv = level.value
    if (!s) throw new Error('先打开一张地图')
    const key = `drawn:${kind}`
    // 单层图不记楼层（同导入的层）；多层图记在当前层
    const want = lv && levels.value.length > 1 ? lv._id : undefined
    const hit = allLayers.value.find((l) => l.scene === s._id && l.level === want && l.source?.key === key)
    if (hit) return { id: hit.id, put: null }
    const id = docId()
    return { id, put: (map) => putLayers(map, [{ id, scene: s._id, ...(want ? { level: want } : {}), name: `手画 · ${kindLabel(kind)}`, kind, space: 'px', fields: { name: 'name', category: drawnCategoryField(kind) }, data: { type: 'FeatureCollection', features: [] }, source: { kind: 'drawn', key, label: '手画' } }]) }
  }
  /** 画一条新要素（场景像素），交回键「图层编号/要素编号」；右栏进它的详情。 */
  function drawFeature(kind: LayerKind, geometry: Geometry, properties: Record<string, unknown> = {}): string {
    if (readOnly.value) throw new Error('只读')
    const { id: layer, put } = drawnLayer(kind)
    const id = docId()
    const { category, ...rest } = properties
    const feature: Feature = { type: 'Feature', id, geometry, properties: { name: '', ...rest, ...(typeof category === 'string' && category ? { [drawnCategoryField(kind)]: category } : {}) } }
    write((map) => addFeatures(put ? put(map) : map, layer, [feature]))
    remember({ type: 'feature', layer, id }, null, rawFeature(raw.value, layer, id))
    return `${layer}/${id}`
  }
  /**
   * 改一条要素的类型 / 外观（选择态的下拉与外观行）：和拖顶点、删除同走一套撤销栈。
   * patch.category = 类型名（换成这一层自己的类型字段；这层没有类型字段 = 报错，不替导入数据加字段）；patch._style = 外观（和原来的外观逐项合并，值为 undefined 的项去掉）。
   */
  function editFeatureProps(key: string, patch: Record<string, unknown>): WriteResult {
    if (readOnly.value) throw new WriteError('readOnly', '这个窗口只能查看，不能修改')
    const hit = featureAt(key)
    if (!hit) throw new WriteError('notFound', '这个对象已经不在图上了')
    const { category, ...rest } = patch
    const props: Record<string, unknown> = { ...rest }
    if (category !== undefined) {
      const field = hit.layer.fields.category
      if (!field) throw new WriteError('invalid', '这个图层没有类型字段')
      props[field] = categoryRaw(hit.layer, String(category))
    }
    if (isObject(rest[FEATURE_STYLE_KEY])) props[FEATURE_STYLE_KEY] = mergeFeatureStyle(hit.feature.properties[FEATURE_STYLE_KEY], rest[FEATURE_STYLE_KEY])
    return commitObject(hit.layer.id, [hit.feature.id], (map, lid) => setFeatureProps(map, lid, [hit.feature.id], props))
  }
  /**
   * 换 / 清除一个点的自定义图标（P8-ASSET-1）：走 editFeatureProps，所以手画和导入一视同仁、同一份撤销记录、颜色和大小原样保留。
   * icon = null 清除（只去掉 icon）；线和面没有图标。
   */
  function setFeatureIcon(key: string, icon: PointIcon | null): WriteResult {
    if (readOnly.value) throw new WriteError('readOnly', '这个窗口只能查看，不能修改')
    const hit = featureAt(key)
    if (!hit) throw new WriteError('notFound', '这个对象已经不在图上了')
    const t = hit.feature.geometry?.type
    if (t !== 'Point' && t !== 'MultiPoint') throw new WriteError('invalid', '只有点可以换图标')
    if (icon && !readPointIcon(icon)) throw new WriteError('invalid', '这个图标的写法不对，没有换')
    return editFeatureProps(key, { [FEATURE_STYLE_KEY]: { icon: icon ?? undefined } })
  }
  // ───────── 数据表（P8-4 4B，设计 B2-2）：不依赖「当前图」的单元格写入，和右栏同一组写函数、同一份撤销记录 ─────────
  /** 数据表里改一个格子（和 editFeatureProps 同一个写函数 setFeatureProps、同一份撤销记录；表页开在哪张图都能用）。 */
  function editCell(layerId: string, id: string, patch: Record<string, unknown>): WriteResult {
    for (const k of Object.keys(patch)) { const why = cellLocked(k); if (why) throw new WriteError('invalid', `「${k}」不能在这里改：${why}`) }
    return commitObject(layerId, [id], (map, lid) => setFeatureProps(map, lid, [id], patch))
  }
  /** 一个格子回到原文件里的值（只去掉这一个格子的修改）。旧导入 / 手画没有原值，抛原因。 */
  function resetCell(layerId: string, id: string, prop: string): WriteResult {
    return commitObject(layerId, [id], (map, lid) => resetFeatureProp(map, lid, id, prop))
  }
  /** 数据表里删一条（同右栏「删除此对象」：删除是一格修改，可撤销）。 */
  function deleteCell(layerId: string, id: string, opts: DeleteOpts = {}): WriteResult {
    return commitObject(layerId, [id], (map, lid) => deleteFeatures(map, lid, [id]), opts)
  }
  /** 一个对象里被你改过的属性名（表里给改过的格子标 [↺ 重置]）。 */
  const editedCells = (layerId: string, id: string): string[] => editedProps(raw.value, layerId, id)
  /** 栅格文件的事实（读数值窗用）：宽高、数值层数、无数据值、单位。读不出 = null（不猜）。 */
  function rasterInfo(ref: string): { width: number; height: number; bands: Array<{ noData: number | null; unit: string | null }> } | null {
    const [sourceId, item] = ref.split('@@') // 栅格引用（见 map-sources.ts rasterRefOf）：好几张栅格表的文件按选中的那一项读
    const l = src.loadedSources.value.get(sourceId!)
    const it = item ? l?.items.find((x) => x.key === item) : l?.items.find((x) => x.kind === 'raster')
    const size = it?.detail.size
    if (!it || !Array.isArray(size) || typeof size[0] !== 'number' || typeof size[1] !== 'number') return null
    const bands = Array.isArray(it.detail.bands) ? it.detail.bands as Array<Record<string, unknown>> : []
    return { width: size[0], height: size[1], bands: bands.map((b) => ({ noData: typeof b.noDataValue === 'number' ? b.noDataValue : null, unit: typeof b.unit === 'string' && b.unit ? b.unit : null })) }
  }
  /**
   * 改一条要素的名字（M4 B1；手画 / 导入一视同仁）：图层有名称字段 = 写该字段；没有 = 同一步先把这层的名称字段设成 `name` 再写值，撤销时一起换回（仍是 1 步）。
   * 这层已有对象的属性里占着 `name` 却没被识别成名称列 = 报错停手（不猜别的列）。空名不保存。只读拦截。
   */
  function renameFeature(key: string, name: string): WriteResult {
    if (readOnly.value) throw new WriteError('readOnly', '这个窗口只能查看，不能修改')
    const hit = featureAt(key)
    if (!hit) throw new WriteError('notFound', '找不到这个对象')
    const next = name.trim()
    if (!next) throw new WriteError('invalid', '名称不能为空')
    const field = hit.layer.fields.name
    if (!field && nameColumnTaken(hit.layer)) throw new WriteError('invalid', '这个图层已有叫 name 的属性，但没有被识别为名称列，没有改')
    if (field && nameText(hit.layer, hit.feature) === next) return unchanged(key)
    return commitObject(hit.layer.id, [hit.feature.id], (map, lid) => renameFeatureWrite(map, lid, hit.feature.id, field, next), { layerName: (lid) => (field ? undefined : { layer: lid, before: undefined, after: 'name' }) })
  }
  /** 改一条要素的形状（拖顶点、拖图钉）。导入的要素第一次改记下原形状。 */
  function reshapeFeature(key: string, geometry: Geometry): WriteResult {
    if (readOnly.value) throw new WriteError('readOnly', '这个窗口只能查看，不能修改')
    const hit = featureAt(key)
    if (!hit) throw new WriteError('notFound', '这个对象已经不在图上了')
    // 导入来源的修改记的是整条新形状：编辑器只给平面坐标，坐标第三位的高度从现在的形状带过去（手画 / 旧图层在 setFeatureGeometry 里自己带）
    const next = parseSourceLayerId(hit.layer.id) && hit.feature.geometry ? carryZ(hit.feature.geometry, geometry) : geometry
    return commitObject(hit.layer.id, [hit.feature.id], (map, lid) => setFeatureGeometry(map, lid, hit.feature.id, next, hit.layer.source?.kind !== 'drawn'))
  }
  /** 要素改过形状没有（[恢复原位] 出不出）。 */
  const movedOf = (f: MapFeature): boolean => !!featureOrigin(f) || !!f.edited?.geometry
  const featureMoved = (key: string): boolean => { const hit = featureAt(key); return !!hit && movedOf(hit.feature) }
  function restoreFeatureAt(key: string): WriteResult {
    if (readOnly.value) throw new WriteError('readOnly', '这个窗口只能查看，不能修改')
    const hit = featureAt(key)
    if (!hit) throw new WriteError('notFound', '这个对象已经不在图上了')
    if (!movedOf(hit.feature)) return unchanged(key)
    return commitObject(hit.layer.id, [hit.feature.id], (map, lid) => restoreFeature(map, lid, hit.feature.id))
  }
  /**
   * 一个导入对象「本战役改过」的哪几样（右栏 [恢复原样 ▾] 的菜单）：位置 / 形状、名称、类型、外观、秘密、其它属性。手画和旧导入没有原件，交空。
   * id：geometry / name / category / style / secret / other；label 是界面上的字。
   */
  function editedParts(key: string): Array<{ id: string; label: string }> {
    const hit = featureAt(key)
    if (!hit || !parseSourceLayerId(hit.layer.id)) return []
    const out: Array<{ id: string; label: string }> = []
    const t = hit.feature.geometry?.type
    if (hit.feature.edited?.geometry) out.push({ id: 'geometry', label: t === 'Point' || t === 'MultiPoint' ? '位置' : '形状' })
    const props = editedProps(raw.value, hit.layer.id, hit.feature.id)
    const f = hit.layer.fields
    if (f.name && props.includes(f.name)) out.push({ id: 'name', label: '名称' })
    if (f.category && props.includes(f.category)) out.push({ id: 'category', label: '类型' })
    if (props.includes(FEATURE_STYLE_KEY)) out.push({ id: 'style', label: '外观' })
    const sf = hit.layer.secretField
    if (sf && props.includes(sf)) out.push({ id: 'secret', label: '秘密' })
    if (props.some((p) => p !== f.name && p !== f.category && p !== FEATURE_STYLE_KEY && p !== sf && !ATTACHED.has(p))) out.push({ id: 'other', label: '其他属性' })
    return out
  }
  /** 只恢复其中一样（part 是 editedParts 的 id），或全部恢复（part = all）：每次都是一次写入、一步撤销；恢复位置只撤位置，名称、类型、外观不动。 */
  function restoreParts(key: string, part: string): WriteResult {
    if (readOnly.value) throw new WriteError('readOnly', '这个窗口只能查看，不能修改')
    const hit = featureAt(key)
    if (!hit) throw new WriteError('notFound', '这个对象已经不在图上了')
    const known = editedParts(key)
    if (!known.length) return unchanged(key)
    if (part !== 'all' && !known.some((p) => p.id === part)) return unchanged(key)
    const f = hit.layer.fields
    const propsOf = (): string[] => {
      const all = editedProps(raw.value, hit.layer.id, hit.feature.id)
      return part === 'name' ? all.filter((p) => p === f.name) : part === 'category' ? all.filter((p) => p === f.category) : part === 'style' ? all.filter((p) => p === FEATURE_STYLE_KEY) : part === 'secret' ? all.filter((p) => p === hit.layer.secretField) : all.filter((p) => p !== f.name && p !== f.category && p !== hit.layer.secretField && p !== FEATURE_STYLE_KEY && !ATTACHED.has(p))
    }
    return commitObject(hit.layer.id, [hit.feature.id], (map, lid) => {
      if (part === 'all') return restoreAllEdits(map, lid, hit.feature.id)
      if (part === 'geometry') return restoreFeature(map, lid, hit.feature.id)
      return propsOf().reduce((m, p) => resetFeatureProp(m, lid, hit.feature.id, p), map as unknown) as Record<string, unknown>
    })
  }
  function deleteFeatureAt(key: string, opts: DeleteOpts = {}): WriteResult {
    if (readOnly.value) throw new WriteError('readOnly', '这个窗口只能查看，不能修改')
    const hit = featureAt(key)
    if (!hit) throw new WriteError('notFound', '这个对象已经不在图上了')
    const r = commitObject(hit.layer.id, [hit.feature.id], (map, lid) => deleteFeatures(map, lid, [hit.feature.id]), opts)
    clearSelection()
    return r
  }

  /** 开着迷雾、现在看不见的门改了开关：记下最后看见时的样子（限知照它画，再看见才更新）。 */
  function doorKept(sc: Record<string, unknown>, w: Record<string, unknown>): Record<string, unknown> {
    const was = ((sc.walls ?? []) as Array<Record<string, unknown>>).find((x) => x._id === w._id)
    if (!was || !Number(was.door) || Number(was.ds ?? 0) === Number(w.ds ?? 0) || !fogOn(sc, level.value?._id ?? null) || fogGate.value?.sees(w)) return w
    return withDoorSeen(w, doorSeenOf(was) ?? (Number(was.ds ?? 0) as 0 | 1 | 2))
  }
  /** 这几扇门又看见了：记着的样子去掉。不进撤销。 */
  function forgetDoors(ids: readonly string[]): void {
    const s = current.value as unknown as (Record<string, unknown> & { walls?: Array<Record<string, unknown>> }) | null
    if (!s || readOnly.value || !ids.length) return
    const on = new Set(ids)
    write((map) => replaceScene(map, { ...s, walls: (s.walls ?? []).map((w) => (on.has(String(w._id)) ? withDoorSeen(w, null) : w)) } as unknown as SceneData))
  }

  /** 墙 / 门 / 暗门（官方 Wall；交官方 Scene 类洗）。 */
  async function addWall(c: [number, number, number, number], door: DoorType, ds: DoorState): Promise<string> {
    const s = current.value
    if (!s || readOnly.value) throw new Error('只读')
    const id = docId()
    // 多层楼的图：画的墙只属于当前这层（官方 Wall.levels；单层图照旧不写 = 每层都有）
    const onLevel = levels.value.length > 1 && level.value ? { levels: [level.value._id] } : {}
    await edit(s._id, (sc) => withEmbedded(sc, 'walls', id, { _id: id, c: c.map((n) => Math.round(n)), door, ds, ...onLevel }))
    remember({ type: 'wall', scene: s._id, id }, null, embeddedOf(sceneOrThrow(s._id), 'walls', id))
    return id
  }
  async function editWall(id: string, change: { c?: [number, number, number, number]; door?: DoorType; ds?: DoorState }): Promise<WriteResult> {
    const s = sceneForWrite()
    const before = embeddedOf(s, 'walls', id)
    if (!before) throw new WriteError('notFound', '这堵墙已经不在了')
    await commitScene(s._id, (sc) => withEmbedded(sc, 'walls', id, doorKept(sc, { ...before, ...change, ...(change.c ? { c: change.c.map((n) => Math.round(n)) } : {}) })), [{ field: 'walls', type: 'wall', id }])
    return written()
  }
  /**
   * 一批墙一次改完（抠门、接回、拖拐点、画一串）：一步撤销。算什么由 core/map/wall-edits.ts 定，这里只写。
   * scene = 写到哪张图（不给 = 现在这张）；canvas = 给的是画布坐标，在这里和“空白图第一笔连画布一起写”一起换算。
   */
  async function applyWallBatch(change: WallEdit, at: { scene?: string; canvas?: boolean } = {}): Promise<void> {
    if (readOnly.value) throw new WriteError('readOnly', '这个窗口只能查看，不能修改')
    const s = at.scene ? byId.value.get(at.scene) : sceneForWrite()
    if (!s) throw new WriteError('notFound', '要画墙的那张图已经不在了')
    const f = at.canvas ? sceneRectOf(flatten(s) as never) : { x: 0, y: 0 }
    const put = [...change.update, ...change.create].map((w) => ({ ...w, c: [w.c[0]! + f.x, w.c[1]! + f.y, w.c[2]! + f.x, w.c[3]! + f.y] })), ids = [...change.remove, ...put.map((w) => w._id)]
    if (!ids.length) return
    await commitScene(s._id, (sc) => put.reduce((acc, w) => withEmbedded(acc, 'walls', w._id, doorKept(sc, w)), change.remove.reduce((acc, id) => withEmbedded(acc, 'walls', id, null), flatten(sc))), ids.map((id) => ({ field: 'walls' as const, type: 'wall' as const, id })))
  }
  /** 灯和区域的成批写入（6C-1 §4）：一次一步撤销。canvas = 给的坐标按画布算（新放的东西），这里换成存档坐标。 */
  async function applySceneBatch(field: 'lights' | 'regions', change: { put: ReadonlyArray<Record<string, unknown> & { _id: string }>; remove: readonly string[] }, at: { canvas?: boolean } = {}): Promise<void> {
    if (readOnly.value) throw new WriteError('readOnly', '这个窗口只能查看，不能修改')
    const s = sceneForWrite()
    const f = at.canvas ? sceneRectOf(flatten(s) as never) : { x: 0, y: 0 }
    const put = change.put.map((d) => (at.canvas ? shiftDoc(field, d, f) : d)), ids = [...change.remove, ...put.map((d) => d._id)]
    if (!ids.length) return
    const type = field === 'lights' ? 'light' as const : 'template' as const
    await commitScene(s._id, (sc) => put.reduce((acc, d) => withEmbedded(acc, field, d._id, d), change.remove.reduce((acc, id) => withEmbedded(acc, field, id, null), at.canvas ? flatten(sc) : sc)), ids.map((id) => ({ field, type, id })))
  }
  /** 一次改几张图上的区域（6C-1b §3）：两头的楼梯一起建、一起断，一步撤销；要么全写要么都不写。 */
  async function writeRegions(changes: ReadonlyArray<{ scene: string; id: string; doc: Record<string, unknown> | null }>): Promise<void> {
    if (readOnly.value) throw new WriteError('readOnly', '这个窗口只能查看，不能修改')
    const ids = [...new Set(changes.map((c) => c.scene))]
    if (!ids.length) return
    const apply = (scene: string) => (sc: Record<string, unknown>): Record<string, unknown> => changes.filter((c) => c.scene === scene).reduce((acc, c) => withEmbedded(acc, 'regions', c.id, c.doc), flatten(sc))
    if (ids.length === 1) { await commitScene(ids[0]!, apply(ids[0]!), changes.map((c) => ({ field: 'regions' as const, type: 'template' as const, id: c.id }))); return }
    const before = changes.map((c) => embeddedOf(sceneOrThrow(c.scene), 'regions', c.id)), at = writeContext(), cleaned: SceneData[] = []
    for (const id of ids) cleaned.push(await kernel({ kind: 'clean', data: apply(id)(structuredClone(sceneOrThrow(id) as Record<string, unknown>)) }))
    if (writeContext() !== at) throw new Error('这期间切换了战役或存档分支，这次没有写入')
    let relStep: DrawStep | null = null
    write((map) => {
      const next = cleaned.reduce<Record<string, unknown>>((acc, sc) => replaceScene(acc, sc), map as Record<string, unknown>), alive = aliveIn(next)
      const r = relsAfter(map, next, changes.flatMap((c, i) => { const ref: TargetRef = { kind: 'embedded', scene: c.scene, field: 'regions', id: c.id }; return before[i] && !alive(ref) ? [ref] : [] }))
      relStep = r.step
      return r.map
    })
    const parts = changes.map((c, i): DrawStep => ({ target: { type: 'template', scene: c.scene, id: c.id }, before: before[i]!, after: embeddedOf(sceneOrThrow(c.scene), 'regions', c.id) }))
    if (relStep) parts.push(relStep)
    rememberStep(groupOf(parts))
  }
  /** 范围模板（官方 Region + 插件模板标记）。传入的 shape 一律是画布坐标，写入前换回官方场景坐标。 */
  async function addTemplate(shape: TemplateShape, name: string, extra: { color?: string; clipWalls?: boolean; locked?: boolean } = {}): Promise<string> {
    const s = sceneForWrite()
    const id = docId()
    const onLevel = levels.value.length > 1 && level.value ? [level.value._id] : []
    const f = sceneRectOf(flatten(s) as never)
    const doc = shiftDoc('regions', templateRegion(id, name, shape, { ...extra, levels: onLevel }) as Record<string, unknown> & { _id: string }, f)
    await commitScene(s._id, (sc) => withEmbedded(flatten(sc), 'regions', id, doc), [{ field: 'regions', type: 'template', id }])
    return id
  }
  async function editTemplate(id: string, patch: TemplateShape | { shape?: TemplateShape; name?: string; color?: string; locked?: boolean; clipWalls?: boolean }): Promise<WriteResult> {
    const s = sceneForWrite()
    const before = embeddedOf(s, 'regions', id)
    if (!before) throw new WriteError('notFound', '这个范围已经不在了')
    const opts = 'type' in patch ? { shape: patch } : patch
    const next: Record<string, unknown> = { ...before }
    if (opts.name !== undefined) next.name = opts.name
    if (opts.color !== undefined) next.color = opts.color
    if (opts.locked !== undefined) next.locked = opts.locked
    if (opts.clipWalls !== undefined) {
      const flags = isObject(before.flags) ? before.flags as Record<string, unknown> : {}
      const mine = isObject(flags[MAP_FLAG]) ? flags[MAP_FLAG] as Record<string, unknown> : {}
      next.flags = { ...flags, [MAP_FLAG]: { ...mine, template: true, clipWalls: opts.clipWalls } }
    }
    if (opts.shape) {
      const f = sceneRectOf(flatten(s) as never)
      const prevShape = Array.isArray(before.shapes) && isObject(before.shapes[0]) ? before.shapes[0] as Record<string, unknown> : {}
      const moved = shiftDoc('regions', { _id: id, shapes: [opts.shape] }, f).shapes as Record<string, unknown>[]
      const merged = { ...prevShape, ...moved[0]! }
      if (opts.shape.type === 'rectangle' && 'anchorX' in merged) { delete merged.anchorX; delete merged.anchorY }
      next.shapes = [merged]
    }
    await commitScene(s._id, (sc) => withEmbedded(flatten(sc), 'regions', id, next), [{ field: 'regions', type: 'template', id }])
    return written(id)
  }
  async function duplicateTemplate(id: string): Promise<string> {
    const s = sceneForWrite()
    const before = embeddedOf(s, 'regions', id)
    if (!before) throw new WriteError('notFound', '这个范围已经不在了')
    const nextId = docId(), step = cellPx.value ?? 20
    const shifted = shiftDoc('regions', { ...before, _id: nextId, locked: false }, { x: step, y: step })
    await commitScene(s._id, (sc) => withEmbedded(flatten(sc), 'regions', nextId, shifted), [{ field: 'regions', type: 'template', id: nextId }])
    return nextId
  }
  async function clearTemplates(ids?: readonly string[]): Promise<number> {
    const s = sceneForWrite()
    const targets = ids ? [...ids] : sceneObjects.value.templates.map((t) => t.id)
    if (!targets.length) return 0
    await commitScene(s._id, (sc) => targets.reduce((acc, id) => withEmbedded(acc, 'regions', id, null), flatten(sc)), targets.map((id) => ({ field: 'regions' as const, type: 'template' as const, id })))
    if (pickedThing.value?.startsWith('regions:') && targets.includes(pickedThing.value.slice(8))) clearSelection()
    return targets.length
  }
  async function deleteObject(type: 'wall' | 'template', id: string, opts: DeleteOpts = {}): Promise<WriteResult> {
    const s = sceneForWrite()
    const field = type === 'wall' ? 'walls' : 'regions'
    if (!embeddedOf(s, field, id)) throw new WriteError('notFound', '这个东西已经不在了')
    await commitScene(s._id, (sc) => withEmbedded(sc, field, id, null), [{ field, type, id }], opts)
    clearSelection()
    return written()
  }

  /** 只在场景里、没有来源的图钉和绘图：改它自己那一条（patch = null 删除），一步历史。有来源的走要素那条路，不从这里写。 */
  async function editSceneDoc(collection: 'notes' | 'drawings', id: string, patch: Record<string, unknown> | null, opts: DeleteOpts = {}): Promise<WriteResult> {
    const s = sceneForWrite(), was = embeddedOf(s, collection, id)
    if (!was) throw new WriteError('notFound', '这个东西已经不在了')
    const w = sceneObject({ scene: s._id, collection, id }).write
    if (w.to !== 'scene') throw new WriteError('invalid', w.to === 'none' ? w.why ?? '这个东西不能改' : '这个东西要从它的来源改')
    await commitScene(s._id, (sc) => withEmbedded(sc, collection, id, patch === null ? null : { ...was, ...patch }), [{ field: collection, type: collection === 'notes' ? 'pin' : 'drawing', id }], opts)
    if (patch === null) clearSelection()
    return written(id)
  }

  // ───────── 场景图块（scene.tiles；5D 步骤1 只接写入和历史，放置 / 变换手势在步骤 3） ─────────
  /** 加一块图块（tile 要带 _id 与官方必需字段；放在集合最后 = 最上层）。 */
  async function addTile(tile: Record<string, unknown>): Promise<WriteResult> {
    const s = sceneForWrite()
    const id = typeof tile._id === 'string' && tile._id ? tile._id : docId()
    if (embeddedOf(s, 'tiles', id)) throw new WriteError('invalid', '已经有同编号的图块')
    await commitScene(s._id, (sc) => withEmbedded(sc, 'tiles', id, { ...tile, _id: id }), [{ field: 'tiles', type: 'tile', id }])
    return written(id)
  }
  /** 一次改好几块图块（拖动一块 = 1 项，批量 = 多项）：一次校验、一次提交、一步历史；patch = null 删除；任何一块不合格 = 全部不写。 */
  async function editTiles(changes: ReadonlyArray<{ id: string; patch: Record<string, unknown> | null }>, opts: DeleteOpts = {}): Promise<WriteResult> {
    if (!changes.length) return unchanged()
    const s = sceneForWrite()
    for (const c of changes) if (!embeddedOf(s, 'tiles', c.id)) throw new WriteError('notFound', '有图块已经不在图上了，这次没有改')
    if (new Set(changes.map((c) => c.id)).size !== changes.length) throw new WriteError('invalid', '同一块图块在这次修改里出现了两次')
    const apply = (sc: Record<string, unknown>): Record<string, unknown> => changes.reduce((acc, c) => withEmbedded(acc, 'tiles', c.id, c.patch === null ? null : { ...(embeddedOf(acc, 'tiles', c.id) as Record<string, unknown>), ...c.patch }), sc)
    const same = changes.every((c) => c.patch !== null && Object.entries(c.patch).every(([k, v]) => JSON.stringify((embeddedOf(s, 'tiles', c.id) as Record<string, unknown>)[k]) === JSON.stringify(v)))
    if (same) return unchanged()
    await commitScene(s._id, apply, changes.map((c) => ({ field: 'tiles' as const, type: 'tile' as const, id: c.id })), opts)
    return written(changes[0]!.id)
  }
  const deleteTiles = (ids: readonly string[], opts: DeleteOpts = {}): Promise<WriteResult> => editTiles(ids.map((id) => ({ id, patch: null })), opts)
  const tileOf = (id: string): Record<string, unknown> | null => (current.value ? embeddedOf(current.value, 'tiles', id) : null)

  /**
   * 棋子的唯一写入口（stores/map-tokens.ts 用）：一次动作 = 一步撤销。
   * 只改一张图且不动关联的走 commitScene（删掉时笔记挂接和关联跟着断）；跨图搬动、绑人物换持有者的在这里一起提交。
   */
  async function writeTokens(changes: ReadonlyArray<{ scene: string; id: string; token: Record<string, unknown> | null }>, links?: LinkPatch, opts: DeleteOpts & { party?: PartyPatch } = {}): Promise<void> {
    if (readOnly.value) throw new WriteError('readOnly', '这个窗口只能查看，不能修改')
    // 队伍动作：标记、编组和棋子一次写入、一步撤销
    const party = opts.party && (opts.party.positions.length || opts.party.groups.length || opts.party.leaders?.length) ? guardFolded(opts.party) : undefined
    if (!changes.length && !party) return
    changes = guardPersons(changes, party)
    const ids = [...new Set(changes.map((c) => c.scene))]
    const apply = (scene: string) => (sc: Record<string, unknown>): Record<string, unknown> => changes.filter((c) => c.scene === scene).reduce((acc, c) => withEmbedded(acc, 'tokens', c.id, c.token), flatten(sc))
    if (ids.length === 1 && !links && !party) { await commitScene(ids[0]!, apply(ids[0]!), changes.map((c) => ({ field: 'tokens' as const, type: 'token' as const, id: c.id })), opts); return }
    if (!ids.length) {
      const back = partyBefore(raw.value, party!)
      write((map) => applyParty(map as Record<string, unknown>, party!))
      rememberStep({ target: { type: 'party' }, before: { patch: back }, after: { patch: party } })
      return
    }
    const before = changes.map((c) => embeddedOf(sceneOrThrow(c.scene), 'tokens', c.id))
    const at = writeContext()
    const cleaned: SceneData[] = []
    for (const id of ids) cleaned.push(await cleanTokens(apply(id)(sceneOrThrow(id) as Record<string, unknown>), new Set(changes.filter((c) => c.scene === id).map((c) => c.id))))
    if (writeContext() !== at) throw new Error('这期间切换了战役或存档分支，这次没有写入')
    const undoParty = party ? partyBefore(raw.value, party) : null
    write((map) => { let next = cleaned.reduce<Record<string, unknown>>((acc, sc) => replaceScene(acc, sc), map as Record<string, unknown>); if (party) next = applyParty(next, party); return links ? applyLinkPatch(next, links) : next })
    const parts = changes.map((c, i): DrawStep => ({ target: { type: 'token', scene: c.scene, id: c.id }, before: before[i]!, after: embeddedOf(sceneOrThrow(c.scene), 'tokens', c.id) }))
    if (party) parts.unshift({ target: { type: 'party' }, before: { patch: undoParty }, after: { patch: party } })
    if (links) parts.push({ target: { type: 'token-links' }, before: { patch: links }, after: { patch: links } })
    rememberStep(groupOf(parts))
  }
  /** 1 个人物 1 枚棋子，撤销和重做也一样（core/map/token-data.ts freePersons）。 */
  function guardPersons<T extends { scene: string; id: string; token: Record<string, unknown> | null }>(incoming: ReadonlyArray<T>, party?: PartyPatch): T[] {
    const tokens = useMapTokensStore()
    // 带着已经没了的人回来的旧棋子：先换上他当时的样子，脱开以后图和占格才不丢
    const worn = incoming.map((c) => {
      const id = c.token ? tokenFlags(c.token).personId : undefined, look = id && !tokens.personAlive(id) ? tokens.goneFor(id).look : undefined
      const scene = look ? byId.value.get(c.scene) : undefined
      return look ? { ...c, token: wearLook(c.token!, look, scene ? gridOf(scene as never) : null) as T['token'] } : c
    })
    const out = freePersons(party ? applyParty(raw.value as Record<string, unknown>, party) : raw.value, worn, tokens.personAlive, tokens.goneFor)
    if (out.dropped.length) useToastStore().info('原来的人物已经不在（或已另有棋子），这枚按独立棋子处理')
    return incoming.map((c, i) => ({ ...c, token: out.tokens[i] as T['token'] }))
  }
  /** 这张图（和这一层）还在不在。 */
  function standing(scene: unknown, level: unknown): boolean {
    const found = readMap(raw.value).view.scenes.find((x) => x._id === scene)
    return !!found && (typeof level !== 'string' || levelsOf(found).some((l) => l._id === level))
  }
  /**
   * 队伍标记的写回（写、撤销、重做都过这里）：
   *   标记所在的图或楼层已经没了 = 不写回；这个编组现在另有好好的标记就留着它（这次要放回图上的人从里面拿掉），没有 = 收着的人算未放。
   *   收着的棋子同样不许带着已经不在的人物回来。
   */
  function guardFolded(patch: PartyPatch, returning: ReadonlySet<string> = new Set()): PartyPatch {
    const tokens = useMapTokensStore()
    let lost = false
    const positions = patch.positions.map((p) => {
      let value = p.value
      if (value && !standing(value.scene, value.level)) {
        lost = true
        const now = markerOf(raw.value, p.who)
        value = now && standing(now.scene, now.level) ? { ...now, ...(now.folded ? { folded: now.folded.filter((t) => !returning.has(personOf(t) ?? '')) } : {}) } : null
      }
      return value?.folded?.length ? { who: p.who, value: { ...value, folded: value.folded.map((t) => { const person = personOf(t); return person && !tokens.personAlive(person) ? independent(t, tokens.goneFor(person)) : t }) } } : { who: p.who, value }
    })
    if (lost) useToastStore().info('原来的图或楼层已经不在，队伍标记没有放回去')
    return { ...patch, positions }
  }
  /**
   * 撤销 / 重做前先看棋子放回哪里：图或楼层没了的那几枚整枚不动（两头都不改，不会从现在的地方消失），挂接也不跟着搬。
   * 交回能做的步骤。
   */
  function reachable(steps: readonly DrawStep[], which: 'before' | 'after'): DrawStep[] {
    const token = (x: DrawStep) => (x.target.type === 'token' ? x.target : null)
    const gone = new Set(steps.flatMap((x) => { const t = token(x), to = x[which]; return t && to && !standing(t.scene, to.level) ? [t.id] : [] }))
    const out = steps.filter((x) => { const t = token(x); return !t || (!gone.has(t.id) && standing(t.scene, undefined)) })
    if (gone.size) useToastStore().info('原来的图或楼层已经不在，那上面的棋子没有放回去')
    return gone.size ? out.filter((x) => x.target.type !== 'token-links') : out
  }
  /** 写场景前的共同检查：只读 / 没打开图 = 报明白，不悄悄返回。 */
  function sceneForWrite(): SceneData {
    if (readOnly.value) throw new WriteError('readOnly', '这个窗口只能查看，不能修改')
    const s = current.value
    if (!s) throw new WriteError('notFound', '先打开一张地图')
    return s
  }
  /**
   * 改一张图里的内嵌物（墙 / 模板 / 图块）：fn 在场景原样的副本上改，交官方场景类洗（校验不过 = invalid，原样不动），洗过才一次写入；
   * 每件事各记一份改前改后的原样，合成一步历史（删除记下原位置，撤销放回原位，不改遮挡关系）。
   */
  async function commitScene(sceneId: string, fn: (scene: Record<string, unknown>) => Record<string, unknown>, items: ReadonlyArray<{ field: 'walls' | 'regions' | 'tiles' | 'notes' | 'drawings' | 'tokens' | 'lights'; type: 'wall' | 'template' | 'tile' | 'pin' | 'drawing' | 'token' | 'light'; id: string }>, opts: DeleteOpts = {}): Promise<void> {
    const beforeScene = sceneOrThrow(sceneId)
    const before = items.map((it) => ({ it, item: embeddedOf(beforeScene, it.field, it.id), index: embeddedIndex(beforeScene, it.field, it.id) }))
    let relStep: DrawStep | null = null
    const also = (map: Record<string, unknown>): Record<string, unknown> => {
      const alive = aliveIn(map), r = relsAfter(raw.value, map, before.flatMap(({ it, item }) => { const ref: TargetRef = { kind: 'embedded', scene: sceneId, field: it.field, id: it.id }; return item && !alive(ref) ? [ref] : [] }), opts)
      relStep = r.step
      return r.map
    }
    try { await edit(sceneId, fn, undefined, also, items.every((it) => it.field === 'tokens') ? new Set(items.map((it) => it.id)) : undefined) } catch (e) {
      if (e instanceof WriteError) throw e
      throw new WriteError(e instanceof TrpgError && e.code === 'E_READ_ONLY' ? 'readOnly' : 'invalid', `没改成，原样没动：${failMessage(e)}`)
    }
    const afterScene = sceneOrThrow(sceneId)
    const parts = [...before].sort((a, b) => (a.item && b.item ? b.index - a.index : 0)).map(({ it, item, index }): DrawStep => ({ target: it.type === 'tile' ? { type: 'tile', scene: sceneId, id: it.id, ...(index >= 0 ? { index } : {}) } : { type: it.type, scene: sceneId, id: it.id }, before: item, after: embeddedOf(afterScene, it.field, it.id) }))
    if (relStep) parts.push(relStep)
    rememberStep(groupOf(parts))
  }
  /** 把一步换回去（撤销用 before，重做用 after）。一组：撤销倒着换回、重做顺着换上；同步的件一次写入（要么全换要么都不动），图块一次一张图。 */
  /** 探索记忆在 map-explored 里（它读这个 store，反过来只能登记回调）。 */
  let exploredStep: ((scene: string, level: string, diff: MemoryDiff, undone: boolean) => Promise<void>) | null = null
  const onExploredStep = (fn: NonNullable<typeof exploredStep>): void => { exploredStep = fn }
  const rememberExplored = (scene: string, level: string, diff: MemoryDiff): void => rememberStep({ target: { type: 'explored', scene, level }, before: { diff }, after: { diff } })
  /** 这张图这一层的迷雾默认开不开。 */
  const fogDefault = computed(() => fogDefaultOf(current.value as never, level.value?._id ?? null))
  /** 现在开着没有（改过的按改过的）。 */
  const fogNow = computed(() => fogOn(current.value as never, level.value?._id ?? null))
  const fogFlagsOf = (scene: unknown): { fog?: boolean; reach?: ReachSet } => ((scene as { flags?: Record<string, { fog?: boolean; reach?: ReachSet }> } | null)?.flags?.[MAP_FLAG] ?? {})
  function writeFog(sceneId: string, v: { fog?: boolean | undefined; reach?: ReachSet | undefined }): void {
    write((map) => replaceScene(map, withSceneFlag(withSceneFlag(sceneOrThrow(sceneId) as unknown as Record<string, unknown>, 'fog', v.fog), 'reach', v.reach) as unknown as SceneData))
  }
  /** 改 [迷雾] 开关 / 探索距离；undefined = 用回默认。进撤销。 */
  async function setFogFlags(patch: { fog?: boolean | undefined; reach?: ReachSet | undefined }): Promise<void> {
    if (readOnly.value) throw new WriteError('readOnly', '这个窗口只能查看，不能修改')
    const s = sceneForWrite(), had = fogFlagsOf(s), before = { fog: had.fog, reach: had.reach }, after = { ...before, ...patch }
    if (before.fog === after.fog && before.reach === after.reach) return
    writeFog(s._id, after)
    rememberStep({ target: { type: 'fog', scene: s._id }, before, after })
  }
  /** 写这一层的探索图引用；不进撤销。 */
  function setExploredRef(scene: string, level: string, ref: string): void { write((map) => withExploredRef(map, scene, level, ref), { explored: true }) }
  async function applyStep(step: DrawStep, which: 'before' | 'after'): Promise<void> {
    const flat = (st: DrawStep): DrawStep[] => (st.target.type === 'group' ? (st.parts ?? []).flatMap(flat) : [st])
    const all = reachable(flat(step), which)
    const ordered = which === 'before' ? [...all].reverse() : all
    for (const x of ordered) if (x.target.type === 'fog') writeFog(x.target.scene, x[which] as { fog?: boolean; reach?: ReachSet })
    for (const x of ordered) if (x.target.type === 'explored') await exploredStep?.(x.target.scene, x.target.level, x[which]!.diff as MemoryDiff, which === 'before')
    const sync = ordered.filter((x) => x.target.type === 'feature' || x.target.type === 'layer-fields' || x.target.type === 'split' || x.target.type === 'layer-doc' || x.target.type === 'layer-style' || x.target.type === 'rekey' || x.target.type === 'rels' || x.target.type === 'table-ref' || x.target.type === 'table-name' || x.target.type === 'token-links' || x.target.type === 'party')
    const embedded = ordered.filter((x) => x.target.type === 'wall' || x.target.type === 'light' || x.target.type === 'template' || x.target.type === 'pin' || x.target.type === 'drawing' || x.target.type === 'tile' || x.target.type === 'grid' || x.target.type === 'environment' || x.target.type === 'floor' || x.target.type === 'level-below' || x.target.type === 'token')
    // 同步的件换一遍（which 的方向）：只动这一步里记着的那几件，别处的数据原样
    const swap = (map: unknown, parts: DrawStep[], dir: 'before' | 'after'): Record<string, unknown> => parts.reduce((acc, st) => {
      const value = st[dir], t = st.target
      if (t.type === 'split') return applySplit(acc, st, dir)
      if (t.type === 'party') return applyParty(acc as Record<string, unknown>, guardFolded(value!.patch as PartyPatch, new Set(embedded.flatMap((x) => { const to = x.target.type === 'token' ? x[dir] : null, person = to ? personOf(to as never) : undefined; return person ? [person] : [] }))))
      if (t.type === 'token-links') {
        const patch = st.after!.patch as LinkPatch
        // 重做“绑到某人”时他已经不在：挂接也不搬过去
        if (dir === 'after' && [...patch.noteLinks.add, ...patch.relLinks.add].some((l) => l.holder.kind === 'actor' && !useMapTokensStore().personAlive(l.holder.actor))) return acc as Record<string, unknown>
        return applyLinkPatch(acc as Record<string, unknown>, patch, dir === 'before' ? 'back' : 'forward')
      }
      if (t.type === 'rels' && value?.cut) return swapCut(acc as Record<string, unknown>, value.cut as CutPatch, dir)
      if (t.type === 'rels') return withRows(acc as Record<string, unknown>, putBackRows((acc as Record<string, unknown>).relLinks, st[dir === 'before' ? 'after' : 'before']?.relLinks, value?.relLinks))
      if (t.type === 'rekey') return rekeyRefs(acc as Record<string, unknown>, dir === 'before' ? inversePairs(t.pairs) : t.pairs)
      if (t.type === 'layer-style') return patchLayer(acc, t.layer, { style: (isObject(value) && isObject(value.style) ? value.style : {}) as LayerStyle }) as Record<string, unknown>
      if (t.type === 'layer-doc') return value ? putLayers(acc, [value as never]) : dropLayerDoc(acc, t.id)
      if (t.type === 'layer-fields') return setLayerSpatial(acc, [t.layer], Object.fromEntries(t.keys.map((k) => [k, value?.[k]])) as SpatialChange)
      if (t.type === 'table-ref') return putTableRef(acc, t.source, t.item, t.col, (value?.to ?? null) as TableRef['to'] | null)
      if (t.type === 'table-name') return putTableName(acc, t.source, t.item, (value?.name ?? null) as string | null)
      if (t.type !== 'feature') return acc as Record<string, unknown>
      const ln = st.layerName // 改名时同一步设过名称字段：一起换回（撤销 → 回到没设过，重做 → 再设上）
      const m = putRawFeature(acc, t.layer, t.id, value, t.index)
      return ln ? setLayerSpatial(m, [ln.layer], { name: ln[dir] }) : m
    }, map as unknown) as Record<string, unknown>
    try {
      if (sync.length) write((map) => swap(map, sync, which))
      const scenes = new Set(embedded.map((x) => (x.target as { scene: string }).scene))
      for (const sc of scenes) {
        const inScene = embedded.filter((x) => (x.target as { scene: string }).scene === sc)
        const back = inScene.filter((x) => x.target.type === 'token')
        const safe = guardPersons(back.map((x) => ({ scene: sc, id: (x.target as { id: string }).id, token: (x[which] ?? null) as Record<string, unknown> | null })))
        const mine = inScene.map((x) => { const i = back.indexOf(x); return i < 0 ? x : { ...x, [which]: safe[i]!.token } as DrawStep })
        await edit(sc, (scene) => mine.reduce((acc, st) => {
          if (st.target.type === 'grid') return withGridState(acc, st[which]!)
          if (st.target.type === 'floor') return withFloor(acc, st.target.level, st[which] as unknown as FloorHeight)
          if (st.target.type === 'level-below') return withLevelBelow(acc, st.target.level, ((st[which] as { below?: string[] } | null)?.below) ?? [])
          if (st.target.type === 'environment') return withEnv(acc, st.target.level, st[which] as unknown as EnvState, st.target.version)
          const t = st.target as { type: 'wall' | 'template' | 'tile' | 'pin' | 'drawing' | 'token' | 'light'; id: string; index?: number }
          const field = t.type === 'wall' ? 'walls' : t.type === 'light' ? 'lights' : t.type === 'template' ? 'regions' : t.type === 'pin' ? 'notes' : t.type === 'drawing' ? 'drawings' : t.type === 'token' ? 'tokens' : 'tiles'
          return withEmbedded(acc, field, t.id, st[which], t.type === 'tile' ? t.index : undefined)
        }, scene))
      }
    } catch (e) {
      // 同步的件已经换了：按相反的方向把这一步里的这几件换回去（不整份覆盖，别处同时发生的修改不动），这一步整个没发生
      if (sync.length) write((map) => swap(map, [...sync].reverse(), which === 'before' ? 'after' : 'before'))
      throw e
    }
  }
  /** 撤销 / 重做之后：这一步里分离过落点的话，历史和选中里写着的图层编号要跟着换（撤销换回旧的，重做换成新的）。 */
  function afterStep(r: { step: DrawStep; history: DrawHistory }, forward: boolean): { rekeyed: Array<[string, string]> } {
    const pairs = splitsOf(r.step).map(([a, b]) => (forward ? [a, b] : [b, a]) as [string, string])
    // 这一步自己不换（它里面记着新旧两个前缀）；其余的步骤换
    const own = forward ? r.history.past.at(-1)! : r.history.future.at(-1)!
    const rest: DrawHistory = forward ? { past: r.history.past.slice(0, -1), future: r.history.future } : { past: r.history.past, future: r.history.future.slice(0, -1) }
    const fixed = rewriteHistory(rest, pairs)
    drawHistory.value = forward ? { past: [...fixed.past, own], future: fixed.future } : { past: fixed.past, future: [...fixed.future, own] }
    rekeySelection(pairs)
    return { rekeyed: pairs }
  }
  /** 撤销一步（没有可撤的 = 没变化）。失败 = 抛 WriteError，历史原样不动。交回被换掉的图层编号前缀（调用方手里的键要跟着换）。 */
  /** 正在撤销 / 重做：这期间地图的变化不是新的移动。 */
  const stepping = shallowRef(false)
  async function undoDraw(): Promise<{ rekeyed: Array<[string, string]> }> {
    if (readOnly.value) throw new WriteError('readOnly', '这个窗口只能查看，不能修改')
    const r = undoStep(drawHistory.value)
    if (!r) return { rekeyed: [] }
    stepping.value = true
    try {
      try { await applyStep(r.step, 'before') } catch (e) { throw new WriteError('failed', `没能撤销，原样没动：${failMessage(e)}`) }
      drawHistory.value = r.history
    } finally { stepping.value = false }
    return afterStep(r, false)
  }
  /** 只退 / 只重做某一步改格子（资料表自己的 ↶ ↷）。那一步不在最后时单独换回去，战役的撤销记录里同时拿掉，不会两边各退一次。
   *  gone = 已经在别处退掉了；later = 这一格后来又改过，单独退会盖掉后来的改动。 */
  async function undoCell(step: DrawStep, redo = false): Promise<'done' | 'gone' | 'later'> {
    if (readOnly.value) throw new WriteError('readOnly', '这个窗口只能查看，不能修改')
    const t = step.target, h = drawHistory.value
    if ((t.type !== 'feature' && t.type !== 'table-name') || (redo ? !h.future.includes(step) && h.past.includes(step) : !h.past.includes(step))) return 'gone'
    // 现在的样子要还是这一步留下的那样（换过别的就不单独退）
    const now = t.type === 'feature' ? rawFeature(raw.value, t.layer, t.id) ?? null : { name: src.sources.value.find((x) => x.id === t.source)?.view[t.item]?.name ?? null }
    if (JSON.stringify(now) !== JSON.stringify((redo ? step.before : step.after) ?? null)) return 'later'
    if (redo ? h.future.at(-1) === step : h.past.at(-1) === step) { if (redo) await redoDraw(); else await undoDraw(); return 'done' }
    await applyStep(step, redo ? 'after' : 'before')
    drawHistory.value = redo ? { past: [...h.past, step], future: h.future.filter((x) => x !== step) } : { past: h.past.filter((x) => x !== step), future: h.future }
    return 'done'
  }
  async function redoDraw(): Promise<{ rekeyed: Array<[string, string]> }> {
    if (readOnly.value) throw new WriteError('readOnly', '这个窗口只能查看，不能修改')
    const r = redoStep(drawHistory.value)
    if (!r) return { rekeyed: [] }
    stepping.value = true
    try {
      try { await applyStep(r.step, 'after') } catch (e) { throw new WriteError('failed', `没能重做，原样没动：${failMessage(e)}`) }
      drawHistory.value = r.history
    } finally { stepping.value = false }
    return afterStep(r, true)
  }
  /** 有网格时把点吸到格心（队伍原地展开按格排，UNIT 1 留的接线）。 */
  const toCell = (p: { x: number; y: number }) => (gridOn.value ? snapToGrid(gridOn.value, p, 'center') : p)

  // ───────── 笔记库（UNIT 7，执行文档 P8-U7_笔记关联 §1；动作在 stores/map-notes.ts） ─────────
  async function kernelJournal(data: Record<string, unknown>): Promise<Record<string, unknown>> {
    return pause(async () => (await (await kernelSession()).session.call('mapJournal', { kind: 'clean', data })) as Record<string, unknown>)
  }
  const transfers = useMapTransfers({ raw, write, space, readOnly })
  // 当前战役的来源上下文（跨包身份：导出盖章 / 导入恢复）：只读数据库，不补编号、不写库
  const lineage = shallowRef<Lineage | null>(null)
  async function refreshLineage(): Promise<Lineage | null> {
    const ws = campaign.workspace
    try { lineage.value = readLineage((await app.svc().db.saves.toArray()).map(readSave), ws) } catch (e) { console.warn('[trpg-assistant] 读战役来源上下文失败，跨包身份不盖章、不恢复', e); lineage.value = null }
    return lineage.value
  }
  watch([() => campaign.workspace?.ownerKey, () => campaign.workspace?.currentSaveId, () => campaign.workspace?.campaignId], () => { void refreshLineage() }, { immediate: true })
  const overlay = useMapOverlay({ raw, composition, write, writeStored, stored: () => stored.value ?? {}, lineage: () => lineage.value, freshLineage: refreshLineage, names: () => peopleNames(campaign.workspace?.data?.kernel) })
  /** 断链为什么连不上（关联、正文、提示条同一句）。 */
  const findExt = computed(() => localIndex((isObject(raw.value) ? raw.value : {}) as Record<string, unknown>, lineage.value, peopleNames(campaign.workspace?.data?.kernel)))
  const whyAway = (ext: string): string => extWhy(ext, findExt.value, lineage.value)
  const shelf = useMapShelf({ kernelFolder, kernel, readOnly: () => readOnly.value, order: () => libraryOrder.value })
  const shelfSave = useMapShelfSave({ raw: () => raw.value, lineage: refreshLineage, kernel: () => campaign.workspace?.data?.kernel, shelfScenes: () => shelf.shelfView.value.scenes, shelfAtlasOf: shelf.shelfAtlasOf, shelfAtlases: () => shelf.shelfAtlases.value, shelfFolders: () => shelf.shelfView.value.folders.filter((f) => f.type === 'Scene'), shelfAddFolders: (f) => shelf.shelfAddFolders(f), shelfDropFolders: (ids) => shelf.shelfDropFolders(ids), shelfCreateAtlas: (n) => shelf.shelfCreateAtlas(n), shelfRemoveAtlas: (id, moveTo) => shelf.shelfRemoveAtlas(id, moveTo), shelfRemoveFolder: (id, how) => shelf.shelfRemoveFolder(id, how), shelfFolderMaps: (id) => folderContents(shelf.shelfView.value, id).scenes.map((s) => s._id) })
  const missingApi = useMapMissing({ composition, space, stored: () => stored.value ?? {}, patchCount: overlay.patchCount })
  /** 缺少原版的图在树里排在哪（P8-3 B1，驾驶员 12-16）：本战役改过它的集 / 上级就放回去；atlas = undefined = 不知道原来在哪个集。 */
  /** 这张图的 [新版] 要不要显示：有新版、且没点过「不再提醒这一版」。 */
  // 底本目录（版本号、有没有新版）跟着引用变化重读
  watch(() => refsOf(stored.value).map((r) => r.version).join('|'), () => { void lib.refreshBases().catch((e: unknown) => console.error('[trpg-assistant] 读地图库目录失败', e)) }, { immediate: true })
  // 旧存档里「书架引用 + 补丁」的图：开战役 / 读档后在后台转成本战役自己的独立图（P8-3 3A，设计 §5.4 M7）：静默、不弹窗、不挂横幅。
  // 版本读得到的整份变独立（修改带着），转完存档里不再有这些引用，再开不重复；缺底本的原样留着引用和补丁（不丢修改），行前 [!] 走 M7。只读窗口不写。
  let detaching = false
  watch(() => (space.value === 'campaign' && stored.value !== undefined ? `${ownerKey.value}|${refsOf(stored.value).map((r) => r.version).join('|')}` : ''), (key) => {
    if (!key || detaching || readOnly.value || !refsOf(stored.value).length) return
    detaching = true
    void overlay.detachFromShelf()
      .catch((e: unknown) => console.error('[trpg-assistant] 旧存档的书架引用转独立图没成功（图保持原样）', e))
      .finally(() => { detaching = false })
  }, { immediate: true })
  /** 能挂笔记、能连关联的全部图层：图上的加上资料表。 */
  const heldLayers = computed(() => [...allLayers.value, ...tableLayers.value])
  const tableApi = useMapTables({ app, raw, sources, everyLayer: computed(() => [...layerRead.value.layers, ...sourceLayerViews.value]), limited: () => local.value?.sight === 'limited', readOnly, write, remember: (step) => rememberStep(step) })
  /** 笔记出自哪本书（整本导入时记下的）。 */
  const noteBooksNow = computed(() => noteBooks(src.sources.value))
  /** 战役里有图的书。 */
  const booksHere = computed(() => scenes.value.reduce<Book[]>((out, s) => { const b = bookOfScene(s); return b && !out.some((x) => sameBook(x, b)) ? [...out, b] : out }, []))
  const corpusDeps = { lib: () => app.svc().backend.library.service, kernel: kernelSession, files: () => app.svc().backend.library.files }
  /** 整本书的正文放进笔记：这本书的图钉都读进来，再一次写。 */
  async function putBook(book: BookImport, opts: { newScenes: ReadonlySet<string>; overwritten?: ReadonlySet<string>; source: string; signal?: AbortSignal }): Promise<{ notes: number; problems: string[] }> {
    return noteApi.putBook(book.cut, { full: book.full, pins: await bookApi.pinsOf(book, opts.newScenes), maps: bookApi.mapsIn(opts.newScenes, book), ...opts })
  }
  const bookApi = useMapBook({
    corpus: corpusDeps, view, scenes, layers: src.sourceLayerViews, byId, ensureSources, edit,
    snapshot: () => structuredClone(stored.value), restore: (m) => putStored(edited?.length ? keeping((m ?? {}) as Record<string, unknown>, 'stored') : m), watchEdits, pause, // 退回只退自己写的
    notesDue: (cut, opts) => noteApi.bookDue(cut, opts), importApi: () => importApi,
  })
  /** 导入前记一笔：导完给一个整体撤销；之后又改过别的就不整体撤。 */
  function beforeImport(): ((message: string, actions?: ToastAction[]) => void) & { rollback: () => void } {
    const before = structuredClone(stored.value), rollback = (): void => putStored(before), toast = useToastStore() // 提示框开头就取：等收尾时当前 pinia 可能已经换了
    return Object.assign((message: string, actions?: ToastAction[]) => {
      // 整块都比：撤销是整块换回去，资料、关联、队伍后来动过也不能盖掉
      const sign = (): string => JSON.stringify(stored.value ?? {})
      const after = sign()
      toast.push('undo', message, { ...(actions ? { actions } : {}), undo: () => {
        if (sign() !== after) { toast.info('导入之后又有新的修改了，不能整个撤销'); return }
        try { rollback() } catch (e) { toast.error(`撤销没成功：${failMessage(e)}`) }
      } })
    }, { rollback })
  }
  /** 导进来的资料表各放一篇同名笔记，里面就是那张表，挂在它跟着的那张图下面；没有图的放「我的文件夹」最外层。 */
  async function addTableNotes(list: ReadonlyArray<{ name: string; scene: string | null; source: string; item: string }>): Promise<void> {
    for (const t of list) await noteApi.createNote({ name: t.name, ...(t.scene ? { holder: { kind: 'scene', scene: t.scene } } : { top: true }), entries: [{ type: 'trpgTable', source: t.source, item: t.item }] })
  }
  const origins = useMapOrigins({ app, sources, attachedRows: tableApi.attachedRows })
  const noteApi = useMapNotes({ raw, readOnly, allLayers: heldLayers, scenes, write, edit, kernelFolder, kernelJournal, storeBytes: (b, t) => app.svc().assets.storeBytes(b, t), sight: () => sightOf(campaign.owner?.ownerKey ?? null), context: writeContext, origins: () => origins.originList.value, originPlaces: () => origins.originPlaces.value, hiddenPlaces: () => tableApi.hiddenPlaces.value })
  const importApi = useMapImport({
    svc: () => app.svc().mapContent, bytes: async (f) => { const b = await fileStoreOf(app.svc().db).get(f.hash); if (!b) throw new Error(`资产库里找不到原始文件「${f.path}」`); return b.bytes },
    byId, view, createAtlas, createFolder, create, addLevel, setLevelImage, setLevelGeoref, renameLevel, importScenes, importJournal: (t, from, to) => noteApi.importJournal(t, from, to), putBook, tableNotes: addTableNotes, write, ensureSources, judgeLater, open,
    recordsOn: (scene) => src.sources.value.filter((s) => s.reader === 'records' && s.uses.some((u) => u.scene === scene)).flatMap((s) => { const l = src.loadedSources.value.get(s.id); return l ? [l] : [] }),
    lookAt: (id, levelId) => { if (local.value) local.value.levels[id] = levelId },
    snapshot: () => structuredClone(stored.value), restore: (m) => putStored(m as Record<string, unknown> | undefined), gap, pause, keeping: (m) => (edited?.length ? keeping((m ?? {}) as Record<string, unknown>, 'stored') : m),
    discard: async (hashes) => { await deleteUnreferencedBlobs(app.svc().db, hashes, { pendingToo: true }) }, settle: (hashes) => settlePending(app.svc().db, hashes), setPlayerImage, addLevelVersion, setLevelVersionImage, setLevelVersionPlayer, storeBytes: (b, m) => app.svc().assets.storeBytes(b, m),
    library: libraryMapAccess(corpusDeps),
  })
  const fileApi = useMapFiles({
    raw, readOnly, write, settle: settleScenes, addLevel: (id) => addLevel(id), renameLevel, removeLevel, sceneOrThrow, setLevelGeoref, setSceneFrame, partyOn: (scene, level) => { const p = party.value; return !!p?.point && p.scene === scene && (!p.level || p.level === level) }, ensureSources, importApi,
    svc: () => app.svc().mapContent, loadedSources: () => src.loadedSources.value, sources: () => src.sources.value, allLayers, sourcePage: src.sourcePage, openCatalog: src.openCatalog, dataExtent: src.dataExtent,
    setSpatial: (ids, change) => setSpatial(ids, change), preview: alignPreview, guide,
    rekeyLocal, assetBytes: (asset) => app.svc().assets.bytes(asset),
  })
  const crossApi = useMapCross({
    raw, readOnly, write, addCopies: overlay.addCopies, copiesAgain: overlay.copiesAgain, awaySaid: overlay.awaySaid,
    corpusState: async (set, prop, corpus) => (await corpusMaps(app.svc().backend.library.service, set, prop, corpus)).state,
  })
  const relEnv = relEnvOf(() => raw.value)
  const relApi = useMapRelations({ raw, readOnly, allLayers: heldLayers, scenes, write, env: relEnv, context: writeContext })
  const placeApi = useMapPlaces({ byId, featureAt: (k) => featureAt(k), pointOn, regionsOn, ensureSources })
  watch(ownerKey, () => placeApi.dropAreas())
  /** 跳到一个要素（笔记、关联、搜索结果）。新来源里还没读出的：先按编号取出来再跳（取不到用提示报，不静默）。 */
  function goToFeature(key: string, from?: 'pane'): void {
    const cut = key.lastIndexOf('/'), old = cut > 0 ? objectRef({ kind: 'feature', layer: key.slice(0, cut), feature: key.slice(cut + 1) }) : null
    if (old?.kind === 'embedded') { // 旧内嵌数据层的键：去它现在的场景物件
      const o = old as { scene: string; field: string; id: string }
      if (!openSceneObject(o.field, o.id, o.scene, from)) throw new Error('这个东西已经不在图上了')
      return
    }
    const h = noteApi.featureAnywhere(key)
    if (!h && parseSourceLayerId(key.slice(0, Math.max(0, key.indexOf('/'))))) { // 来源子层没读出的要素：先按编号取
      void src.ensureFeature(key).then(() => { if (noteApi.featureAnywhere(key)) goToFeature(key, from); else useToastStore().push('error', '这个东西已经不在图上了') }, (e: unknown) => useToastStore().push('error', `没能打开：${e instanceof Error ? e.message : String(e)}`))
        .catch((e: unknown) => useToastStore().push('error', `没能打开：${e instanceof Error ? e.message : String(e)}`))
      return
    }
    if (!h) throw new Error('这个东西已经不在图上了')
    if (isTableLayer(h.layer.id)) throw new Error('这是资料表里的一行，没有画在图上')
    goTo(h.layer.scene, selectKindOf(h.layer), key, h.feature.levels?.length ? h.feature.levels : h.layer.level ? [h.layer.level] : [], from)
  }
  /** 打开那张图（正在画的没收完就先问），选中它。only = 它写明只在哪几层楼：现在这层看得见就不换，看不见换到其中第一层；空 = 每层都有。from = 在右栏里点过去的，只有同一张图才算。 */
  function goTo(scene: string, kind: string, id: string, only: readonly string[], from?: 'pane'): void {
    const there = current.value?._id === scene
    if (!there) { if (!gated(() => goTo(scene, kind, id, only, from), 'scene')) return; open(scene) }
    if (current.value?._id !== scene) return
    const on = only.filter((x) => levels.value.some((l) => l._id === x))
    select(kind, id, there ? from : undefined, on.length && !on.includes(level.value?._id ?? '') ? on[0]! : null)
  }
  /** 一个图层在哪张图上：没读进来的也认得；认不出 = null。 */
  const layerScenes = computed(() => layerSceneResolver(raw.value as Record<string, unknown>))
  const sceneOfLayer = (layer: string): string | null => layerScenes.value(layer)

  // 库里的地图（P8-2，给 P8-4 的资料包地图列表、阅读器、导入工作台共用；只查目录，不取图、不写存档）
  const libSvc = () => app.svc().backend.library.service
  const libraryMaps = {
    /** 一套资料里已安装的书 / 冒险各自的地图目录（每本各报状态）。 */
    librarySetMaps: (set: string) => setMaps(libSvc(), set),
    /** 一本书 / 冒险的地图目录。 */
    libraryCorpusMaps: (set: string, prop: CorpusProp, corpus: string) => corpusMaps(libSvc(), set, prop, corpus),
    /** 某一章里的地图（阅读器定位当前图）。 */
    libraryChapterMaps: (set: string, prop: CorpusProp, corpus: string, chapter: number) => chapterMaps(libSvc(), set, prop, corpus, chapter),
    /** 区块编号回正文（图钉 / 区块跳到章节和小标题）。 */
    libraryAreas: (set: string, prop: CorpusProp, corpus: string, areas: string[]) => areasInCorpus(libSvc(), set, prop, corpus, areas),
    /**
     * 库里这张图已经在哪用了：按存档里实际记着的身份（场景 flags 的 libraryMap：资料、本、作者编号）查，不按图片哈希猜。
     * 只查本机现在能读到的：当前空间（战役 / 地图库草稿）的地图 + 书架上已读进内存的版本；其余战役不扫描（返回里说明范围）。
     */
    /** 身份照 library/map-identity.ts：主图看场景标记的 map，并进主图的玩家版看 players。 */
    libraryMapUses: async (ref: { set: string; prop: CorpusProp; corpus: string; map: string }) => {
      const same = (s: { flags?: Record<string, unknown> } | undefined): boolean => !!libraryFlagHas((s?.flags?.[MAP_FLAG] as { libraryMap?: unknown } | undefined)?.libraryMap, ref)
      const here = scenes.value.filter((s) => same(s as { flags?: Record<string, unknown> })).map((s) => ({ where: space.value === 'library' ? 'library-draft' as const : 'campaign' as const, scene: s._id, name: s.name }))
      const shelf = lib.bases.flatMap((b) => b.versions.flatMap((v) => { const d = lib.lookup(v); return d && same(d.scene as { flags?: Record<string, unknown> }) ? [{ where: 'shelf' as const, map: b.map, version: v, name: b.name }] : [] }))
      return { uses: [...here, ...shelf], scope: '当前空间的地图、书架上已读进来的版本（别的战役存档不扫描）' }
    },
    /** 原图预览（P8-4 资料包地图列表 / 阅读器用）：和正式打开同一份链接底图缓存，用了才取。 */
    libraryMapImage: (m: Pick<LibraryMap, 'urls'>, opts: { offline?: boolean } = {}) => {
      const content = app.svc().mapContent
      if (!content) throw new Error('这个环境没有地图读取服务')
      return content.linkedImage(m.urls, opts.offline ? { offline: true } : {})
    },
    /**
     * 一张库里的图现在怎么样（各项分开报，不拿「已下载」推断别的）：定义读不读得出（本没装 / 没解析 / 没有这张）、
     * 原图在不在本机缓存（离线能不能显示；不联网判断）、用在哪了（libraryMapUses）。
     */
    libraryMapStatus: async (ref: { set: string; prop: CorpusProp; corpus: string; map: string }) => {
      const dir = await corpusMaps(libSvc(), ref.set, ref.prop, ref.corpus)
      const m = dir.maps.find((x) => x.ref.map === ref.map) ?? null
      const content = app.svc().mapContent
      const cached = m?.urls[0] && content ? await content.linkedCached(m.urls[0]) : false
      const uses = await libraryMaps.libraryMapUses(ref)
      return { definition: dir.state === 'ok' ? (m ? 'ok' as const : 'no-such-map' as const) : dir.state, message: 'message' in dir ? dir.message : null, map: m, imageCached: cached, uses: uses.uses, usesScope: uses.scope }
    },
    /** 库里这些图走统一导入（analyzeFrom 的资料库位置）。 */
    libraryLocation: (set: string, prop: CorpusProp, corpus: string, maps?: string[]) => ({ kind: 'library' as const, pack: set, ref: corpusRef(prop, corpus, maps) }),
  }

  /**
   * 一层楼底图（或玩家版）实际要显示的图（P8-2：链接底图用的时候才取、取到缓存，P8-4/5 界面接它）：
   *   图片表里的原件 = asset（原件在本机）；网址 = 按候选地址取（库里来的图带着库登记的全部候选地址），见 MapContentService.linkedImage；
   *   没有底图 = none。不改存档。
   */
  async function levelImage(sceneId: string, levelId: string, opts: { player?: boolean; offline?: boolean; version?: string } = {}) {
    const s = byId.value.get(sceneId)
    if (!s) throw new Error('找不到这张图或这一层')
    return levelImageOf(s, levelId, opts)
  }
  /** 同上，直接给场景文档（地图库里的图、地图包里的图也能取，不要求在本战役里）。 */
  async function levelImageOf(s: SceneData, levelId: string, opts: { player?: boolean; offline?: boolean; version?: string } = {}) {
    const l = levelsOf(s).find((x) => x._id === levelId)
    if (!l) throw new Error('找不到这张图或这一层')
    const ver = opts.version ? versionsOf(l).find((v) => v.id === opts.version) : undefined // 指定版本 = 那个版本的图（设置页缩略图用）
    const src = ver ? (opts.player ? ver.player : ver.src) : opts.player ? shownPlayerOf(l) : shownBackgroundOf(l) // 有层级版本 = 当前版本的图
    if (!src) return { state: 'none' as const }
    if (!/^https?:/i.test(src)) return { state: 'asset' as const, src }
    const lib = (s.flags?.[MAP_FLAG] as { libraryMap?: { urls?: unknown } } | undefined)?.libraryMap
    const more = lib && Array.isArray(lib.urls) && (ver ? ver.first : currentVersionOf(l)?.first ?? true) ? lib.urls.filter((u): u is string => typeof u === 'string' && u !== src) : []
    const content = app.svc().mapContent
    if (!content) throw new Error('这个环境没有地图读取服务')
    return content.linkedImage([src, ...(opts.player ? [] : more)], opts.offline ? { offline: true } : {})
  }

  /**
   * 搜要素（P8-3 A1 加地图集范围）：scene = 只搜这张图；atlas = 只搜这个地图集里的图；都不给 = 全部地图。
   * 地图集归属按 atlasOf 算（和左栏地图树同一套），读取与匹配仍由来源层 searchFeatures 做。
   */
  function searchFeatures(text: string, opts: { scene?: string | null; atlas?: string | null; limit?: number } = {}) {
    const only = opts.atlas ? scenes.value.filter((s) => atlasOf(s) === opts.atlas).map((s) => s._id) : null
    const wanted = opts.scene ? scenes.value.filter((s) => s._id === opts.scene) : only ? scenes.value.filter((s) => only.includes(s._id)) : scenes.value
    const ready = fogGate.value?.prepare(wanted.map((s) => s._id)) ?? Promise.resolve()
    return ready.then(() => src.searchFeatures(text, { scene: opts.scene ?? null, scenes: only, limit: opts.limit, keep: knownFeature })).then((hits) => onePerArea([...hits.filter((h) => !isLegacy({ id: h.layer })), ...searchObjects(text, wanted)], (h) => h.scene).slice(0, opts.limit ?? Number.POSITIVE_INFINITY))
  }

  const tileOrigin = useMapTileOrigin({ sources, loaded: () => src.loadedSources.value, svc: () => app.svc().mapContent })
  const batchApi = useMapBatch({
    readOnly, current, level, scenes, base, allLayers, featureItems, raw, relEnv, featureAt, tileOf, deleteTiles, commitMany, batchStep, write, rememberStep, clearSelection, select, selected, open, openLevel, guide,
    limited: () => local.value?.sight === 'limited', undoMark, assetNameOf: tileOrigin.assetNameOf,
    setGuide: (g) => { guide.value = g },
    afterCopy: ({ keys, label, origin, count, mark: copyMark }) => {
      void nextTick(() => {
        const items = keys.map((id) => ({ kind: 'feature' as const, id }))
        if (keys.length === 1) { const h = featureAt(keys[0]!); if (h) select(selectKindOf(h.layer), keys[0]!) } else batchApi.setMulti(items)
      })
      undoToast(`已复制 ${count} 个到${label}`, copyMark, { actions: [{ label: '回原图', run: () => { open(origin.scene); if (origin.level) openLevel(origin.level) } }] })
    },
  })
  // 复制到其他地图进行中：切图、点空白这类清选择的动作不动这一批（取消 / 完成时由复制自己放回或换成新对象）
  multiHook = () => { if (!batchApi.copyFlow.value) batchApi.clearMulti() }

  return {
    ...batchApi, ...tileOrigin,
    ...libraryMaps, levelImage, levelImageOf,
    ...transfers, ...useMapExport({ raw, space, lineage: () => (space.value === 'campaign' ? refreshLineage() : Promise.resolve(undefined)), kernel: () => campaign.workspace?.data?.kernel }), whyAway, space, inCampaign, composition, ...overlay, ...missingApi, ...shelf, kernelKey, editorState, editorPending, warmEditor,
    fogDefault, fogNow, setFogFlags, forgetDoors, knownAt, fogGate, onExploredStep, rememberExplored, setExploredRef, grid, gridOn, setGrid, setEnvironment, setFloorHeight, setLevelBelow, writeRegions, seenObjects, unseen, sensed, inDark, measureRule, flushGrid, gridDirty, discardGrid, toolGate, gridShown, setGridShown, walls, templates, drawHistory, clearDrawHistory, undoMark, mergeSteps, joinSteps, undoToast, setIconRule, setAsRegions, drawFeature, editFeatureProps, setFeatureIcon, editCell, addTile, editTiles, deleteTiles, writeTokens, tileOf, editedParts, restoreParts, resetCell, deleteCell, editedCells, rasterInfo, reshapeFeature, featureMoved, restoreFeatureAt, deleteFeatureAt, addWall, editWall, applyWallBatch, applySceneBatch, canvasWanted, blankPlane, asWritten: flatten, addTemplate, editTemplate, duplicateTemplate, clearTemplates, deleteObject, editSceneDoc, undoDraw, redoDraw, stepping, undoCell, toCell,
    members, subjects, focused, onMap, sceneScale, nearby, nearbyVisible, radius, radiusSaved, radiusPreview, adjusting, ringVisible, fadeRing, chain, chainFor,
    choose, setRadius, moveToFeature, 
    mapView: view, scenes, problems, tree, flat, current, levels, level, breadcrumb, subtree, searchItems, party, partyScene, partyLevel, partyAtlas, partyMarker, focus, local, readOnly, PARTY,
    atlasList, atlasListManual, atlasId, atlas, atlasScenes, loose, hasAny, atlasOf, atlasName, flatIn,
    open, loadAtlas, openLevel, setSight, create, setLevelGeoref, rename, setParent, setLevelImage, setPlayerImage, addLevelVersion, renameLevelVersion, setLevelVersionImage, setLevelVersionPlayer, switchLevelVersion, removeLevelVersion, versionLoss, swapBaseAndPlayer, assignPlayerFromLevel, assignPlayerBlocker, assignPlayerImpact, swapPlayerBlocker, mergeFloorBlocker, mergeFloorImpact, mergeFloorAsVersion, addLevel, renameLevel, removeLevel, orderLevels, moveLevelTo, splitLevel, mergeMap,
    adoptMissingAsBlank, readMapPackage, placeMapPackage, packageAgain, placeAll, discardFresh, settleFresh, docsContent, deleteImpact, remove, shelfSave, settlePeople, shelfImport, beginShelfImport, endShelfImport, placeParty, dragParty, dragTeamToken, partyStyle, partyPin, clearParty, writeParty, locateParty, focusOn, search, canSetParent: canParent,
    ui, selected, select, clearSelection, sceneTiles, pickSceneTile, sceneTilesAtPoint, overlapCard, closeOverlap, svgIndex, sceneMissing, detailHistory, paneTop, areasAround, goTo, sceneOfLayer, previousDetail, placeBlocker, startPicking, stopPicking, pickHint, pickRequest: request, acceptPick,
    createAtlas, editAtlas, orderAtlases, moveToAtlas, placeAcross, tracked, atlasDeleteImpact, removeAtlas, moveMapFolder, removeMapFolder, setAtlasOrder, setSceneOrder, sceneOrder, campaignOrder, libraryOrder, placeScene, stepScene, placeAtlas, stepAtlas, levelMoveImpactOf, splitImpactOf, mergeMapImpactOf, mergeMapBlockerOf, nameTakenUnder,
    noteBooks: noteBooksNow, booksHere, placeBook: bookApi.placeBook, bookAgain: bookApi.bookAgain, beforeImport, ...noteApi, saidColumns: origins.saidColumns, originsSettled: origins.originsSettled, originUrlsOf: origins.originUrlsOf, wikiSources: origins.wikiSources, setSourceWikiBase: src.setSourceWikiBase, packExtrasOf: src.packExtrasOf, packRecords: src.packRecords, ...relApi, ...importApi, ...placeApi, goToFeature, regionsOn, pointOn, sceneObjects, thingsOf, thingState, objectRef, legacyRefs, facesOf, sceneObject, openSceneObject, openThing, pickedThing, objectItems, paneOf, wantedScenes: wanted, mapSources: sources, sourceErrors, ensureSources, rebuildSource, sourceFiles, setSpatial, setLayerFields, setLayerCoords,
    attachFiles: fileApi.attachFiles, basePartsOn: fileApi.basePartsOn, basePicks: fileApi.basePicks, pickBase: fileApi.pickBase, svgObjectOf, svgHidden, serviceTile: src.serviceTile, setBaseItem: fileApi.setBaseItem, fileBlocker: fileApi.blockerOf, fileRowKind: fileApi.rowKindOfKey, putFileTo: fileApi.putTo, removeFileBlocker: fileApi.removeBlockerOf, fileFacts: fileApi.factsOf, crossList: crossApi.list, crossRead: crossApi.read, crossCheck: crossApi.check, checkPackage: crossApi.checkPackage, crossCopy: crossApi.copyIn, crossAgain: crossApi.again, crossRuleName: crossApi.ruleName, removeFileFrom: fileApi.removeFrom, deleteFileFrom: fileApi.deleteFrom, deleteTable: fileApi.deleteTable, prepareReplace: fileApi.prepareReplace, commitReplace: fileApi.commitReplace, commitAlso: fileApi.commitAlso, cancelReplace: fileApi.cancelReplace, alignPreview, guide, setAlignPreview: fileApi.setAlignPreview, alignInfo: fileApi.alignInfo, alignResult: fileApi.alignResult, applyAlign: fileApi.applyAlign, applyPixel: fileApi.applyPixel, clearAlign: fileApi.clearAlign, alignDataExtent: fileApi.dataExtentOf, placeText: fileApi.placeTextOf, basesOn: fileApi.basesOn, repairPlan: fileApi.repairPlan, applyRepair: fileApi.applyRepair, reorderBases: fileApi.reorderBases, splitBase: fileApi.splitBase, joinBase: fileApi.joinBase, adoptAsBase: fileApi.adoptAsBase,
    setLevelGeorefByRanges, setLevelGeorefByPoints, dataExtent: src.dataExtent, sourcePage: src.sourcePage, layerInfo: (layerId: string) => { const l = allLayers.value.find((x) => x.id === layerId); return l ? src.layerInfo(l) : null }, sourceObject: src.sourceObject, nativeGeometry: src.nativeGeometry, rasterWindow: src.rasterWindow, sourceItems: (id: string) => src.loadedSources.value.get(id)?.items ?? null, rasterBandInfo: src.rasterBandInfo, rasterRenderTile: src.rasterRenderTile, rasterRefOf: src.rasterRefOf, serviceTiles: src.serviceTiles, searchFeatures, ensureFeature: src.ensureFeature, retryFeature: src.retryFeature,  removedLayers: src.removedLayers, restoreLayer: src.restoreLayer, purgeLayer: src.purgeLayer, mapContent: src.catalog, openMapContent: src.openCatalog, versionContent: (v: string) => { const d = lib.lookup(v); return d ? src.versionCatalog(v, d) : null }, openVersionContent: async (v: string) => { await lib.ensure([v]); const d = lib.lookup(v); if (d) await src.openVersionCatalog(v, d) },
    wholeMap: raw, deletionLoss, tableLayers, ...tableApi, dragPreview, liveChain, featureNotes, allLayers, sceneLayers, base, layerDraw, mismatchScenes, mismatchLevels, scenesOf, rowFacts, mapContents: src.catalogs, viewBounds, hiddenKeys, setHidden, resetHidden, behindKeys, setBehind, isBehind, pickItems, setNearbyView, cellPx, renameFeature, drawable, featureItems, featureAt, featurePoint, featureAreas, layerExport, addLayers, setFeatures, removeFeatures, removeLayer, editLayer, importScenes, setSceneView, setSceneSource, importProgress,
  }
})
