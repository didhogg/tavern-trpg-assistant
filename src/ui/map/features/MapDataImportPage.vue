<script setup lang="ts">
// 导入 / 管理地图数据（UNIT 3，执行文档 §5；驾驶员 12-12）：
//   放进已有的图（into）：上面列这张图现有的数据层（删 / 导出），下面选文件导入新数据；底图不动（换底图在「地图设置与底图」）。
//   新建地图（into = null）：包里解析出来的底图可以换一张，或者不要（只要数据：画布显示 [导入底图]，数据只在左栏列出）。
// 认文件、读包、读 GIS 都是现成读取器（core/map/data-import.ts → tavern-map 原样模块）；转成合同是 core/map/feature-import.ts；这里只收选择、交给 store。
import MapOwnerChoice from '../library/MapOwnerChoice.vue'
import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useModalStore } from '../../../stores/modal'
import { useToastStore } from '../../../stores/toast'
import { DEFAULT_ATLAS_NAME, levelsOf } from '../../../core/map/data'
import { baseOf, baseLabel, drawState } from '../../../core/map/base'
import { analyzeFiles, DATA_ACCEPT, KNOWN_FORMATS, type DataAnalysis } from '../../../core/map/data-import'
import { defaultAlign, gisDrafts, packageToMap, planTable, scaleDraft, type AlignMode, type AlignTarget, type LayerDraft, type TableLayerPlan } from '../../../core/map/feature-import'
import { removePreviewImage, useLocalImage } from '../../../core/map/tavern-map/layer-source'
import { afterGisImport, layerIdsOn } from './data-import-after'
import { archiveSize, archiveToPackage } from '../../../core/map/tile-archives'
import { LAYER_KINDS, SOURCE_FEATURE, kindLabel, type LayerFields, type LayerKind } from '../../../core/map/layers'
import SelectField from '../../kit/SelectField.vue'
import Segmented from '../../kit/Segmented.vue'
import Checkbox from '../../kit/Checkbox.vue'
import Icon from '../../kit/Icon.vue'
import { reportError } from '../actions'
import { systemNotes } from '../notes/registry'
import { confirmDeleteLayer, exportLayer } from './actions'

const props = defineProps<{ owner?:'branch'|'library'|'shelf'; policy?:'merge'|'new'; newAtlas?:string; into: string | null; files: File[] | null; atlas: string | null; parent: string | null }>()
const map = useMapStore()
const modal = useModalStore()
const toast = useToastStore()
/** 新建 / 导入的图导入方式（P8-L1：本战役空间才问；默认仅本分支）。 */
const owner = ref<'library' | 'branch' | 'shelf'>(props.owner??'branch')
const askOwner = computed(() => owner.value !== 'shelf' && map.space === 'campaign' && mode.value === 'new')
const ownerChoice = computed({ get: () => (owner.value === 'library' ? 'library' : 'branch'), set: (v: 'library' | 'branch') => { owner.value = v } })
/** 定好归属后的提示（补充第 7 条：撤销只撤本战役这一步）。 */
const ownedNote = () => (map.space === 'library' || owner.value === 'shelf' ? '，已存入地图库书架' : owner.value === 'library' ? '。已存入地图库书架，撤销只撤本战役这一步，不会删书架上的地图' : '（仅保存在当前战役）')
const TOP = '__top__'
const NEW_ATLAS = '__new__'

