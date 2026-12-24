<script setup lang="ts">
// D08 唯一「地图设置」页（2A）：四个页签 [基本与层级] [文件与数据] [笔记] [关联]，取代旧「地图编辑」。改了就存，没有「确定」；只读战役只能看。
//   从树行 / 层级行 / [!] 小窗进来，intent 带着要定位的层级。弹窗里只有这一页，不叠第二层。
import { computed, onMounted, ref, watch } from 'vue'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import Icon from '../kit/Icon.vue'
import { useMapNav } from './nav'
import SettingsBasic from './SettingsBasic.vue'
import SettingsFiles from './SettingsFiles.vue'
import HeldEnd from './object/HeldEnd.vue'
import HeldPane from './object/HeldPane.vue'
import TabRow from './object/TabRow.vue'
import { useHeld } from './object/use-held'
import type { SettingsTab } from './open-settings'
import { READ_ONLY_TIP } from './texts'

const props = defineProps<{ scene: string; level?: string | null; tab?: SettingsTab }>()
const map = useMapStore()
const modal = useModalStore()
const nav = useMapNav()
const tab = ref<SettingsTab>(props.tab ?? 'basic')
const sc = computed(() => map.scenes.find((s) => s._id === props.scene) ?? null)
const held = useHeld(() => ({ kind: 'scene', scene: props.scene }), () => sc.value?.name ?? '')
const tabs = computed(() => [{ id: 'basic' as const, label: '基本与层级' }, { id: 'files' as const, label: '文件与数据' }, ...held.tabs.value])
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
      <TabRow v-model="tab" :tabs="tabs" label="地图设置"><template #end><HeldEnd :held="held" :page="tab" /></template></TabRow>
      <button v-if="!isCurrent" class="trpg-btn trpg-btn--small" type="button" data-testid="set-open-canvas" @click="openOnCanvas">在画布打开此图</button>
    </div>
    <p v-if="map.readOnly" class="trpg-field__hint mn-form__hint" data-testid="set-readonly"><Icon name="lock" :size="14" />{{ READ_ONLY_TIP }}，只能查看。</p>
    <div class="mn-set__body">
      <SettingsBasic v-if="tab === 'basic'" :scene="scene" :focus-level="level ?? null" />
      <SettingsFiles v-else-if="tab === 'files'" :scene="scene" :focus-level="level ?? null" />
      <HeldPane v-else :held="held" :page="tab" />
    </div>
    <div class="mn-set__foot">
      <span class="mn-set__note">修改只保存在当前战役，不影响地图库或其他战役。</span>
      <button class="trpg-btn trpg-btn--primary" type="button" data-testid="set-done" @click="modal.close(true)">完成</button>
    </div>
  </div>
</template>
