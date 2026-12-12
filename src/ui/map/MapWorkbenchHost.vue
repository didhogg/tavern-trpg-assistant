<script setup lang="ts">
// 底部工作台（骨架 §7.1.2 / §0.6，UNIT 0）：一次只开一个。
// 宽 / 中档：贴画布底，最高约 45%，上沿 ⌄ 压成细条；窄档：照 tavern-map 网格悬窗浮在画布上（标题 + [⌄] + [×]，收起只剩标题）。
import { useMapStore } from '../../stores/map'
import Icon from '../kit/Icon.vue'
import { useMapShell } from './shell'
import { useKeepScroll } from './keep-scroll'
import { ref } from 'vue'

const props = defineProps<{ float: boolean }>()
const map = useMapStore()
const shell = useMapShell()
const body = ref<HTMLElement | null>(null)
useKeepScroll(body, () => `bench:${map.ui?.workbench ?? ''}`)
const folded = () => !!map.ui?.folded
</script>

<template>
  <section
    v-if="shell.workbench.value" class="map-bench" :data-float="props.float ? 'true' : undefined" :data-folded="folded() ? 'true' : undefined"
    :aria-label="shell.workbench.value.label" data-testid="map-workbench">
    <header class="map-bench__head">
      <Icon :name="shell.workbench.value.icon" :size="16" />
      <strong class="map-bench__title">{{ shell.workbench.value.label }}</strong>
      <div class="map-bench__acts">
        <component :is="shell.workbench.value.actions" v-if="shell.workbench.value.actions && !folded()" />
        <button v-if="!props.float" class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" data-testid="map-workbench-done" @click="shell.closeWorkbench()">完成</button>
        <button class="trpg-icon-btn" type="button" :aria-label="folded() ? '展开工作台' : '收起工作台'" :aria-expanded="!folded()" data-testid="map-workbench-fold" @click="shell.setFolded(!folded())"><Icon :name="folded() ? 'caret-up' : 'caret-down'" :size="16" /></button>
        <button v-if="props.float" class="trpg-icon-btn" type="button" aria-label="关闭工作台" data-testid="map-workbench-close" @click="shell.closeWorkbench()"><Icon name="x" :size="16" /></button>
      </div>
    </header>
    <div v-show="!folded()" ref="body" class="map-bench__body">
      <component :is="shell.workbench.value.component" />
    </div>
  </section>
</template>