const scene = computed(() => (props.into ? map.scenes.find((s) => s._id === props.into) ?? null : null))
const allExisting = computed(() => (scene.value ? map.allLayers.filter((l) => l.scene === scene.value!._id) : []))
// 空图层（例：没画过东西的「手画」）默认收起，点「显示空图层」才列出来（还能删）
const showEmpty = ref(false)
const emptyCount = computed(() => allExisting.value.filter((l) => !l.features.length).length)
const existing = computed(() => (showEmpty.value ? allExisting.value : allExisting.value.filter((l) => l.features.length)))
/** 图层名和类别名一样时（地点 / 区块 / 道路）不再重复类别名。 */
// BUG-6：名字里已经有类别字（「地点」「手画 · 地点」）就只写数量，不再重复类别前缀
const layerMeta = (l: { name: string; kind?: LayerKind; count?: number | null; pending?: boolean; features: unknown[] }) => (l.name.includes((l.kind ? kindLabel(l.kind) : SOURCE_FEATURE.label)) ? `${l.count ?? (l.pending ? '—' : l.features.length)} 项` : `${(l.kind ? kindLabel(l.kind) : SOURCE_FEATURE.label)} · ${l.count ?? (l.pending ? '—' : l.features.length)} 项`)
const levels = computed(() => (scene.value ? levelsOf(scene.value) : []))
/** 放进已有图时：数据对哪一层楼（第一层有底图的那层）的底图。 */
const targetBase = computed(() => { const lv = levels.value.find((l) => baseOf(l).kind !== 'none') ?? levels.value[0] ?? null; return baseOf(lv) })
/** 这一层数据在这张图哪层楼上对不上底图（对不上 = 原因）。 */
function layerBad(layerLevel: string | undefined, space: 'px' | 'lnglat'): string | null {
  for (const lv of levels.value) {
    if (layerLevel && lv._id !== layerLevel) continue
    const d = drawState(baseOf(lv), { space })
    if (d.state === 'mismatch') return d.reason
  }
  return null
}

// ───── 选文件 / 读 ─────
const fileInput = ref<HTMLInputElement | null>(null)
const folderInput = ref<HTMLInputElement | null>(null)
const imageInput = ref<HTMLInputElement | null>(null)
const over = ref(false)
const reading = ref(false)
const error = ref<string | null>(null)
const progress = ref<string | null>(null)
const result = shallowRef<DataAnalysis | null>(null)
const fileLabel = ref('')
async function pick(list: File[]): Promise<void> {
  if (!list.length) return
  error.value = null; result.value = null; reading.value = true
  fileLabel.value = list.length === 1 ? list[0]!.name : `${list.length} 个文件`
  try {
    result.value = await analyzeFiles(list, (e) => { progress.value = e.total ? `${e.step} ${e.done ?? 0}/${e.total}` : e.step })
    setup()
  } catch (e) {
    error.value = e instanceof Error ? e.message : String(e)
  } finally { reading.value = false; progress.value = null }
}
const onPick = (e: Event) => void pick([...((e.target as HTMLInputElement).files ?? [])])
const onDrop = (e: DragEvent) => { over.value = false; void pick([...(e.dataTransfer?.files ?? [])]) }
if (props.files?.length) void pick(props.files)

