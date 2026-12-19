<script setup lang="ts">
// 素材页列表视图的一行（设计 §9.5.1：大图标 / 列表两种显示）：小图 + 名字 + 格式、大小、来源、用途。
//   「用在几处」不在行里（那要扫存档，浏览不能每次全库扫描）：点开详情的「用在哪」才查。
import { computed } from 'vue'
import { formatOf, type FormatId } from '../../core/assets/registry/formats'
import { useDef } from '../../core/assets/registry/uses'
import type { AssetCard } from '../../core/assets/records'
import Icon from '../kit/Icon.vue'
import AssetPic from './AssetPic.vue'
import { kb } from './asset-lib'
import { useAssetDisplay } from './display'

const props = defineProps<{ card: AssetCard; source: string; missing?: boolean; checked?: boolean; selectable?: boolean }>()
const emit = defineEmits<{ open: [ev?: MouseEvent]; toggle: [ev?: MouseEvent] }>()
const src = computed(() => props.card.file?.src ?? (props.card.source.kind === 'online' ? props.card.source.url : props.card.source.kind === 'library' ? props.card.source.candidates[0] ?? '' : ''))
const display = useAssetDisplay(() => (src.value ? { src: src.value, ...(props.card.copy ? { copy: props.card.copy.src } : {}) } : null))
const size = computed(() => props.card.file?.size ?? props.card.copy?.size ?? 0)
const uses = computed(() => props.card.uses.map((u) => useDef(u.use)?.label ?? u.use).join('、') || '未定用途')
</script>

<template>
  <li class="as-row" :class="{ 'as-row--sel': checked }" data-testid="asset-row" :data-id="card.id">
    <label v-if="selectable" class="as-row__check" @click.stop><input type="checkbox" :checked="checked" :aria-label="`选中 ${card.name}`" data-testid="asset-row-check" @click.stop="emit('toggle', $event)" @change.prevent></label>
    <button class="as-row__btn" type="button" @click="emit('open', $event)">
      <span class="as-row__thumb"><AssetPic v-if="display.url.value" :url="display.url.value" shape="square" :alt="card.name" /><Icon v-else name="image" :size="16" /></span>
      <span class="as-row__name">{{ card.name }}<small v-if="missing" class="as-row__warn">本机找不到这个文件</small><small v-else-if="card.health?.ok === false" class="as-row__warn">读不到</small></span>
      <span class="as-row__cell">{{ formatOf(card.format as FormatId).label }}</span>
      <span class="as-row__cell">{{ size ? kb(size) : '—' }}</span>
      <span class="as-row__cell">{{ source }}</span>
      <span class="as-row__cell">{{ uses }}</span>
    </button>
    <slot name="menu" />
  </li>
</template>
