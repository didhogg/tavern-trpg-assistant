<script setup lang="ts">
import { computed, ref } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useModalStore } from '../../../stores/modal'
import Checkbox from '../../kit/Checkbox.vue'
import SelectField from '../../kit/SelectField.vue'
import Combobox from '../../kit/Combobox.vue'
import { reportError } from '../actions'

const props = defineProps<{ split: boolean }>()
const map = useMapStore()
const modal = useModalStore()
const choices = computed(() => props.split ? map.focused.members : map.subjects.map(s => ({ id: s.who, name: s.name })))
const ids = ref<string[]>(props.split ? [] : choices.value.map(c => c.id))
const name = ref('')
const defaultName = computed(() => ids.value.length === 1 ? choices.value.find(c => c.id === ids.value[0])?.name : 'B 队')
const targets = computed(() => map.subjects.filter(s => s.position && ids.value.includes(s.who)).map(s => ({
  value: s.who, label: s.name + ' · ' + map.chainFor(s.position).join(' · '),
})))
const target = ref(props.split ? 'beside' : map.focused.who)
const place = ref('')
const destinations = computed(() => [
  ...map.subtree.map(n => ({ value: 'scene:' + n.scene._id, label: n.scene.name, badge: '子图' })),
  ...map.featureItems.markers.map(m => ({ value: 'point:' + m.key, label: m.name, badge: '地点' })),
])
const options = computed(() => props.split ? [
  { value: 'beside', label: '留在当前位置旁' }, { value: 'pick', label: '在地图上点选新位置' },
  { value: 'place', label: '已有地点或子图', disabled: !destinations.value.length },
] : targets.value)
const disabled = computed(() => props.split
  ? !ids.value.length || ids.value.length === choices.value.length || (target.value === 'place' && !place.value)
  : ids.value.length < 2 || !targets.value.some(t => t.value === target.value))
function toggle(id: string, on: boolean) {
  ids.value = on ? [...ids.value,id] : ids.value.filter(v => v !== id)
  if (!props.split && !ids.value.includes(target.value)) target.value = targets.value[0]?.value ?? ''
}
function apply() {
  try {
    if (props.split) {
      const dest = target.value === 'place'
        ? place.value.startsWith('scene:') ? { scene: place.value.slice(6) } : map.destinationFor(place.value.slice(6))
        : target.value === 'pick' ? 'pick' : 'beside'
      map.splitParty(ids.value, name.value.trim() || defaultName.value || 'B 队', dest)
    } else {
      const dest = map.subjects.find(s => s.who === target.value)?.position
      if (!dest) return
      map.gather(ids.value, dest)
    }
    modal.close(true)
  } catch (error) { reportError(error, '调整队伍没成功') }
}
</script>

<template>
  <div class="map-form" data-testid="map-group-page">
    <div class="map-form__row">
      <span class="map-form__label">{{ split ? '选择成员，原队至少留一人' : '选择汇合对象' }}</span>
      <Checkbox v-for="c in choices" :key="c.id" :model-value="ids.includes(c.id)" :disabled="!split && c.id === map.PARTY" :label="c.name" @update:model-value="v => toggle(c.id,v)">{{ c.name }}</Checkbox>
    </div>
    <label v-if="split" class="map-form__row">小队名<input v-model="name" class="map-input" :placeholder="defaultName" maxlength="40"></label>
    <div class="map-form__row">
      <span class="map-form__label">{{ split ? '落点' : '汇合点' }}</span>
      <SelectField v-model="target" :options="options" label="选择位置" data-testid="group-target" />
      <Combobox v-if="target === 'place'" v-model="place" label="地点或子图" placeholder="搜索地点或子图" :options="destinations" />
    </div>
    <div class="map-actions">
      <button type="button" class="trpg-btn" @click="modal.close(true)">取消</button>
      <button type="button" class="trpg-btn trpg-btn--primary" data-testid="group-apply" :disabled="disabled" @click="apply">{{ split ? (target === 'pick' ? '去地图点选' : '拆出小队') : '确认汇合' }}</button>
    </div>
  </div>
</template>