// ───── 包 ─────
const pkgPreview = computed(() => (result.value?.kind === 'package' ? result.value.preview : null))
const keepBase = ref(true)
const imageUrl = ref<string | null>(null)
const pkgRev = ref(0)
watch([pkgPreview, pkgRev], () => {
  if (imageUrl.value) URL.revokeObjectURL(imageUrl.value)
  const img = pkgPreview.value?.pkg.image
  imageUrl.value = img ? URL.createObjectURL(img) : null
})
onBeforeUnmount(() => { if (imageUrl.value) URL.revokeObjectURL(imageUrl.value) })
const pkgBaseText = computed(() => {
  const p = pkgPreview.value?.pkg
  if (!p) return ''
  if (p.kind === 'tiles') {
    const n = Object.keys(p.tileFiles ?? {}).length
    if (p.tile?.projection !== 'webmercator') return '瓦片（这种瓦片还不能显示，只导入数据）'
    return n ? `瓦片 · 包里 ${n} 张` : p.tile?.remoteTemplate ? '在线瓦片（要联网）' : '没有瓦片'
  }
  return p.image ? `图片 · ${p.imageName ?? ''} · ${p.imageWidth ?? p.width}×${p.imageHeight ?? p.height}` : '包里没有底图'
})
const backup = computed(() => pkgPreview.value?.backup ?? null)
const pkgCounts = computed(() => {
  const p = pkgPreview.value?.pkg
  if (!p) return ''
  return [`地点 ${p.markers.length}`, `区块 ${p.regions.length}`, `道路 ${p.streets?.length ?? 0}`, `分类 ${p.categories.length}`].join(' · ')
})
const personalNote = computed(() => {
  const c = backup.value?.counts
  if (!c) return ''
  const pins = backup.value?.personal.pins
  const per0 = backup.value?.personal
  const cnt = (v: unknown) => (v && typeof v === 'object' ? Object.keys(v).length : 0)
  const now = [pins?.customPins?.length ? `自建图钉 ${pins.customPins.length}` : '', cnt(pins?.overrides) ? `挪过的图钉 ${cnt(pins?.overrides)}` : '', cnt(per0?.sources) ? `改过的来源文字 ${cnt(per0?.sources)}` : '', cnt(per0?.links) ? `补的链接 ${cnt(per0?.links)}` : ''].filter(Boolean)
  const per = backup.value?.personal
  const n = (v: unknown) => (v && typeof v === 'object' ? Object.keys(v).length : 0)
  // 「改过的来源文字」「补的链接」这次跟着地点进来；网页抓取的文字等笔记做好再导
  const fetched = n(per?.linkTexts) + n(per?.sourceLinkText)
  const later = [c.notes ? `笔记 ${c.notes}` : '', fetched ? `网页抓取文字 ${fetched}` : '', c.ai ? `AI 勾选 ${c.ai}` : ''].filter(Boolean)
  return [now.length ? `这次一起导入：${now.join('、')}` : '', later.length ? `这次不导入（等笔记、AI 做好后再导一次同一个包补上）：${later.join('、')}` : ''].filter(Boolean).join('\n')
})
async function replaceImage(e: Event): Promise<void> {
  const f = (e.target as HTMLInputElement).files?.[0]
  const p = pkgPreview.value
  if (!f || !p || result.value?.kind !== 'package') return
  try { result.value = { kind: 'package', preview: await useLocalImage(p, f) }; keepBase.value = true; pkgRev.value++ } catch (err) { reportError(err, '换底图没成功') }
}
function dropImage(): void {
  const p = pkgPreview.value
  if (!p || result.value?.kind !== 'package') return
  if (p.pkg.kind === 'image') result.value = { kind: 'package', preview: removePreviewImage(p) }
  keepBase.value = false
  pkgRev.value++
}

