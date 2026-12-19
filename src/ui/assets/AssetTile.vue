<script setup lang="ts">
// 素材小卡 A15（设计 §10.4）：形状随当前用途（棋子圆、头像竖 3:4、图标方），名字一行（超长省略，悬停看全名），
//   右下角只显示这个用途最关键的一项；悬停浅底、键盘聚焦焦点环、选中主色双环、格式不合适整卡变灰（悬停写原因，仍可看大图）。
//   图只在进入屏幕时才取（资料库区几百张不一次拉）；候选地址按顺序试。
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { UseDef } from '../../core/assets/registry/uses'
import Icon from '../kit/Icon.vue'
import AssetPic from './AssetPic.vue'
import { useAssetDisplay } from './display'
import { svgUrl, type Tile } from './tiles'

const props = defineProps<{ tile: Tile; use: UseDef; selected?: boolean; tint?: boolean; /** 素材页多选：显示勾选框（悬停或已有选中时），勾选状态由调用方管。 */ selectable?: boolean; checked?: boolean; draggable?: boolean }>()
const emit = defineEmits<{ select: [ev?: MouseEvent]; use: []; preview: []; toggle: [ev?: MouseEvent]; dragstart: [ev: DragEvent] }>()
const root = ref<HTMLElement | null>(null)
const visible = ref(false)
let io: IntersectionObserver | null = null
onMounted(() => {
  if (typeof IntersectionObserver === 'undefined' || !root.value) { visible.value = true; return }
  io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { visible.value = true; io?.disconnect() } }, { rootMargin: '120px' })
  io.observe(root.value)
})
onBeforeUnmount(() => io?.disconnect())

const idx = ref(0)
const local = computed(() => (visible.value && !props.tile.svg ? { src: props.tile.srcs[Math.min(idx.value, props.tile.srcs.length - 1)] ?? '', ...(props.tile.copy ? { copy: props.tile.copy } : {}) } : null))
const display = useAssetDisplay(() => (local.value?.src ? local.value : null))
const url = computed(() => (props.tile.svg ? svgUrl(props.tile.svg) : display.url.value))
const failed = computed(() => !props.tile.svg && visible.value && (display.state.value === 'unreadable' || display.state.value === 'file-missing'))
// 当前候选读不到就换下一个
watch(failed, (f) => { if (f && idx.value < props.tile.srcs.length - 1) idx.value++ })
const allFailed = computed(() => failed.value && idx.value >= props.tile.srcs.length - 1)
const shape = computed(() => props.use.shape)
// 来源不再画在图上：悬停灰色提示里写（名字 + 来源）；不能用时写原因
const SRC: Record<string, string> = { link: '网址', library: '资料库', builtin: '内置', own: '地图自带' }
const tip = computed(() => [props.tile.name, props.tile.badge ? SRC[props.tile.badge] : '', props.tile.disabled ? `不能用：${props.tile.disabled}` : ''].filter(Boolean).join('\n'))
</script>

<template>
  <div ref="root" class="as-tile" :class="[`as-tile--${shape}`, { 'as-tile--sel': selected || checked, 'as-tile--off': !!tile.disabled, 'as-tile--multi': selectable }]" :title="tip" :data-source="tile.badge || undefined" :data-testid="`asset-tile`" :data-key="tile.key" :draggable="draggable ? 'true' : undefined" @dragstart="draggable && emit('dragstart', $event)">
    <button class="as-tile__btn" type="button" :aria-pressed="selected ? 'true' : 'false'" :aria-label="`${tile.name}${tile.sub ? `，${tile.sub}` : ''}${tile.disabled ? `（不能用：${tile.disabled}）` : ''}`" @click="emit('select', $event)" @dblclick="!tile.disabled && emit('use')">
      <span class="as-tile__img">
        <AssetPic v-if="url" :url="url" :shape="shape" :tint="tint && !!tile.svg" :alt="tile.name" />
        <span v-else-if="allFailed" class="as-tile__gone" aria-hidden="true"><Icon name="image" :size="18" /></span>
        <span v-else class="as-tile__skeleton" aria-hidden="true" />
        <small v-if="tile.corner" class="as-tile__corner">{{ tile.corner }}</small>
        <small v-if="tile.saved" class="as-tile__saved" data-testid="asset-tile-saved">已存</small>
      </span>
      <span class="as-tile__name">{{ tile.name }}</span>
      <span v-if="tile.sub" class="as-tile__sub">{{ tile.sub }}</span>
    </button>
    <label v-if="selectable" class="as-tile__check" :title="`选中「${tile.name}」`" @click.stop><input type="checkbox" :checked="checked" :aria-label="`选中 ${tile.name}`" data-testid="asset-tile-check" @click.stop="emit('toggle', $event)" @change.prevent></label>
    <slot name="menu" />
  </div>
</template>
