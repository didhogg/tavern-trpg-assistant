<script setup lang="ts">
// D08 唯一「地图设置」页（2A）：三个页签 [基本与层级] [文件与数据] [笔记与关联]，取代旧「地图编辑」。改了就存，没有「确定」；只读战役只能看。
//   从树行 / 层级行 / [!] 小窗进来，intent 带着要定位的层级。弹窗里只有这一页，不叠第二层。
import { computed, onMounted, ref, watch } from 'vue'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import Icon from '../kit/Icon.vue'
import { useMapNav } from './nav'
import SettingsBasic from './SettingsBasic.vue'
import SettingsFiles from './SettingsFiles.vue'
import SettingsNotes from './SettingsNotes.vue'
import type { SettingsTab } from './open-settings'
import { READ_ONLY_TIP } from './texts'

const props = defineProps<{ scene: string; level?: string | null; tab?: SettingsTab }>()
const map = useMapStore()
const modal = useModalStore()
const nav = useMapNav()
const tab = ref<SettingsTab>(props.tab ?? 'basic')
const tabs = [{ value: 'basic', label: '基本与层级' }, { value: 'files', label: '文件与数据' }, { value: 'notes', label: '笔记与关联' }] as const
const sc = computed(() => map.scenes.find((s) => s._id === props.scene) ?? null)
const isCurrent = computed(() => map.current?._id === props.scene)
// 这张图被删掉了（别处删、撤销等）：设置页没有对象可改，关掉
watch(sc, (v) => { if (!v) modal.close(true) })
onMounted(() => { void map.openMapContent(props.scene) })
function openOnCanvas(): void {
  if (nav.go({ scene: props.scene, level: props.level ?? null }, 'tree')) modal.close(true)
}
</script>

<template>
  <div v-if="sc" class="mn-set" data-testid="map-settings">
    <div class="mn-set__head">
      <div class="mn-addmap__tabs" role="tablist" aria-label="地图设置">
        <button v-for="t in tabs" :key="t.value" class="mn-addmap__tab" :class="{ 'is-on': tab === t.value }" type="button" role="tab" :aria-selected="tab === t.value" :data-testid="`set-tab-${t.value}`" @click="tab = t.value">{{ t.label }}</button>
      </div>
      <button v-if="!isCurrent" class="trpg-btn trpg-btn--small" type="button" data-testid="set-open-canvas" @click="openOnCanvas">在画布打开此图</button>
    </div>
    <p v-if="map.readOnly" class="trpg-field__hint mn-form__hint" data-testid="set-readonly"><Icon name="lock" :size="14" />{{ READ_ONLY_TIP }}，只能查看。</p>
    <div class="mn-set__body">
      <SettingsBasic v-if="tab === 'basic'" :scene="scene" :focus-level="level ?? null" />
      <SettingsFiles v-else-if="tab === 'files'" :scene="scene" :focus-level="level ?? null" />
      <SettingsNotes v-else :scene="scene" />
    </div>
    <div class="mn-set__foot">
      <span class="mn-set__note">修改只保存在当前战役，不影响地图库或其他战役。</span>
      <button class="trpg-btn trpg-btn--primary" type="button" data-testid="set-done" @click="modal.close(true)">完成</button>
    </div>
  </div>
</template>