// ───── GIS ─────
interface Plan extends TableLayerPlan { table: number; on: boolean }
const plans = ref<Plan[]>([])
const nameCol = ref<Record<number, string>>({})
const catCol = ref<Record<number, string>>({})
const align = ref<AlignMode>('raw')
const flip = ref(false)
const geographic = computed(() => plans.value.some((p) => p.geographic))
function setup(): void {
  const r = result.value
  if (r?.kind === 'gis') {
    // 工程（QGIS）给了种类 / 名字列 / 分类列就当默认，没给的照原自动识别
    plans.value = r.tables.flatMap((t, i) => planTable(t.table, t.name).map((p) => ({ ...p, ...(t.hint?.kind ? { kind: t.hint.kind } : {}), table: i, on: true })))
    nameCol.value = Object.fromEntries(r.tables.map((t, i) => [i, t.hint?.fields?.name ?? planTable(t.table, t.name)[0]?.fields.name ?? NONE]))
    catCol.value = Object.fromEntries(r.tables.map((t, i) => [i, t.hint?.fields?.category ?? planTable(t.table, t.name)[0]?.fields.category ?? NONE]))
    align.value = defaultAlign({ geographic: geographic.value }, alignTarget.value)
    flip.value = geographic.value // 经纬度的 y 朝上：铺满时默认翻（北在上）
  }
  if (r?.kind === 'package' && !name.value.trim()) name.value = r.preview.pkg.name
  if (r?.kind === 'gis' && !name.value.trim()) name.value = r.tables[0]?.name ?? ''
  // VTT 场景只能新建（一张场景自带网格 / 楼层 / 墙门灯）
  if (r?.kind === 'scene') { mode.value = 'new'; if (!name.value.trim()) name.value = r.scenes[0]?.name ?? '' }
}
const tables = computed(() => (result.value?.kind === 'gis' ? result.value.tables : []))
/** 「不用」用占位值（下拉组件不收空值）。 */
const NONE = '__none__'
const columnOptions = (i: number) => [{ value: NONE, label: '（不用）' }, ...(tables.value[i]?.table.columns ?? []).map((c) => ({ value: c, label: c }))]
const KIND_OPTIONS = LAYER_KINDS.map((k) => ({ value: k.kind, label: k.label }))
/** 对到哪个底图上（放进已有图 = 那张图的底图；新建 = 没底图）。 */
const alignTarget = computed<AlignTarget | null>(() => {
  const r = result.value
  // 新建：一起选进来的底图（带配准 = 经纬度原样放上去）
  if (mode.value === 'new') {
    if (r?.kind === 'gis' && r.tiles) return { ...archiveSize(r.tiles), mercator: true }
    const b = r?.kind === 'gis' ? r.base : null
    return b ? { width: b.preview.width, height: b.preview.height, mercator: false, ...(b.preview.georef ? { georef: b.preview.georef } : {}) } : null
  }
  const s = intoScene.value, b = s ? baseOf(levelsOf(s).find((l) => baseOf(l).kind !== 'none') ?? null) : null
  if (!s || !b || b.kind === 'none') return null
  return { width: s.width ?? 1, height: s.height ?? 1, mercator: b.kind === 'tiles' && b.tiles.projection === 'webmercator', ...(b.kind === 'image' && b.georef ? { georef: b.georef } : {}) }
})
const ALIGN = computed(() => [
  { value: 'raw', label: '原样', hint: '文件本来就是这张图的像素坐标' },
  { value: 'fit', label: '按外框铺满底图', disabled: !alignTarget.value, hint: alignTarget.value ? '等比缩放到整张底图' : '没有底图，铺不了' },
  { value: 'geo', label: '按经纬度', disabled: !geographic.value, hint: geographic.value ? '底图是网墨卡托瓦片、或带地理配准的图片时按经纬度对上' : '这个文件不像经纬度' },
])

// ───── 导入方式 ─────
const mode = ref<'new' | 'into'>(props.into ? 'into' : 'new')
const MODES = computed(() => [{ value: 'new', label: '新建地图' }, { value: 'into', label: '放进已有地图', disabled: !map.atlasScenes.length || result.value?.kind === 'scene', hint: result.value?.kind === 'scene' ? 'VTT 场景自带网格和楼层，只能新建' : '这个地图集里还没有地图' }])
const name = ref('')
const presetAtlas = props.atlas ?? map.atlasId
const policy = ref<'merge'|'new'>(props.policy??'merge')
const atlasSel = ref<string>(props.newAtlas!==undefined?NEW_ATLAS:presetAtlas && map.atlasList.some((a) => a._id === presetAtlas) ? presetAtlas : map.atlasList[0]?._id ?? NEW_ATLAS)
const newAtlasName = ref(props.newAtlas??(map.atlasList.length ? '' : DEFAULT_ATLAS_NAME))
const atlasOptions = computed(() => [...map.atlasList.map((a) => ({ value: a._id, label: a.name })), { value: NEW_ATLAS, label: '＋ 新建地图集…' }])
const inAtlas = computed(() => (atlasSel.value === NEW_ATLAS ? [] : map.flatIn(atlasSel.value)))
const parent = ref<string>(props.parent ?? TOP)
const indent = (depth: number) => '　'.repeat(depth)
const parentOptions = computed(() => [{ value: TOP, label: '顶层' }, ...inAtlas.value.map((n) => ({ value: n.scene._id, label: `${indent(n.depth)}${n.scene.name}` }))])
const intoSel = ref<string>(props.into ?? map.current?._id ?? map.atlasScenes[0]?._id ?? '')
const intoOptions = computed(() => map.flat.map((n) => ({ value: n.scene._id, label: `${indent(n.depth)}${n.scene.name}` })))
// 换了目标图 / 新建↔放进：对齐方式按新的底图重选默认
watch([intoSel, () => (mode.value === 'into')], () => { align.value = defaultAlign({ geographic: geographic.value }, alignTarget.value) })
const ALL_LEVELS = '__all__'
const levelSel = ref(ALL_LEVELS)
const intoScene = computed(() => (mode.value === 'into' ? map.scenes.find((s) => s._id === (props.into ?? intoSel.value)) ?? null : null))
const levelOptions = computed(() => [{ value: ALL_LEVELS, label: '每层都显示' }, ...(intoScene.value ? [...levelsOf(intoScene.value)].reverse().map((l) => ({ value: l._id, label: `只在「${l.name}」` })) : [])])

