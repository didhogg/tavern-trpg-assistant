<script setup lang="ts">
// 一个药丸：[名字 ×]。悬停出来源小窗；点名字或键盘打开后停住，点别处或 Esc 关。小窗只有字：名字、来源（能点的点了去看）、持续、一句说明。
// 小窗挂到插件顶层（和下拉菜单同一处），不被一行滚动区裁掉。
import { computed, inject, onBeforeUnmount, ref } from 'vue'
import { PopoverAnchor, PopoverContent, PopoverPortal, PopoverRoot } from 'reka-ui'
import { closable, type ActiveRow, type StatusSource } from '../../core/status'
import Icon from '../kit/Icon.vue'
import { hush } from '../kit/hush-keys'
import NumIn from './table/NumIn.vue'

const props = defineProps<{ row: ActiveRow; readonly?: boolean; busy?: boolean; stepper?: boolean; about: string; canSee: (s: StatusSource) => boolean }>()
const emit = defineEmits<{ dismiss: []; level: [value: number]; see: [source: StatusSource] }>()

/** 同一件东西的几条效果只写一次来源。 */
const froms = computed(() => props.row.sources.filter((s, i, all) => all.findIndex((x) => x.label === s.label) === i))
const label = (): string => (props.row.kind === 'concentration' && props.row.name !== '专注' ? `专注：${props.row.name}` : props.row.name)
const open = ref(false)
const pinned = ref(false)
const nameButton = ref<HTMLElement | null>(null)
const portalTarget = inject<HTMLElement | undefined>('portalTarget', undefined)
let timer: ReturnType<typeof setTimeout> | undefined
const stay = (): void => clearTimeout(timer)
function enter(e: PointerEvent): void { if (e.pointerType !== 'mouse') return; stay(); timer = setTimeout(() => { open.value = true }, 150) }
function leave(e: PointerEvent): void { if (e.pointerType !== 'mouse') return; stay(); if (!pinned.value) timer = setTimeout(() => { open.value = false }, 260) }
function pin(): void { stay(); pinned.value = true; open.value = true }
function update(next: boolean): void { open.value = next; if (!next) { stay(); pinned.value = false } }
function onKey(e: KeyboardEvent): void {
  hush(e); e.stopPropagation()
  if (e.key === 'Escape') { e.preventDefault(); update(false); nameButton.value?.focus({ preventScroll: true }) }
}
function go(source: StatusSource): void { update(false); emit('see', source) }
onBeforeUnmount(stay)
</script>

<template>
  <PopoverRoot :open="open" @update:open="update">
    <PopoverAnchor as-child>
      <span class="ps-shell-effect" :data-kind="row.kind" :data-passive="row.passive || undefined" :data-testid="`ps-status-${row.statusId ?? row.kind}`" @pointerenter="enter" @pointerleave="leave">
        <Icon v-if="row.kind === 'concentration'" name="sparkle" :size="13" />
        <button ref="nameButton" type="button" class="ps-status-name" :aria-expanded="open" data-testid="ps-status-name" @click="pin">{{ label() }}</button>
        <NumIn v-if="row.kind === 'level' && stepper" :value="row.level ?? 0" :min="0" :max="6" step :label="`${row.name}等级`" :disabled="readonly || busy" @set="(v: number) => emit('level', v)" />
        <b v-else-if="row.level !== null">{{ row.level }}</b>
        <small v-if="row.duration">{{ row.duration }}</small>
        <button v-if="closable(row) && !readonly" class="trpg-icon-btn" type="button" :aria-label="`去掉${row.name}`" :aria-disabled="busy || undefined" data-testid="ps-status-x" @click="update(false); emit('dismiss')">
          <Icon name="x" :size="13" />
        </button>
      </span>
    </PopoverAnchor>
    <PopoverPortal :to="portalTarget" :disabled="!portalTarget">
      <PopoverContent
        class="trpg-help-card ps-status-card" side="bottom" align="start" :side-offset="6" :collision-padding="10" data-hush data-testid="ps-status-card"
        @pointerenter="stay" @pointerleave="leave" @open-auto-focus="(e: Event) => { if (!pinned) e.preventDefault() }" @close-auto-focus="(e: Event) => e.preventDefault()"
        @keydown="onKey" @keyup.stop @keypress.stop>
        <div class="trpg-help-card__title">{{ label() }}</div>
        <div class="trpg-help-card__body">
          <p>来源：<template v-for="(s, i) in froms" :key="i"><template v-if="i">、</template><button v-if="canSee(s)" type="button" class="ps-status-name" data-testid="ps-status-see" @click="go(s)">{{ s.label }}</button><span v-else>{{ s.label }}</span></template></p>
          <p v-if="row.duration">持续：{{ row.duration }}</p>
          <p v-if="about">{{ about }}</p>
          <p v-if="!closable(row)">这里去不掉：{{ row.sources.map((s) => s.why ?? s.label).join('、') }}</p>
        </div>
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>
