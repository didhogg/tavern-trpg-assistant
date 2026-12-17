<script setup lang="ts">
// 药丸左侧 [通用 ▾]：工具集快切。只列已实装的内置集与自定义集；末尾「自定义工具集…」与右侧 [gear] 进同一个总设置弹窗。
import { inject } from 'vue'
import { DropdownMenuContent, DropdownMenuItem, DropdownMenuPortal, DropdownMenuRoot, DropdownMenuSeparator, DropdownMenuTrigger } from 'reka-ui'
import Icon from '../kit/Icon.vue'
import { openToolSettings } from './tool-dialogs'
import { useMapTools } from './tools'

defineProps<{ narrow: boolean }>()
const tools = useMapTools()
const portalTarget = inject<HTMLElement | undefined>('portalTarget', undefined)
</script>

<template>
  <DropdownMenuRoot>
    <DropdownMenuTrigger class="mn-pod mn-pod--set" :aria-label="`工具集：${tools.activeSet.name}`" :title="`工具集：${tools.activeSet.name}`" data-testid="map-toolset">{{ narrow ? tools.activeSet.name.slice(0, 1) : tools.activeSet.name }}<Icon name="caret-down" :size="10" /></DropdownMenuTrigger>
    <DropdownMenuPortal :to="portalTarget">
      <DropdownMenuContent class="trpg-dropdown mn-setmenu" align="start" :side-offset="6" :collision-padding="8" data-testid="map-toolset-menu">
        <template v-for="s in tools.sets" :key="s.id">
          <DropdownMenuSeparator v-if="s.id === tools.sets.find((x) => !x.builtin)?.id" class="trpg-dropdown__sep" />
          <DropdownMenuItem class="trpg-dropdown__item" :data-testid="`map-toolset-${s.id}`" @select="tools.chooseSet(s.id)">
            <span class="trpg-dropdown__label"><span class="mn-setmenu__dot">{{ s.id === tools.activeSet.id ? '●' : '' }}</span>{{ s.name }}</span>
          </DropdownMenuItem>
        </template>
        <DropdownMenuSeparator class="trpg-dropdown__sep" />
        <DropdownMenuItem class="trpg-dropdown__item" data-testid="map-toolset-manage" @select="openToolSettings()"><span class="trpg-dropdown__label"><Icon name="gear" :size="15" />自定义工具集…</span></DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>
