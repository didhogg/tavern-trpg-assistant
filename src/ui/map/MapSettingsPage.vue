<script setup lang="ts">
// 地图设置与楼层（P8-1，骨架 §7.3.1 [⋯] → ⚙；UNIT 2a 补：所属地图集、上级只列本集）：改名、调上级、楼层（高的在上 = 官方 levels.reverseSorted；拖动排序、改名、换图、玩家版、删）。改即存。
import { computed, ref, watch } from 'vue'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import { backgroundOf, levelHasBase, levelsOf, parentOf, playerImageOf, type LevelData } from '../../core/map/data'
import { descendantsOf } from '../../core/map/tree'
import SelectField from '../kit/SelectField.vue'
import Icon from '../kit/Icon.vue'
import { askConfirm } from '../kit/confirm'
import { reportError } from './actions'
import Segmented from '../kit/Segmented.vue'
import MapFilesTab from './settings/MapFilesTab.vue'

// embedded = 嵌在右栏「地图编辑」[设置] 里（7b）：不出 [关闭]、不改弹窗标题
const props = defineProps<{ sceneId: string; embedded?: boolean; tab?: 'basic' | 'files' }>()
// 两个页签（设计 P05）：基本与层级 / 文件与数据（这张图挂了哪些文件，按层级看）
const tab = ref<'basic' | 'files'>(props.tab ?? 'basic')
const map = useMapStore()
const modal = useModalStore()
const TOP = '__top__'

const scene = computed(() => map.scenes.find((s) => s._id === props.sceneId) ?? null)
const name = ref(scene.value?.name ?? '')
watch(() => scene.value?.name, (n) => { if (n !== undefined) name.value = n })
const busy = ref(false)
const run = async (what: string, fn: () => Promise<unknown>) => { busy.value = true; try { await fn() } catch (e) { reportError(e, what) } finally { busy.value = false } }

async function saveName(): Promise<void> {
  const s = scene.value
  if (!s || name.value.trim() === s.name) return
  if (!name.value.trim()) { name.value = s.name; return }
  await run('改名没成功', async () => { await map.rename(s._id, name.value); if (!props.embedded) modal.setTitle(`map-settings:${s._id}`, `${name.value.trim()} · 地图设置`) })
}

const indent = (depth: number) => '　'.repeat(depth)
const sceneAtlas = computed(() => (scene.value ? map.atlasOf(scene.value) : null))
const parentOptions = computed(() => [{ value: TOP, label: '顶层' }, ...map.flatIn(sceneAtlas.value).filter((n) => n.scene._id !== props.sceneId).map((n) => ({ value: n.scene._id, label: `${indent(n.depth)}${n.scene.name}`, disabled: !map.canSetParent(props.sceneId, n.scene._id) }))])
const parent = computed({
  get: () => (scene.value ? parentOf(scene.value) ?? TOP : TOP),
  set: (v: string) => { void run('改上级没成功', () => map.setParent(props.sceneId, v === TOP ? null : v)) },
})

// 所属地图集：换集 = 只挪这一张（子图留在原集、上移一级），有子图先确认（执行文档 §2）；要连子图一起挪去地图集管理。
const atlasOptions = computed(() => map.atlasList.map((a) => ({ value: a._id, label: a.name })))
const atlasModel = computed({
  get: () => sceneAtlas.value ?? '',
  set: (v: string) => { void changeAtlas(v) },
})
async function changeAtlas(target: string): Promise<void> {
  const s = scene.value
  if (!s || !target || target === sceneAtlas.value) return
  const kids = descendantsOf(map.scenes.filter((x) => map.atlasOf(x) === sceneAtlas.value), s._id).size
  const ok = await askConfirm({ title: '换地图集', message: `把「${s.name}」移到「${map.atlasName(target)}」？它会成为那个集的顶层地图。`, sections: kids ? [{ title: `它下面的 ${kids} 张子地图留在原集、上移一级（要连子图一起移，去地图集管理点 [移至]）`, items: [], tone: 'keep' as const }] : [], confirmLabel: '移过去' })
  if (ok) await run('换地图集没成功', () => map.moveToAtlas(s._id, target, false))
}

/** 高的在上（官方场景设置楼层页同样的顺序）。 */
const levels = computed<LevelData[]>(() => (scene.value ? [...levelsOf(scene.value)].reverse() : []))
const levelNames = ref<Record<string, string>>({})
watch(levels, (list) => { levelNames.value = Object.fromEntries(list.map((l) => [l._id, l.name])) }, { immediate: true })
async function saveLevelName(l: LevelData): Promise<void> {
  const n = (levelNames.value[l._id] ?? '').trim()
  if (n === l.name) return
  if (!n) { levelNames.value[l._id] = l.name; return }
  await run('楼层改名没成功', () => map.renameLevel(props.sceneId, l._id, n))
}

