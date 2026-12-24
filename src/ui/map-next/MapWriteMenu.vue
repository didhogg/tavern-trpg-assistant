<script setup lang="ts">
// 右键地图、手机长按出来的菜单（稿 §3.2.1）：给点到的东西写一篇，或者在这个位置写一篇、多一个图钉。写什么都在笔记窗口里，这里不写存档。
import { computed, inject, nextTick, ref, watch } from 'vue'
import { DropdownMenuContent, DropdownMenuPortal, DropdownMenuRoot, DropdownMenuTrigger } from 'reka-ui'
import { refKey, type HolderRef } from '../../core/map/refs'
import { selectKindOf } from '../../core/map/layers'
import { useMapStore } from '../../stores/map'
import MenuBody from '../kit/MenuBody.vue'
import type { MenuItem } from '../kit/MoreMenu.vue'
import { hush } from '../kit/hush-keys'
import { writeAsk } from './map-write'
import { openDraft } from './notes/open'
import { useNotesUi } from './notes/use-notes'

const map = useMapStore(), ui = useNotesUi(), portalTarget = inject<HTMLElement | undefined>('portalTarget', undefined), open = ref(false)
watch(writeAsk, (a) => { open.value = false; if (a) void nextTick(() => { open.value = true }) })
watch(() => [map.current?._id, map.level?._id], () => { open.value = false })
const nameOf = (h: HolderRef): string => { const v = ui.view(h); return v.name || v.label }
const items = computed<MenuItem[]>(() => {
  const a = writeAsk.value, why = map.readOnly ? '这个窗口只能查看，不能修改' : '', no = (w: string): Partial<MenuItem> => (w ? { disabled: true, reason: w } : {})
  return a ? [...a.on.map((h): MenuItem => ({ key: refKey(h), label: `给「${nameOf(h)}」写…`, ...no(why) })), { key: 'here', label: '在这个位置写…', ...no(why || (map.placeBlocker ?? '')) }] : []
})
/** 菜单关好再开窗口，焦点才留在窗口里。 */
let after: (() => void) | null = null
function choose(key: string): void {
  const a = writeAsk.value
  if (!a) return
  const h = a.on.find((x) => refKey(x) === key)
  after = h ? () => { select(h); openDraft({ holder: h }) } : () => openDraft({ pin: a.at })
}
function select(h: HolderRef): void {
  if (h.kind === 'feature') { const key = `${h.layer}/${h.feature}`, f = map.featureAt(key); if (f) map.select(selectKindOf(f.layer), key) }
  else if (h.kind === 'embedded' && h.field === 'tiles') map.select('tile', h.id)
}
function closed(e: Event): void { e.preventDefault(); const f = after; after = null; f?.() }
function keys(e: KeyboardEvent): void { hush(e); e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); open.value = false } }
</script>

<template>
  <DropdownMenuRoot v-model:open="open">
    <DropdownMenuTrigger as-child><span class="tv-anchor" aria-hidden="true" :style="{ left: `${writeAsk?.x ?? 0}px`, top: `${writeAsk?.y ?? 0}px` }" /></DropdownMenuTrigger>
    <DropdownMenuPortal :to="portalTarget">
      <DropdownMenuContent class="trpg-dropdown" align="start" :side-offset="0" :collision-padding="8" data-hush data-testid="map-write-menu" @close-auto-focus="closed" @keydown="keys" @keyup.stop @keypress.stop>
        <MenuBody :items="items" testid="map-write" @select="choose" @key="keys" />
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>