const busy = ref(false)
const canSubmit = computed(() => !!result.value && !busy.value && !reading.value && !map.readOnly
  && (mode.value === 'new' ? !!name.value.trim() && (atlasSel.value !== NEW_ATLAS || !!newAtlasName.value.trim()) : !!intoScene.value)
  && (result.value.kind !== 'gis' || plans.value.some((p) => p.on) || (mode.value === 'new' && (!!result.value.base || !!result.value.tiles))))
const progressText = computed(() => { const p = map.importProgress; return p ? `${p.step}${p.total > 1 ? ` ${p.done}/${p.total}` : ''}…` : null })

/** 各表用的名字列 / 分类列（「不用」= 不写）。 */
function fieldsOf(): Record<number, LayerFields> {
  const used = (v: string | undefined) => (v && v !== NONE ? v : null)
  return Object.fromEntries(tables.value.map((_, i) => [i, { ...(used(nameCol.value[i]) ? { name: used(nameCol.value[i])! } : {}), ...(used(catCol.value[i]) ? { category: used(catCol.value[i])! } : {}) }]))
}

const afterGis = (sceneId: string, drafts: LayerDraft[], ids: string[]) => afterGisImport(map, result.value, mode.value === 'new', sceneId, drafts, ids)

async function submit(): Promise<void> {
  if (!canSubmit.value || !result.value) return
  busy.value = true
  try {
    const r = result.value
    const created: string[] = []
    const atlas = mode.value === 'new' ? (atlasSel.value === NEW_ATLAS ? await map.createAtlas(newAtlasName.value) : atlasSel.value) : null
    const level = levelSel.value === ALL_LEVELS ? null : levelSel.value
    if (r.kind === 'package') {
      const p = r.preview.pkg
      const mercator = p.kind === 'tiles' && p.tile?.projection === 'webmercator'
      const ownTiles = mode.value === 'new' && keepBase.value && mercator
      const pm = packageToMap(p, r.preview.backup?.personal ?? null, { mercator: ownTiles ? 'px' : 'lnglat' })
      if (mode.value === 'new') {
        if (mercator && !ownTiles) { pm.width = 4000; pm.height = 3000 }
        created.push(await map.importPackage(pm, { mode: 'new', atlas, parent: parent.value === TOP ? null : parent.value, name: name.value }, keepBase.value))
      } else {
        const s = intoScene.value!
        // 图片包的像素对到这张图的范围（包的 0..1 = 整张图）
        if (!mercator) pm.layers = pm.layers.map((d) => scaleDraft(d, (s.width ?? pm.width) / pm.width, (s.height ?? pm.height) / pm.height))
        await map.importPackage(pm, { mode: 'into', scene: s._id, level }, false)
      }
    } else if (r.kind === 'scene') {
      created.push(...await map.importScenes(r.scenes, { atlas, parent: parent.value === TOP ? null : parent.value, name: name.value }))
    } else {
      const { drafts, size } = gisDrafts(r.tables, { align: align.value, flip: flip.value, target: alignTarget.value, mode: mode.value, plans: plans.value, fields: fieldsOf() })
      const into = { atlas, parent: parent.value === TOP ? null : parent.value, name: name.value }
      if (mode.value === 'new' && r.tiles) {
        // 瓦片包：走原有瓦片包那条路（存瓦片、建图、数据按经纬度放上去）
        const id = await map.importPackage(archiveToPackage(r.tiles, drafts), { mode: 'new', ...into }, true)
        await afterGis(id, drafts, layerIdsOn(map, id, drafts.length))
        created.push(id)
      } else if (mode.value === 'new' && r.floors) {
        // 几张图片 = 几层楼：整张图照草稿建好，数据再放上去
        const [id] = await map.importScenes([r.floors], into)
        await afterGis(id!, drafts, map.addLayers(id!, drafts))
        created.push(id!)
      } else if (mode.value === 'new') {
        // 底图的配准可能来自同名 world file（拼图时配上的），重新读图片只认得图片自己带的 → 用拼好的那份
        const image = r.base ? { ...(await map.readFile(r.base.file)), ...(r.base.preview.georef ? { georef: r.base.preview.georef } : {}) } : null
        const id = await map.create({ name: name.value, parent: parent.value === TOP ? null : parent.value, atlas, image, size: size ?? { width: 4000, height: 3000 } })
        await afterGis(id, drafts, map.addLayers(id, drafts))
        created.push(id)
      } else {
        await afterGis(intoScene.value!._id, drafts, map.addLayers(intoScene.value!._id, drafts, level))
        map.open(intoScene.value!._id)
      }
    }
    // 来源笔记收进「来源 · 地图名」等真文件夹（UNIT 7 整改；规则由体系登记）
    await map.fileSourceNotes(systemNotes.sourceFolders)
    // 来源笔记归好档再定归属：整包（图 + 要素 + 来源笔记）一起收进地图库或一起留在本分支
    await map.settleNew(created, owner.value, '导入', policy.value)
    toast.push('success', mode.value === 'new' ? `已导入「${name.value.trim()}」${ownedNote()}` : '数据已导入')
    modal.close(true)
  } catch (e) { reportError(e, '导入没成功') } finally { busy.value = false }
}
</script>

