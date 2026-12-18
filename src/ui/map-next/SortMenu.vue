<script setup lang="ts">
// 排序开关（设计 P8-4 A1）：[sort ▾] 两项单选「手动顺序 / 按名称」，✓ 标当前项；按名称时图标右下带主色小点，悬停「按名称排列中」。
//   本战役一个、地图库一个；同时管地图集和同级地图；只是看的方式，切回手动原来的顺序还在；记在本机，不进存档（所以只读窗口也能切）。
import { inject } from 'vue'
import { DropdownMenuContent, DropdownMenuItem, DropdownMenuPortal, DropdownMenuRoot, DropdownMenuTrigger } from 'reka-ui'
import type { SortMode } from '../../core/map/tree'
import Icon from '../kit/Icon.vue'

defineProps<{ mode: SortMode; testid?: string }>()
const emit = defineEmits<{ pick: [mode: SortMode] }>()
const portalTarget = inject<HTMLElement | undefined>('portalTarget', undefined)
const ITEMS: Array<{ mode: SortMode; label: string }> = [{ mode: 'manual', label: '手动顺序' }, { mode: 'name', label: '按名称' }]
</script>

<template>
  <DropdownMenuRoot>
    <DropdownMenuTrigger class="mn-iconbtn mn-sortbtn" :class="{ 'is-name': mode === 'name' }" :title="mode === 'name' ? '按名称排列中' : '排序方式'" :aria-label="mode === 'name' ? '排序方式（现在按名称）' : '排序方式（现在手动顺序）'" :data-testid="testid ?? 'map-sort'">
      <Icon name="sort-ascending" :size="16" /><i v-if="mode === 'name'" class="mn-sortbtn__dot" aria-hidden="true" data-testid="map-sort-dot" />
    </DropdownMenuTrigger>
    <DropdownMenuPortal :to="portalTarget">
      <DropdownMenuContent class="trpg-dropdown mn-sortmenu" align="end" :side-offset="4" :collision-padding="8" :data-testid="`${testid ?? 'map-sort'}-menu`">
        <DropdownMenuItem v-for="it in ITEMS" :key="it.mode" class="trpg-dropdown__item" role="menuitemradio" :aria-checked="mode === it.mode" :data-testid="`${testid ?? 'map-sort'}-${it.mode}`" @select="emit('pick', it.mode)">
          <span class="trpg-dropdown__label"><Icon v-if="mode === it.mode" name="check" :size="15" /><span v-else class="mn-ver__tick" aria-hidden="true" />{{ it.label }}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>
