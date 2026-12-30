<script setup lang="ts">
// 挑东西时多出来的那一条（稿 §5.5.1 / §3.4）：给谁、已勾几个、[取消]、收尾按钮。弹窗里在最底下，地图上沉底悬浮；正文来的显示“插入为”（仅显示支持样式）；act = 地图上的整图/本层按钮。
import { computed, ref, watch } from 'vue'
import { usePickStore, type PickLook } from '../../stores/pick'
import Icon from './Icon.vue'

const props = withDefaults(defineProps<{ /** 弹窗里是勾，地图上是选。 */ word?: string; /** 覆盖标题提示。 */ titleText?: string; /** 地图底栏自己把样式下拉放进同一行时隐藏独立那一行。 */ hideLooks?: boolean; /** 紧凑悬浮样式。 */ compact?: boolean }>(), { word: '已勾', titleText: undefined, hideLooks: false, compact: false })
const emit = defineEmits<{ finish: [] }>()
const pick = usePickStore(), open = ref(false)
const ALL_LOOKS: ReadonlyArray<{ id: PickLook; label: string }> = [{ id: 'name', label: '链接' }, { id: 'card', label: '卡片' }, { id: 'full', label: '整张' }, { id: 'table', label: '表格' }]
/** 选的样子放不成（勾了一章书又选了卡片）：先当链接，写一句为什么。只列出当前目标支持的样式。 */
const looks = computed(() => {
  if (props.hideLooks) return null
  const j = pick.job?.looks
  if (!j) return null
  const items = j.allowed ? ALL_LOOKS.filter((x) => j.allowed!.includes(x.id)) : ALL_LOOKS
  const no = (l: PickLook): string => j.no(l, pick.picked)
  const why = no(j.at.value)
  return { items, no, why, now: why ? 'name' : j.at.value, set: (l: PickLook): void => { j.at.value = l } }
})
const shownTitle = computed(() => props.titleText ?? pick.job?.title ?? '')
const doneLabel = computed(() => (pick.job?.doneText ? pick.job.doneText(pick.picked.length) : pick.job?.done ?? ''))
watch(() => pick.picked.length, (n) => { if (!n) open.value = false })
</script>

<template>
  <div v-if="pick.job" class="pk-bar" :class="{ 'is-compact': compact }" data-testid="pick-bar">
    <ul v-if="open && pick.picked.length" class="pk-list" data-testid="pick-list">
      <li v-for="p in pick.picked" :key="p.key"><span>{{ p.name }}</span><button type="button" class="trpg-icon-btn" :aria-label="`去掉 ${p.name}`" @click="pick.drop(p.key)"><Icon name="x" :size="12" /></button></li>
    </ul>
    <div v-if="looks" class="pk-looks" role="group" aria-label="插入为" data-testid="pick-looks"><span>插入为</span>
      <button v-for="l in looks.items" :key="l.id" type="button" class="pk-look" :aria-pressed="looks.now === l.id" :disabled="!!looks.no(l.id)" :title="looks.no(l.id) || undefined" :data-testid="`pick-look-${l.id}`" @click="looks.set(l.id)">{{ l.label }}</button>
      <small v-if="looks.why" class="pk-why">{{ looks.why }}</small>
    </div>
    <p v-if="pick.lost" class="pk-bad" role="alert" data-testid="pick-lost">{{ pick.lost }}</p>
    <p v-else-if="pick.error" class="pk-bad" role="alert" data-testid="pick-error">{{ pick.error }}</p>
    <p v-else-if="pick.note" class="pk-note" role="status">{{ pick.note }}</p>
    <div class="pk-row">
      <span class="pk-title">{{ shownTitle }}</span>
      <button v-if="pick.picked.length" type="button" class="pk-n" :aria-expanded="open" data-testid="pick-count" @click="open = !open">{{ word }} {{ pick.picked.length }}<Icon :name="open ? 'caret-up' : 'caret-down'" :size="12" /></button>
      <span v-else class="pk-n0">{{ word }} 0</span>
      <slot name="act" />
      <span class="pk-gap" />
      <slot name="before-done" />
      <button type="button" class="trpg-btn" data-testid="pick-cancel" @click="pick.cancel()">取消</button>
      <button type="button" class="trpg-btn trpg-btn--primary" :disabled="!pick.ready" :aria-busy="pick.busy || undefined" data-testid="pick-done" @click="emit('finish')">{{ doneLabel }}</button>
    </div>
  </div>
</template>