<template>
  <div class="map-form" data-testid="map-data-import">
    <p v-if="mode==='into'" class="trpg-field__hint">导入的数据将写入当前战役，不影响地图库书架</p>
    <!-- 这张图现有的数据（放进已有图 / 管理） -->
    <div v-if="scene" class="map-form__row">
      <span class="map-form__label">「{{ scene.name }}」现有的数据 · 底图：{{ baseLabel(targetBase) }}</span>
      <div v-if="!allExisting.length" class="map-recog">还没有要素数据</div>
      <ul v-else-if="existing.length" class="map-datalist" data-testid="map-data-existing">
        <li v-for="l in existing" :key="l.id" :data-layer="l.id">
          <span>{{ l.name }}<span class="map-row__meta"> · {{ layerMeta(l) }}</span></span>
          <span v-if="layerBad(l.level, l.space)" class="map-datalist__bad" :title="layerBad(l.level, l.space) ?? ''" data-testid="map-data-bad"><Icon name="warning" :size="12" /> 和底图对不上</span>
          <span class="map-datalist__acts">
            <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" @click="exportLayer(l.id)">导出</button>
            <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="map.readOnly" data-testid="map-data-delete" @click="confirmDeleteLayer(l.id)">删除</button>
          </span>
        </li>
      </ul>
      <button v-if="emptyCount" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="map-data-empty-toggle" @click="showEmpty = !showEmpty">{{ showEmpty ? '收起空图层' : `显示空图层（${emptyCount}）` }}</button>
    </div>

    <div class="map-form__row">
      <div
        class="map-drop" role="button" tabindex="0" :data-over="over" data-testid="map-data-drop"
        @click="fileInput?.click()" @keydown.enter.prevent="fileInput?.click()" @dragover.prevent="over = true" @dragleave="over = false" @drop.prevent="onDrop">
        <Icon name="upload-simple" /><span>{{ result ? '换一个文件' : '选择数据文件，或拖进来' }}</span>
      </div>
      <div class="map-recog">
