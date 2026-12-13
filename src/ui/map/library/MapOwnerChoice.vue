<script setup lang="ts">
// 战役里导入时「放到哪里」（设计稿 §8.5.2 页签①）：二选一，默认「仅保存在当前战役」（驾驶员 12-14：新地图默认只放当前战役）；整包导入一起归一个地方。
//   选「存入地图库书架」且书架上已有同名地图集：原地二选一（并入已有的书架集 / 新建「名 (2)」）。没开战役（往书架导入）不问。
import { computed, watch } from 'vue'
import { useMapStore } from '../../../stores/map'

const map = useMapStore()
const props = defineProps<{ atlasName?: string }>()
const owner = defineModel<'library' | 'branch'>({ required: true })
const policy = defineModel<'merge' | 'new'>('policy', { required: true })
const same = computed(() => !!props.atlasName && map.shelfAtlases.some((a) => a.name === props.atlasName))
watch(() => props.atlasName, () => { policy.value = 'merge' })
watch(owner, async (v) => { if (v === 'library') await map.loadCatalog() }, { immediate: true })
</script>

<template>
  <div class="map-form__row" role="radiogroup" aria-label="放到哪里" data-testid="map-owner">
    <span class="map-form__label">放到哪里</span>
    <div class="map-owner">
      <label class="map-radio"><input v-model="owner" type="radio" value="library" data-testid="map-owner-library"> 存入地图库书架并放入当前战役</label>
      <div class="map-owner__sub">大批量来源笔记在书架里一次整理好，跨战役直接复用、存档更轻。</div>
      <label class="map-radio"><input v-model="owner" type="radio" value="branch" data-testid="map-owner-branch"> 仅保存在当前战役（不进入全局书架）</label>
      <div class="map-owner__sub">只留在本战役内；以后随时可在「地图管理」里一键存入书架。</div>
      <div v-if="owner === 'library' && same" class="map-atlas__warn" data-testid="map-owner-clash">
        <span>地图库书架上已有地图集「{{ atlasName }}」</span>
        <label class="map-radio"><input v-model="policy" type="radio" value="merge" data-testid="map-owner-merge"> 并入书架上已有的「{{ atlasName }}」</label>
        <label class="map-radio"><input v-model="policy" type="radio" value="new" data-testid="map-owner-new"> 在书架新建为「{{ atlasName }} (2)」</label>
      </div>
    </div>
  </div>
</template>
