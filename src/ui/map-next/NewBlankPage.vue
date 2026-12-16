<script setup lang="ts">
// D09 「新建空白地图」（P8-3 1A，设计 D09 页签② + 1A 单元卡）：弹窗里的一页；单页签不显示页签条。
// 取消 / ✕ / Esc / 遮罩 = 0 写入；成功后后端 create 已把新图打开。
import { computed, ref } from 'vue'
import { atlasesOf } from '../../core/map/atlas'
import { scenesIn } from '../../core/map/atlas'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import Icon from '../kit/Icon.vue'
import SelectField from '../kit/SelectField.vue'
import { NAME_MAX, NEW_ATLAS, checkBlank } from './new-blank'

const props = defineProps<{ atlas?: string | null; parent?: string | null }>()
const map = useMapStore()
const modal = useModalStore()

/** 一个地图集都没有时的占位项：后端会自动建「默认地图集」。 */
const DEFAULT_ATLAS = '__default__'
/** 「放在集顶层」：选择项的值不能是空字符串（下拉组件规定）。 */
const TOP = '__top__'
const atlases = computed(() => atlasesOf(map.mapView))
const atlasChoice = ref<string>(props.atlas ?? map.atlasId ?? (atlases.value[0]?._id ?? DEFAULT_ATLAS))
const parentChoice = ref<string>(props.parent ?? TOP)
const name = ref('')
const newAtlasName = ref('')
const touched = ref(false)
const busy = ref(false)
const failure = ref('')

const atlasOptions = computed(() => [
  ...(atlases.value.length ? atlases.value.map((a) => ({ value: a._id, label: a.name })) : [{ value: DEFAULT_ATLAS, label: '默认地图集' }]),
  { value: NEW_ATLAS, label: '＋ 新建地图集…' },
])
const inAtlas = computed(() => (atlasChoice.value === NEW_ATLAS || atlasChoice.value === DEFAULT_ATLAS ? [] : scenesIn(map.mapView, atlasChoice.value)))
const parentOptions = computed(() => [{ value: TOP, label: '放在集顶层（无上级）' }, ...inAtlas.value.map((s) => ({ value: s._id, label: s.name }))])
const parentValid = computed(() => parentChoice.value === TOP || inAtlas.value.some((s) => s._id === parentChoice.value))
const form = computed(() => ({ name: name.value, atlas: atlasChoice.value === DEFAULT_ATLAS ? null : atlasChoice.value, newAtlasName: newAtlasName.value, parent: parentValid.value && parentChoice.value !== TOP ? parentChoice.value : null }))
const check = computed(() => checkBlank(form.value, inAtlas.value))
const nameErr = computed(() => (touched.value || name.value ? check.value.name : undefined))
const atlasErr = computed(() => (touched.value ? check.value.atlas : undefined))
const labelOf = (v: string, opts: Array<{ value: string; label: string }>): string => opts.find((o) => o.value === v)?.label ?? ''

async function submit(): Promise<void> {
  touched.value = true
  if (busy.value || map.readOnly || !check.value.ok) return
  busy.value = true
  failure.value = ''
  const before = new Set(atlases.value.map((a) => a._id))
  try {
    const atlas = atlasChoice.value === NEW_ATLAS ? await map.createAtlas(newAtlasName.value.trim()) : form.value.atlas
    await map.create({ name: name.value.trim(), parent: form.value.parent, atlas })
    modal.close(true)
  } catch (e) {
    failure.value = e instanceof Error ? e.message : String(e)
    // 失败不留残缺：这次新建出来、里面没有图的地图集收回去
    for (const a of atlasesOf(map.mapView)) if (!before.has(a._id) && !scenesIn(map.mapView, a._id).length) await map.removeAtlas(a._id, null).catch(() => undefined)
  } finally { busy.value = false }
}
</script>

<template>
  <form class="mn-form" data-testid="map-new-blank" novalidate @submit.prevent="submit">
    <div class="trpg-field">
      <label class="trpg-field__label" for="mn-name">地图名称</label>
      <input id="mn-name" v-model="name" class="trpg-input" type="text" :maxlength="NAME_MAX" placeholder="例如：呵欠门地窖" data-autofocus data-testid="map-new-name" :aria-invalid="nameErr ? 'true' : undefined" :aria-describedby="nameErr ? 'mn-name-err' : undefined" autocomplete="off" />
      <span v-if="nameErr" id="mn-name-err" class="trpg-field__err" data-testid="map-new-name-err"><Icon name="warning" :size="14" />{{ nameErr }}</span>
    </div>
    <div class="trpg-field">
      <span class="trpg-field__label">放到地图集</span>
      <SelectField v-model="atlasChoice" label="放到地图集" :options="atlasOptions" :selected-label="labelOf(atlasChoice, atlasOptions)" data-testid="map-new-atlas" />
      <template v-if="atlasChoice === NEW_ATLAS">
        <input v-model="newAtlasName" class="trpg-input" type="text" :maxlength="NAME_MAX" placeholder="新地图集的名称" aria-label="新地图集的名称" data-testid="map-new-atlas-name" :aria-invalid="atlasErr ? 'true' : undefined" autocomplete="off" />
        <span v-if="atlasErr" class="trpg-field__err" data-testid="map-new-atlas-err"><Icon name="warning" :size="14" />{{ atlasErr }}</span>
      </template>
    </div>
    <div class="trpg-field">
      <span class="trpg-field__label">上级地图</span>
      <SelectField v-model="parentChoice" label="上级地图" :options="parentOptions" :selected-label="labelOf(parentChoice, parentOptions) || '放在集顶层（无上级）'" :disabled="!inAtlas.length" data-testid="map-new-parent" />
    </div>
    <p class="trpg-field__hint mn-form__hint"><Icon name="info" :size="14" />建好后直接打开空白画布，以后可随时补入底图与数据。</p>
    <p v-if="failure" class="trpg-field__err" data-testid="map-new-failure"><Icon name="warning" :size="14" />没有建成：{{ failure }}</p>
    <div class="mn-form__actions">
      <button class="trpg-btn" type="button" data-testid="map-new-cancel" @click="modal.close(true)">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="submit" :disabled="busy || map.readOnly" data-testid="map-new-submit">创建空白图</button>
    </div>
  </form>
</template>
