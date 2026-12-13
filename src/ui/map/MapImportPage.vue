<script setup lang="ts">
// 导入 / 新建地图（P8-1，骨架 §7.3.3）：选了文件 = 导入（导入登记表认格式），没选 = 新建空白地图。
// 「导入方式」只管地图树归属：新建到某个上级下面，或放进已有地图（替换某层底图 / 加为新楼层 / 设为某层玩家版）。
// UNIT 2a 补（骨架 §7.3.4 形态 A）：先选目标地图集（默认当前集，可原地新建），上级 / 放进哪张图只列这个集里的图，绝不混集。
// UNIT 3：选的不是一张图片（tavern-map 包、Fandom / MapGenie、GIS 文件、文件夹）→ 在弹窗里换到「导入地图数据」页（features/MapDataImportPage）。
import MapOwnerChoice from './library/MapOwnerChoice.vue'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useMapStore, type ImportTarget } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import { useToastStore } from '../../stores/toast'
import { DEFAULT_ATLAS_NAME, levelsOf } from '../../core/map/data'
import type { ImportPreview } from '../../core/map/import-registry'
import SelectField from '../kit/SelectField.vue'
import Segmented from '../kit/Segmented.vue'
import Icon from '../kit/Icon.vue'
import { reportError } from './actions'
import { openDataImport } from './features/actions'
import { DATA_ACCEPT, isSingleImage } from '../../core/map/data-import'

/** files：从「导入与跨战役同步」带过来的文件（打开就读）；shelfOnly：从书架 [导入到书架…] 进来 = 只收进书架、不留在本战役。 */
const props = defineProps<{ blank?: boolean; parent: string | null; into: string | null; atlas?: string | null; files?: File[] | null; shelfOnly?: boolean }>()
const map = useMapStore()
const modal = useModalStore()
const toast = useToastStore()
/** 新建 / 导入的图导入方式（P8-L1：本战役空间才问；默认仅本分支）。 */
const owner = ref<'library' | 'branch' | 'shelf'>(props.shelfOnly ? 'shelf' : 'branch')
const ownerChoice = computed({ get: () => (owner.value === 'library' ? 'library' : 'branch'), set: (v: 'library' | 'branch') => { owner.value = v } })
const askOwner = computed(() => map.space === 'campaign' && mode.value === 'new' && !props.shelfOnly)
/** 定好归属后的提示（补充第 7 条：撤销只撤本战役这一步）。 */
const ownedNote = () => (map.space === 'library' || owner.value === 'shelf' ? '，已存入地图库书架' : owner.value === 'library' ? '。已存入地图库书架，撤销只撤本战役这一步，不会删书架上的地图' : '（仅保存在当前战役）')
const TOP = '__top__'
const NEW_ATLAS = '__new__'

const fileInput = ref<HTMLInputElement | null>(null)
const over = ref(false)
const file = ref<File | null>(null)
const preview = ref<string | null>(null)
const reading = ref(false)
const busy = ref(false)
const error = ref<string | null>(null)
const read = ref<{ label: string; preview: ImportPreview } | null>(null)
const name = ref('')
const mode = ref<'new' | 'into'>(props.into ? 'into' : 'new')
const sceneById = (id: string | null) => (id ? map.scenes.find((x) => x._id === id) ?? null : null)
const presetAtlas = (() => { const s = sceneById(props.into) ?? sceneById(props.parent); return s ? map.atlasOf(s) : props.atlas ?? map.atlasId })()
const policy = ref<'merge'|'new'>('merge')
const atlasSel = ref<string>(presetAtlas && map.atlasList.some((a) => a._id === presetAtlas) ? presetAtlas : map.atlasList[0]?._id ?? NEW_ATLAS)
const newAtlasName = ref(map.atlasList.length ? '' : DEFAULT_ATLAS_NAME)
const atlasOptions = computed(() => [...map.atlasList.map((a) => ({ value: a._id, label: a.name })), { value: NEW_ATLAS, label: '＋ 新建地图集…' }])
const inAtlas = computed(() => (atlasSel.value === NEW_ATLAS ? [] : map.flatIn(atlasSel.value)))
const parent = ref<string>(props.parent ?? TOP)
const into = ref<string>(props.into ?? (map.current && map.atlasOf(map.current) === atlasSel.value ? map.current._id : inAtlas.value[0]?.scene._id ?? ''))
watch(inAtlas, (list) => {
  if (parent.value !== TOP && !list.some((n) => n.scene._id === parent.value)) parent.value = TOP
  if (!list.some((n) => n.scene._id === into.value)) into.value = list[0]?.scene._id ?? ''
  if (!list.length && mode.value === 'into') mode.value = 'new'
})
const how = ref<'replace' | 'level' | 'player'>('level')
const level = ref<string>('')

