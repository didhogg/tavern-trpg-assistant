<script setup lang="ts">
import { computed, markRaw } from 'vue'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import Icon from '../kit/Icon.vue'
import MoreMenu from '../kit/MoreMenu.vue'
import SelectField from '../kit/SelectField.vue'
import NearbyList from './position/NearbyList.vue'
import GroupPage from './position/GroupPage.vue'
import { reportError } from './actions'

const map = useMapStore()
const multiple = computed(() => map.subjects.length > 1)
const title = computed(() => map.focused.members.length > 1 ? map.focused.name + '（' + map.focused.members.length + ' 人）' : map.focused.name)
const options = computed(() => map.subjects.map(s => {
  const remote = !map.onMap.some(row => row.who === s.who)
  const place = map.chainFor(s.position).join(' · ') || '未放置'
  const size = s.members.length > 1 ? '（' + s.members.length + ' 人）' : ''
  return { value: s.who, label: s.name + size + ' · ' + place + (remote && s.position ? ' · 跳转 ▸' : '') }
}))
const where = computed(() => {
  const atlas = map.atlasList.length > 1 && map.partyAtlas ? map.partyAtlas.name + ' · ' : ''
  return atlas + (map.chain.join(' · ') || '未放置')
})
const remote = computed(() => !!map.partyScene && (map.partyScene !== map.current || (map.party?.level && map.party.level !== map.level?._id)))
const canPlace = computed(() => !map.placeBlocker && !map.readOnly && !map.ui?.picking)
const expanded = computed(() => map.subjects.every(s => s.who.startsWith('person:')) && map.onMap.length === map.subjects.length)
const menu = computed(() => {
  const items = []
  if (map.partyMarker && map.focused.who === map.PARTY && map.focused.members.length > 1) {
    if (!multiple.value) items.push({ key: 'expand', label: '原地展开成个人棋子' })
    items.push({ key: 'split', label: '拆出小队…' })
  }
  if (multiple.value) items.push({ key: 'merge', label: expanded.value ? '原地合回队伍图章' : '合并成队伍…' })
  return items
})
function act(key: string) {
  try {
    if (key === 'clear') return map.clearParty()
    if (key === 'expand') return map.expandParty()
    if (key === 'merge' && expanded.value && map.party) return map.gather(map.subjects.map(s => s.who), map.party)
    useModalStore().open({ key: 'map-group', title: key === 'split' ? '拆出小队' : '合并成队伍', component: markRaw(GroupPage), props: { split: key === 'split' }, variant: 'dialog', width: 440, height: 460 })
  } catch (error) { reportError(error, '调整队伍位置没成功') }
}
</script>

<template>
  <div class="map-pos" :data-selected="map.selected?.kind === 'party' || undefined" data-testid="map-position">
    <SelectField v-if="multiple" :selected-label="title" label="关注视角" :options="options" :model-value="map.focused.who" data-testid="map-subject" @update:model-value="v => v && map.choose(v, true)" />
    <div v-else class="map-pos__head">
      <Icon name="crosshair-simple" :size="16" />
      <strong>{{ map.party ? title : '我的位置' }}</strong>
    </div>
    <div v-if="map.focused.members.length > 1" class="map-members">{{ map.focused.members.map(m => m.name).join(' · ') }}</div>
    <div v-if="map.partyScene" class="map-location">
      {{ remote ? map.focused.name + '在「' : '在：' }}<span :title="where" data-testid="map-position-where">{{ where }}</span>{{ remote ? '」' : '' }}
      <div v-if="!map.party?.point" class="map-pos__hint">还没放具体点</div>
    </div>
    <button v-if="!map.partyMarker" class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" :disabled="!canPlace" :data-testid="map.party?.point ? 'map-position-move' : 'map-position-place'" @click="map.startPicking()">
      {{ remote ? '把' + map.focused.name + '带到' + (map.current === map.partyScene ? '这一层' : '这张图') : '在地图上放置位置' }}
    </button>
    <div v-if="map.partyScene || menu.length" class="map-pos__actions">
      <button v-if="map.partyScene" class="trpg-btn trpg-btn--small" type="button" data-testid="map-position-center" @click="map.locateParty()">居中</button>
      <button v-if="map.partyMarker" class="trpg-btn trpg-btn--small" type="button" :disabled="!canPlace" data-testid="map-position-move" @click="map.startPicking()">放置</button>
      <MoreMenu v-if="menu.length && !map.readOnly && !map.ui?.picking" label="拆合" text="拆合" :items="menu" testid="map-groups" @select="act" />
      <button v-if="map.partyScene" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="map.readOnly" data-testid="map-position-clear" @click="act('clear')">清除</button>
    </div>
    <div v-if="map.placeBlocker" class="map-pos__hint" data-testid="map-position-blocker">{{ map.placeBlocker }}</div>
    <div v-else-if="!map.partyMarker" class="map-pos__hint">也可点任意地点，在详情选「移到这里」</div>
    <div v-else-if="map.selected?.kind === 'party'" class="map-pos__hint" data-testid="map-position-drag-hint">已选中，拖动可移动 · Alt 自由放置</div>
    <NearbyList v-if="map.partyMarker" :key="map.focused.who" />
  </div>
</template>
