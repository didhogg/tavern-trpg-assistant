<script setup lang="ts">
// 「按住能拖到图上」的记号：拖动点加圆棋子，左栏和右栏【关联】同一个（设计稿 §5.9 第 2 条）。人物行把现有头像放进插槽。
//   这里只画和取图；按住拖由外面那一行接（place-source.ts + placing.ts startDrag）。
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import Icon from '../../kit/Icon.vue'
import { entryLook, loadFacts } from './place-source'
import TokenFace from './TokenFace.vue'

const props = defineProps<{ entry?: { set: string; prop: string; hash: string }; name?: string }>()
const root = ref<HTMLElement | null>(null), look = computed(() => (props.entry ? entryLook(props.entry, props.name ?? '') : null))
let seen: IntersectionObserver | null = null
onMounted(() => {
  if (!props.entry || !root.value) return
  if (typeof IntersectionObserver !== 'function') { loadFacts(props.entry); return }
  seen = new IntersectionObserver((list) => { if (list.some((x) => x.isIntersecting) && props.entry) { loadFacts(props.entry); seen?.disconnect() } })
  seen.observe(root.value)
})
onBeforeUnmount(() => seen?.disconnect())
</script>

<template>
  <span ref="root" class="mn-place" data-place title="按住拖到地图上"><Icon name="dots-six-vertical" :size="12" class="mn-place__grip" /><slot><TokenFace v-if="look" :look="look" /></slot></span>
</template>