const indent = (depth: number) => '　'.repeat(depth)
const parentOptions = computed(() => [{ value: TOP, label: '顶层' }, ...inAtlas.value.map((n) => ({ value: n.scene._id, label: `${indent(n.depth)}${n.scene.name}` }))])
const sceneOptions = computed(() => inAtlas.value.map((n) => ({ value: n.scene._id, label: `${indent(n.depth)}${n.scene.name}` })))
const intoLevels = computed(() => { const s = map.scenes.find((x) => x._id === into.value); return s ? [...levelsOf(s)].reverse() : [] })
const levelOptions = computed(() => intoLevels.value.map((l) => ({ value: l._id, label: l.name })))
watch(intoLevels, (list) => { if (!list.some((l) => l._id === level.value)) level.value = list[0]?._id ?? '' }, { immediate: true })
const HOW = [{ value: 'replace', label: '替换底图' }, { value: 'level', label: '加为新楼层' }, { value: 'player', label: '设为玩家版' }]
const MODES = computed(() => [{ value: 'new', label: '新建地图' }, { value: 'into', label: '放进已有地图', disabled: !read.value || !inAtlas.value.length, hint: !read.value ? '先选一张图片' : '这个地图集里还没有地图' }])

/** 选了文件：一张图片 = 这页照旧；别的（包 / GIS / 多个文件 / 文件夹）= 换到数据导入页。 */
function pickFiles(list: File[]): void {
  if (!list.length) return
  if (isSingleImage(list)) { void pick(list[0]); return }
  openDataImport(mode.value === 'into' && into.value ? into.value : null, { files: list, owner:owner.value, policy:policy.value, newAtlas:atlasSel.value===NEW_ATLAS?newAtlasName.value:undefined, atlas: atlasSel.value === NEW_ATLAS ? null : atlasSel.value, parent: parent.value === TOP ? null : parent.value, push: true })
}
async function pick(f: File | null | undefined): Promise<void> {
  if (!f) return
  error.value = null; read.value = null
  if (preview.value) URL.revokeObjectURL(preview.value)
  file.value = f; preview.value = URL.createObjectURL(f)
  reading.value = true
  try {
    const got = await map.inspectFile(f)
    if (!got) { error.value = `这个格式还不能导入：${f.name}`; return }
    read.value = got
    if (!name.value.trim()) name.value = got.preview.name
  } catch (e) {
    error.value = e instanceof Error ? e.message : String(e)
  } finally { reading.value = false }
}
const onDrop = (e: DragEvent) => { over.value = false; pickFiles([...(e.dataTransfer?.files ?? [])]) }
const onPick = (e: Event) => pickFiles([...((e.target as HTMLInputElement).files ?? [])])
onBeforeUnmount(() => { if (preview.value) URL.revokeObjectURL(preview.value) })
onMounted(() => { if (props.files?.length) pickFiles([...props.files]) })

const canSubmit = computed(() => !busy.value && !reading.value && !map.readOnly && (mode.value === 'new' ? !!name.value.trim() && (atlasSel.value !== NEW_ATLAS || !!newAtlasName.value.trim()) : !!read.value && !!into.value && (how.value === 'level' || !!level.value)))
const sizeText = (r: ImportPreview) => `${r.width}×${r.height} · ${(r.bytes / 1024 / 1024).toFixed(1)} MB`

async function submit(): Promise<void> {
  if (!canSubmit.value) return
  busy.value = true
  try {
    const image = read.value && file.value ? await map.readFile(file.value) : null
    if (mode.value === 'new') {
      const target = atlasSel.value === NEW_ATLAS ? await map.createAtlas(newAtlasName.value) : atlasSel.value
      const id = await map.create({ name: name.value, parent: parent.value === TOP ? null : parent.value, atlas: target, image })
      await map.settleNew([id], owner.value, read.value ? '导入' : '新建', policy.value)
      toast.push('success', `${read.value ? `已导入「${name.value.trim()}」` : `已新建空白地图「${name.value.trim()}」`}${ownedNote()}`)
    } else {
      const target: ImportTarget = how.value === 'level' ? { mode: 'into', scene: into.value, how: 'level' } : { mode: 'into', scene: into.value, how: how.value, level: level.value }
      await map.placeImport(image!, target)
      toast.push('success', '已放进地图')
    }
    modal.close(true)
  } catch (e) { reportError(e, '导入没成功') } finally { busy.value = false }
}
</script>

