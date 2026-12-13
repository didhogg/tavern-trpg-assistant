<script setup lang="ts">
// [关联 → 关联地图]（④ 通往地图，骨架 §7.3.3）：这个地点通往哪几张图，[进入▸] 切过去、[×] 解除；[＋] 选一张（默认本集，也可选别的集）。
import { computed, ref } from 'vue'
import { useMapStore } from '../../../stores/map'
import { featureTo } from '../../../core/map/layers'
import type { Holder } from '../../../core/map/relations'
import Icon from '../../kit/Icon.vue'
import SelectField from '../../kit/SelectField.vue'
import { reportError } from '../actions'

const props = defineProps<{ holder: Holder }>()
const map = useMapStore()
const key = computed(() => (props.holder.kind === 'feature' ? props.holder.key : ''))
const hit = computed(() => map.featureAnywhere(key.value))
const ids = computed(() => (hit.value ? featureTo(hit.value.feature) : []))
const adding = ref(false)
const choice = ref<string>()
const options = computed(() => map.scenes.filter((s) => s._id !== hit.value?.layer.scene && !ids.value.includes(s._id)).map((s) => ({ value: s._id, label: `${s.name} · ${map.atlasName(map.atlasOf(s))}` })))
function change(remove?: string): void {
  const h = hit.value
  if (!h || map.readOnly) return
  const to = remove ? ids.value.filter((id) => id !== remove) : [...ids.value, choice.value!]
  try { map.setFeatures(h.layer.id, [h.feature.id], { to }); choice.value = undefined; adding.value = false } catch (e) { reportError(e, '修改关联地图没成功') }
}
</script>

<template>
  <section class="map-rel__pane" data-testid="rel-maps">
    <div class="map-rel__head"><span>这个地点通往的地图</span><button v-if="!map.readOnly" class="trpg-icon-btn" type="button" aria-label="加关联地图" data-testid="rel-maps-add" @click="adding = !adding"><Icon name="plus" :size="15" /></button></div>
    <div v-if="adding" class="map-rel__form">
      <SelectField v-model="choice" :options="options" label="通往哪张地图" placeholder="选择地图" data-testid="rel-maps-pick" />
      <button class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" :disabled="!choice" data-testid="rel-maps-ok" @click="change()">加上</button>
    </div>
    <ul v-if="ids.length" class="map-rel__list">
      <li v-for="sid in ids" :key="sid" class="map-rel__row" data-testid="rel-map-row">
        <Icon name="map-trifold" :size="14" />
        <span class="map-rel__name">{{ map.scenes.find((s) => s._id === sid)?.name ?? '（已删除）' }}</span>
        <button class="trpg-btn trpg-btn--small" type="button" :disabled="!map.scenes.some((s) => s._id === sid)" data-testid="rel-map-enter" @click="map.open(sid)">进入 ▸</button>
        <button v-if="!map.readOnly" class="trpg-icon-btn" type="button" aria-label="解除关联" data-testid="rel-map-x" @click="change(sid)"><Icon name="x" :size="14" /></button>
      </li>
    </ul>
    <small v-else-if="!adding" class="map-rel__empty">还没有通往别的地图</small>
  </section>
</template>
