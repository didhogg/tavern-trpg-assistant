<script setup lang="ts">
// 左栏「要素」标签的头部：镜片（UNIT 3，骨架 §7.4.1）= 一组图层 / 分类开关的快照；内置 + 自己存的（本机界面态，按图记）。
import { computed, ref } from 'vue'
import { useMapStore } from '../../../stores/map'
import { MAP_LENSES, MAP_OBJECT_ROWS, objectKey } from './object-rows'
import SelectField from '../../kit/SelectField.vue'

const map = useMapStore()
const hidden = computed(() => map.hiddenKeys)
/** 内置镜片（登记表 object-rows.ts MAP_LENSES；UNIT 4 加了「仅地理」「战术格子」）。 */
const LENSES = MAP_LENSES
/** 这张图上有的物件层行（隐藏键）。 */
const objects = computed(() => MAP_OBJECT_ROWS.filter((r) => r.label() !== null).map((r) => objectKey(r.id)))
const saved = computed(() => (map.current ? map.ui?.lenses[map.current._id] ?? [] : []))
const CUSTOM = '__custom__'
const lensOptions = computed(() => [...LENSES.map((l) => ({ value: l.name, label: l.name })), ...saved.value.map((l) => ({ value: `my:${l.name}`, label: `${l.name}（我的）` })), ...(lensName.value === CUSTOM ? [{ value: CUSTOM, label: '自定（改过开关）' }] : [])])
const lensName = computed({
  get: () => { const n = map.current ? map.ui?.lens[map.current._id] : undefined; return n ?? (hidden.value.size ? CUSTOM : '跑团默认') },
  set: (v: string) => {
    if (v === CUSTOM) return
    const mine = v.startsWith('my:') ? saved.value.find((l) => l.name === v.slice(3)) : null
    const builtin = LENSES.find((l) => l.name === v)
    if (mine) map.setHidden(mine.hidden, v)
    else if (builtin) map.setHidden(builtin.hidden(map.sceneLayers, objects.value), v)
  },
})
const saving = ref(false)
const lensDraft = ref('')
function saveLens(): void {
  const s = map.current, u = map.ui, n = lensDraft.value.trim()
  if (!s || !u || !n) return
  const list = (u.lenses[s._id] ??= [])
  const i = list.findIndex((l) => l.name === n)
  const item = { name: n, hidden: [...hidden.value] }
  if (i >= 0) list[i] = item; else list.push(item)
  u.lens[s._id] = `my:${n}`
  saving.value = false; lensDraft.value = ''
}

</script>

<template>
  <div v-if="map.sceneLayers.length || objects.length" class="map-lens" data-testid="map-lens-head">
    <span class="map-form__label">镜片</span>
    <SelectField v-model="lensName" :options="lensOptions" label="镜片" class="map-lens__select" data-testid="map-lens" />
    <button v-if="!saving" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="map-lens-save" @click="saving = true">保存</button>
  </div>
  <div v-if="saving" class="map-lens">
    <input v-model="lensDraft" class="map-input" type="text" maxlength="30" placeholder="镜片名字，例：只看酒馆" aria-label="镜片名字" data-testid="map-lens-name" @keydown.enter.prevent="saveLens">
    <button class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" :disabled="!lensDraft.trim()" data-testid="map-lens-ok" @click="saveLens">存</button>
    <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" @click="saving = false">取消</button>
  </div>
</template>