<template>
  <div class="map-form" data-testid="map-import">
    <div v-if="!blank" class="map-form__row">
      <div
class="map-drop" role="button" tabindex="0" :data-over="over" data-testid="map-drop"
        @click="fileInput?.click()" @keydown.enter.prevent="fileInput?.click()" @dragover.prevent="over = true" @dragleave="over = false" @drop.prevent="onDrop">
        <Icon name="upload-simple" /><span>{{ file ? '换一个文件' : '选择图片或地图数据，或拖进来（不选就是新建空白地图）' }}</span>
      </div>
      <input ref="fileInput" type="file" multiple :accept="`image/png,image/jpeg,image/webp,image/avif,image/gif,image/svg+xml,.png,.jpg,.jpeg,.webp,.avif,.gif,.svg,${DATA_ACCEPT}`" hidden data-testid="map-file" @change="onPick">
      <div v-if="reading" class="map-recog">正在读取…</div>
      <div v-else-if="error" class="map-error" role="alert"><Icon name="warning" :size="14" /> {{ error }}</div>
      <div v-else-if="read" class="map-preview">
        <img v-if="preview" :src="preview" alt="">
        <div class="map-recog" data-testid="map-recog">认出：{{ read.label }} · {{ file?.name }}<br>{{ sizeText(read.preview) }}</div>
      </div>
    </div>

    <div v-if="!blank" class="map-form__row">
      <span class="map-form__label">导入方式</span>
      <Segmented v-model="mode" :options="MODES" label="导入方式" />
    </div>

    <MapOwnerChoice v-if="askOwner && !blank" v-model="ownerChoice" v-model:policy="policy" :atlas-name="atlasSel===NEW_ATLAS?newAtlasName.trim():map.atlasList.find(a=>a._id===atlasSel)?.name" />
    <p v-if="blank && askOwner" class="map-pos__hint">新建的地图只放在当前战役；以后可在「地图管理」里存入书架。</p>
    <div class="map-form__row">
      <span class="map-form__label">目标地图集</span>
      <SelectField v-model="atlasSel" :options="atlasOptions" label="目标地图集" data-testid="map-atlas-select" />
      <input v-if="atlasSel === NEW_ATLAS" v-model="newAtlasName" class="map-input" type="text" maxlength="60" placeholder="新地图集的名字，例：位面·深渊" data-testid="map-atlas-new-name">
    </div>



    <template v-if="mode === 'new'">
      <label class="map-form__row">
        <span class="map-form__label">名字</span>
        <input v-model="name" class="map-input" type="text" maxlength="80" data-testid="map-name" placeholder="例：深水城">
      </label>
      <div class="map-form__row">
        <span class="map-form__label">上级地图</span>
        <SelectField v-model="parent" :options="parentOptions" label="上级地图" data-testid="map-parent" />
      </div>
    </template>
    <template v-else>
      <div class="map-form__row">
        <span class="map-form__label">放进哪张图</span>
        <SelectField v-model="into" :options="sceneOptions" label="放进哪张图" data-testid="map-into" />
      </div>
      <div class="map-form__row">
        <span class="map-form__label">怎么放</span>
        <Segmented v-model="how" :options="HOW" label="怎么放" />
      </div>
      <div v-if="how !== 'level'" class="map-form__row">
        <span class="map-form__label">哪一层</span>
        <SelectField v-model="level" :options="levelOptions" label="哪一层" data-testid="map-into-level" />
      </div>
    </template>

    <div class="map-actions">
      <button class="trpg-btn" type="button" @click="modal.close(true)">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="button" :disabled="!canSubmit" data-testid="map-submit" @click="submit">
        {{ busy ? '正在处理…' : mode === 'new' ? (map.space === 'library' || owner === 'shelf' ? '导入到书架' : owner === 'library' ? '存入书架并放入本战役' : read ? '导入本战役' : '创建地图') : '放进去' }}
      </button>
    </div>
  </div>
</template>
