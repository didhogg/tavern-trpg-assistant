<script setup lang="ts">
/* eslint-disable @typescript-eslint/no-explicit-any -- 人物页读数原样字段 */
// 法术页按物品分组的组名（§6）：悬停 / 键盘聚焦 / 手机点一下出来源小窗；鼠标点名字直接打开物品，手机先出小窗再点里面的名字打开。
// 小窗用和 StatusPill 同一套 Popover + trpg-help-card 样式，挂到插件顶层。
import { computed, inject, onBeforeUnmount, ref } from 'vue'
import { PopoverAnchor, PopoverContent, PopoverPortal, PopoverRoot } from 'reka-ui'
import { usePersonStore } from '../../stores/person'
import { openFields, openItemCard } from './edit-open'
import { hush } from '../kit/hush-keys'

const props = defineProps<{ source: { itemId: string; name: string; type: string; uses: { value: number; max: number } | null } }>()
const person = usePersonStore()
const open = ref(false)
const pinned = ref(false)
const hovering = ref(false)
const nameButton = ref<HTMLElement | null>(null)
const portalTarget = inject<HTMLElement | undefined>('portalTarget', undefined)
let timer: ReturnType<typeof setTimeout> | undefined
let lastPointer = 'mouse'

const sourceItem = computed<any>(() => ((person.sheet?.items ?? []) as any[]).find((i) => String(i.id) === String(props.source.itemId)) ?? null)
const statuses = computed(() => {
  const s = sourceItem.value?.system ?? {}
  const out: string[] = []
  if (s.equipped === true) out.push('已装备')
  if (s.attuned === true) out.push('已同调')
  return out.join(' · ')
})
const recovery = computed(() => {
  const ic: Record<string, any> = (person.sheet?.view?.base?.itemContext ?? {}) as any
  const list = ic[props.source.itemId]?.recovery
  return Array.isArray(list) && list.length ? `恢复：${list.join('、')}` : ''
})

const stay = (): void => clearTimeout(timer)
function enter(e: PointerEvent): void {
  if (e.pointerType !== 'mouse') return
  hovering.value = true; stay(); timer = setTimeout(() => { open.value = true }, 150)
}
function leave(e: PointerEvent): void {
  if (e.pointerType !== 'mouse') return
  hovering.value = false; stay()
  if (!pinned.value) timer = setTimeout(() => { open.value = false }, 260)
}
function onDown(e: PointerEvent): void { lastPointer = e.pointerType || 'mouse' }
function pin(): void { stay(); pinned.value = true; open.value = true }
function show(): void { stay(); open.value = true }
function afterBlur(): void { stay(); timer = setTimeout(() => { if (!pinned.value && !hovering.value) open.value = false }, 120) }
function update(next: boolean): void { open.value = next; if (!next) { stay(); pinned.value = false } }
function onKey(e: KeyboardEvent): void {
  hush(e); e.stopPropagation()
  if (e.key === 'Escape') { e.preventDefault(); update(false); nameButton.value?.focus({ preventScroll: true }) }
}
function openItem(): void {
  const item = sourceItem.value
  update(false)
  if (!item) return
  if ('quantity' in (item.system ?? {})) openItemCard(item.id, props.source.type === 'spell' ? 'acts' : undefined)
  else openFields(props.source.name, { itemId: item.id, path: 'system' }, { width: 680, itemName: String(item.name ?? '') })
}
function onClickName(e: MouseEvent): void {
  // 手机 / 触笔先出小窗；键盘（detail 0）也先出小窗；鼠标直接打开物品
  if (lastPointer === 'touch' || lastPointer === 'pen' || e.detail === 0) { pin(); return }
  openItem()
}
onBeforeUnmount(stay)
</script>

<template>
  <PopoverRoot :open="open" @update:open="update">
    <PopoverAnchor as-child>
      <span class="ps-source-anchor" @pointerenter="enter" @pointerleave="leave">
        <button
          ref="nameButton" type="button" class="dt-fold dt-source-name" :aria-expanded="open"
          :title="source.name" data-testid="ps-source-name"
          @pointerdown="onDown" @focus="show" @blur="afterBlur" @click="onClickName">{{ source.name }}</button>
      </span>
    </PopoverAnchor>
    <PopoverPortal :to="portalTarget" :disabled="!portalTarget">
      <PopoverContent
        class="trpg-help-card ps-source-card" side="bottom" align="start" :side-offset="6" :collision-padding="10" data-hush data-testid="ps-source-card"
        @pointerenter="stay" @pointerleave="leave" @focusin="stay" @open-auto-focus="(e: Event) => { if (!pinned) e.preventDefault() }" @close-auto-focus="(e: Event) => e.preventDefault()"
        @keydown="onKey" @keyup.stop @keypress.stop>
        <div class="trpg-help-card__title">{{ source.name }}</div>
        <div class="trpg-help-card__body">
          <p>来源：<button type="button" class="ps-source-open" data-testid="ps-source-open" @click="openItem">{{ source.name }}</button></p>
          <p v-if="statuses">{{ statuses }}</p>
          <p v-if="recovery">{{ recovery }}</p>
        </div>
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>