// 换图 / 玩家版：同一个隐藏的选文件框，记住是给哪层、做什么
const fileInput = ref<HTMLInputElement | null>(null)
let pending: { level: string | null; kind: 'image' | 'player' | 'add' } | null = null
function pickFor(level: string | null, kind: 'image' | 'player' | 'add'): void { pending = { level, kind }; if (fileInput.value) { fileInput.value.value = ''; fileInput.value.click() } }
async function onPick(e: Event): Promise<void> {
  const f = (e.target as HTMLInputElement).files?.[0]
  const job = pending; pending = null
  if (!f || !job) return
  await run('放图没成功', async () => {
    const image = await map.readFile(f)
    if (job.kind === 'add') await map.addLevel(props.sceneId, image)
    else if (job.kind === 'image' && job.level) await map.setLevelImage(props.sceneId, job.level, image)
    else if (job.level) await map.setPlayerImage(props.sceneId, job.level, image.src)
  })
}
const addBlankLevel = () => void run('加楼层没成功', () => map.addLevel(props.sceneId, null))
const clearPlayer = (l: LevelData) => void run('清除玩家版没成功', () => map.setPlayerImage(props.sceneId, l._id, null))
async function removeLevel(l: LevelData): Promise<void> {
  const ok = await askConfirm({ title: '删除楼层', message: `删除「${l.name}」这一层？这层的底图和玩家版设置一起删掉。`, confirmLabel: '删除', danger: true })
  if (ok) await run('删楼层没成功', () => map.removeLevel(props.sceneId, l._id))
}

// 拖动排序：放下后按显示顺序（高的在上）倒过来写官方 sort（下面的小）
const dragging = ref<string | null>(null)
const overId = ref<string | null>(null)
function drop(target: string): void {
  const from = dragging.value; dragging.value = null; overId.value = null
  if (!from || from === target) return
  const order = levels.value.map((l) => l._id).filter((id) => id !== from)
  order.splice(order.indexOf(target), 0, from)
  void run('楼层排序没成功', () => map.orderLevels(props.sceneId, [...order].reverse()))
}
</script>

<template>
  <div v-if="scene" class="map-form" data-testid="map-settings">
    <Segmented v-model="tab" :options="[{ value: 'basic', label: '基本与层级' }, { value: 'files', label: '文件与数据' }]" label="地图设置页签" data-testid="map-settings-tab" />
    <MapFilesTab v-if="tab === 'files'" :scene-id="sceneId" />
    <template v-else>
    <label class="map-form__row">
      <span class="map-form__label">名字</span>
      <input v-model="name" class="map-input" type="text" maxlength="80" data-testid="map-settings-name" :disabled="map.readOnly" @blur="saveName" @keydown.enter.prevent="saveName">
    </label>
    <div class="map-form__row">
      <span class="map-form__label">所属地图集</span>
      <SelectField v-model="atlasModel" :options="atlasOptions" label="所属地图集" :disabled="map.readOnly || busy || !atlasOptions.length" data-testid="map-settings-atlas" />
    </div>
    <div class="map-form__row">
      <span class="map-form__label">上级地图（只列本集；自己和自己的下级不能选）</span>
      <SelectField v-model="parent" :options="parentOptions" label="上级地图" :disabled="map.readOnly || busy" data-testid="map-settings-parent" />
    </div>
    <div class="map-form__row">
      <span class="map-form__label">楼层（高的在上，拖动 ≡ 排序）</span>
      <div class="map-levels" data-testid="map-levels">
        <div
v-for="l in levels" :key="l._id" class="map-level" :data-drag="overId === l._id ? 'over' : undefined" :data-level="l._id"
          @dragover.prevent="overId = l._id" @dragleave="overId = null" @drop.prevent="drop(l._id)">
          <span class="map-level__grip" :draggable="!map.readOnly" aria-label="拖动排序" @dragstart="dragging = l._id"><Icon name="dots-six-vertical" :size="16" /></span>
          <input v-model="levelNames[l._id]" class="map-input map-level__name" type="text" maxlength="40" :aria-label="`楼层名：${l.name}`" :disabled="map.readOnly" @blur="saveLevelName(l)" @keydown.enter.prevent="saveLevelName(l)">
          <span class="map-level__state">底图 {{ levelHasBase(l) ? (backgroundOf(l) ? '✔' : '瓦片') : '—' }} · 玩家版 {{ playerImageOf(l) ? '✔' : '—' }}</span>
          <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="map.readOnly || busy" @click="pickFor(l._id, 'image')">{{ levelHasBase(l) ? '换图' : '放底图' }}</button>
          <button v-if="!playerImageOf(l)" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="map.readOnly || busy" @click="pickFor(l._id, 'player')">设玩家版</button>
          <button v-else class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="map.readOnly || busy" @click="clearPlayer(l)">清除玩家版</button>
          <button class="trpg-icon-btn" type="button" :aria-label="`删除楼层 ${l.name}`" :disabled="map.readOnly || busy || levels.length <= 1" :title="levels.length <= 1 ? '至少要留一层' : undefined" @click="removeLevel(l)"><Icon name="trash" :size="16" /></button>
        </div>
      </div>
      <div class="map-form__inline">
        <button class="trpg-btn trpg-btn--small" type="button" :disabled="map.readOnly || busy" data-testid="map-add-level" @click="pickFor(null, 'add')"><Icon name="plus" :size="14" /> 加一层（选底图）</button>
        <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="map.readOnly || busy" data-testid="map-add-blank-level" @click="addBlankLevel">加一层空白</button>
      </div>
    </div>
    </template>
    <input ref="fileInput" type="file" accept="image/png,image/jpeg,image/webp,image/avif,image/gif,image/svg+xml,.png,.jpg,.jpeg,.webp,.avif,.gif,.svg" hidden data-testid="map-settings-file" @change="onPick">
    <div v-if="!embedded" class="map-actions">
      <button class="trpg-btn" type="button" @click="modal.close(true)">关闭</button>
    </div>
  </div>
  <div v-else class="map-empty-note">这张地图已经不在了。</div>
</template>
