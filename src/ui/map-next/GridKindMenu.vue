<script setup lang="ts">
// T4 顶栏第一项：网格种类（方格 / 六边形两种朝向 / 无网格），每项前面画着图。界面上不出现官方的「奇、偶」。
import { computed, inject, ref } from 'vue'
import { DropdownMenuContent, DropdownMenuPortal, DropdownMenuRoot, DropdownMenuTrigger } from 'reka-ui'
import Icon from '../kit/Icon.vue'
import MenuBody from '../kit/MenuBody.vue'
import { hush } from '../kit/hush-keys'
import { GRID_KINDS, type GridKind } from './grid-tool'
import { useMapTools } from './tools'

defineProps<{ compact: boolean }>()
const tools = useMapTools()
const portalTarget = inject<HTMLElement | undefined>('portalTarget', undefined)
const open = ref(false)
const now = computed(() => GRID_KINDS.find((k) => k.kind === tools.grid.kind)!)
const items = computed(() => GRID_KINDS.map((k) => ({ key: k.kind, label: k.label, icon: k.icon, checked: k.kind === tools.grid.kind })))
function onKey(event: KeyboardEvent): void {
  hush(event); event.stopPropagation()
  if (event.key === 'Escape') { event.preventDefault(); open.value = false }
}
</script>

<template>
  <DropdownMenuRoot v-model:open="open">
    <DropdownMenuTrigger class="mn-pod mn-pod--tool" :title="`网格种类：${now.label}`" :aria-label="`网格种类：${now.label}`" data-testid="map-grid-kind">
      <Icon :name="now.icon" :size="15" /><span v-if="!compact">{{ now.label.replace('六边形 ', '') }}</span><Icon name="caret-down" :size="9" />
    </DropdownMenuTrigger>
    <DropdownMenuPortal :to="portalTarget">
      <DropdownMenuContent class="trpg-dropdown" align="start" :side-offset="6" :collision-padding="8" data-hush @keydown="onKey" @keyup.stop @keypress.stop>
        <MenuBody :items="items" testid="map-grid-kind" @select="tools.grid.setKind($event as GridKind)" @key="onKey" />
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>