认得：{{ KNOWN_FORMATS }}
        <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="map-data-folder" @click="folderInput?.click()">选文件夹…</button>
      </div>
      <input ref="fileInput" type="file" multiple :accept="DATA_ACCEPT" hidden data-testid="map-data-file" @change="onPick">
      <input ref="folderInput" type="file" webkitdirectory hidden data-testid="map-data-dir" @change="onPick">
      <div v-if="reading" class="map-recog">正在读取…{{ progress ?? '' }}</div>
      <div v-else-if="error" class="map-error" role="alert"><Icon name="warning" :size="14" /> {{ error }}</div>
    </div>

    <!-- 包 -->
    <template v-if="pkgPreview">
      <div class="map-form__row" data-testid="map-data-package">
        <div class="map-recog" data-testid="map-recog">认出：{{ pkgPreview.sourceLabel || '地图包' }} · {{ fileLabel }}<br>{{ pkgCounts }}</div>
        <div v-if="personalNote" class="map-recog" style="white-space: pre-line" data-testid="map-data-personal">{{ personalNote }}</div>
      </div>
      <div v-if="mode === 'new'" class="map-form__row" data-testid="map-data-base">
        <span class="map-form__label">底图</span>
        <div v-if="keepBase" class="map-preview">
          <img v-if="imageUrl" :src="imageUrl" alt="">
          <div class="map-recog">{{ pkgBaseText }}</div>
        </div>
        <div v-else class="map-recog" data-testid="map-data-nobase">不要底图，只要数据（导入后画布显示 [导入底图]，数据先列在左栏「要素」里）</div>
        <div class="map-form__inline">
          <button class="trpg-btn trpg-btn--small" type="button" data-testid="map-data-base-replace" @click="imageInput?.click()">换一张图…</button>
          <button v-if="keepBase" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="map-data-base-drop" @click="dropImage">不要底图，只要数据</button>
        </div>
        <input ref="imageInput" type="file" accept="image/png,image/jpeg,image/webp,image/avif,image/gif,.png,.jpg,.jpeg,.webp,.avif,.gif" hidden data-testid="map-data-base-file" @change="replaceImage">
      </div>
      <div v-else class="map-recog">放进已有地图：只导入数据，这张图的底图不动</div>
    </template>

    <!-- GIS -->
    <template v-if="result?.kind === 'gis'">
      <div class="map-form__row" data-testid="map-data-gis">
        <div class="map-recog" data-testid="map-recog">认出：{{ result.recognized.join(' · ') }}</div>
        <div v-if="result.skipped.length" class="map-recog" data-testid="map-data-skipped">跳过：{{ result.skipped.map((x) => `${x.name}（${x.reason}）`).join('；') }}</div>
        <span class="map-form__label">数据（{{ fileLabel }}）</span>
        <div v-for="(p, i) in plans" :key="i" class="map-gisrow" :data-kind="p.kind">
          <Checkbox v-model="p.on" :label="`导入 ${p.name}`" />
          <input v-model="p.name" class="map-input" type="text" maxlength="60" :aria-label="`第 ${i + 1} 层的名字`">
          <SelectField v-model="p.kind" :options="KIND_OPTIONS" :label="`${p.name} 的种类`" />
          <span class="map-row__meta">{{ p.count }} 个</span>
        </div>
        <div v-for="(t, i) in tables" :key="`c${i}`" class="map-form__pair">
          <label><span class="map-form__label">名字列（{{ t.name }}）</span><SelectField v-model="nameCol[i]" :options="columnOptions(i)" label="名字列" data-testid="map-data-namecol" /></label>
          <label><span class="map-form__label">分类列</span><SelectField v-model="catCol[i]" :options="columnOptions(i)" label="分类列" data-testid="map-data-catcol" /></label>
        </div>
      </div>
      <div v-if="alignTarget" class="map-form__row">
        <span class="map-form__label">怎么对到底图上</span>
        <Segmented v-model="align" :options="ALIGN" label="怎么对到底图上" data-testid="map-data-align" />
        <Checkbox v-model="flip" label="上下翻转">上下翻转（文件的 y 朝上时勾上）</Checkbox>
      </div>
      <div v-else class="map-recog">新建地图：{{ geographic ? '经纬度数据先原样存着，放了网墨卡托瓦片或带地理配准的底图才画得出来' : '数据平移到左上角，以后放底图时按整张图对上' }}</div>
    </template>

    <!-- VTT 场景 -->
    <div v-if="result?.kind === 'scene'" class="map-form__row" data-testid="map-data-scene">
      <div class="map-recog" data-testid="map-recog">认出：{{ result.recognized.join(' · ') }}</div>
      <div v-if="result.skipped.length" class="map-recog" data-testid="map-data-skipped">跳过：{{ result.skipped.map((x) => `${x.name}（${x.reason}）`).join('；') }}</div>
    </div>

    <p class="map-pos__hint">导入的数据将写入当前战役，不影响地图库书架</p>
    <template v-if="result">
      <div class="map-form__row">
        <span class="map-form__label">导入方式</span>
        <Segmented v-if="!props.into" v-model="mode" :options="MODES" label="导入方式" />
      </div>
      <template v-if="mode === 'new'">
        <MapOwnerChoice v-if="askOwner" v-model="ownerChoice" v-model:policy="policy" :atlas-name="atlasSel===NEW_ATLAS?newAtlasName.trim():map.atlasList.find(a=>a._id===atlasSel)?.name" />
        <div class="map-form__row">
          <span class="map-form__label">目标地图集</span>
          <SelectField v-model="atlasSel" :options="atlasOptions" label="目标地图集" />
          <input v-if="atlasSel === NEW_ATLAS" v-model="newAtlasName" class="map-input" type="text" maxlength="60" placeholder="新地图集的名字">
        </div>
        <label class="map-form__row"><span class="map-form__label">名字</span><input v-model="name" class="map-input" type="text" maxlength="80" data-testid="map-data-name"></label>
        <div class="map-form__row"><span class="map-form__label">上级地图</span><SelectField v-model="parent" :options="parentOptions" label="上级地图" /></div>
      </template>
      <template v-else>
        <div v-if="!props.into" class="map-form__row"><span class="map-form__label">放进哪张图</span><SelectField v-model="intoSel" :options="intoOptions" label="放进哪张图" /></div>
        <div v-if="levelOptions.length > 2" class="map-form__row"><span class="map-form__label">楼层</span><SelectField v-model="levelSel" :options="levelOptions" label="楼层" data-testid="map-data-level" /></div>
      </template>
      <div class="map-actions">
        <span v-if="progressText" class="map-recog" role="status" data-testid="map-data-progress">{{ progressText }}</span>
        <button class="trpg-btn" type="button" @click="modal.close(true)">取消</button>
        <button class="trpg-btn trpg-btn--primary" type="button" :disabled="!canSubmit" data-testid="map-data-submit" @click="submit">{{ busy ? '正在导入…' : mode==='into'?'导入':map.space==='library'||owner==='shelf'?'导入到书架':owner==='library'?'存入书架并放入本战役':'导入本战役' }}</button>
      </div>
    </template>
  </div>
</template>
