<script setup lang="ts">
// 素材页列表视图的一行（设计 §R7.3）：缩略图 + 名字 + 位置（分类路径）+ 格式 + 来源 + 大小 + 加入时间。
//   「用在几处」不在行里（那要扫存档，浏览不能每次全库扫描）：点开详情的「用在哪」才查。
import { computed } from 'vue'
import { formatOf, type FormatId } from '../../core/assets/registry/formats'
import type { CatalogItem } from '../../core/assets/catalog'
import Icon from '../kit/Icon.vue'
import AssetPic from './AssetPic.vue'
import { useAssetDisplay } from './display'
import { kb } from './format'
import { svgUrl } from './tiles'

const props = defineProps<{ item: CatalogItem; source: string; missing?: boolean; checked?: boolean; selectable?: boolean; selected?: boolean; tint?: boolean }>()
const emit = defineEmits<{ open: [ev?: MouseEvent]; toggle: [ev?: MouseEvent] }>()
const display = useAssetDisplay(() => (!props.item.svg && props.item.srcs[0] ? { src: props.item.srcs[0], ...(props.item.copy ? { copy: props.item.copy } : {}) } : null))
const url = computed(() => (props.item.svg ? svgUrl(props.item.svg) : display.url.value))
const card = computed(() => props.item.card)
const size = computed(() => card.value?.file?.size ?? card.value?.copy?.size ?? 0)
const added = computed(() => (card.value?.createdAt ? new Date(card.value.createdAt).toLocaleDateString('zh-CN') : ''))
</script>

<template>
  <li class="as-row" :class="{ 'as-row--sel': checked || selected }" data-testid="asset-row" :data-key="item.key">
    <label v-if="selectable" class="as-row__check" @click.stop><input type="checkbox" :checked="checked" :aria-label="`选中 ${item.name}`" data-testid="asset-row-check" @click.stop="emit('toggle', $event)" @change.prevent></label>
    <button class="as-row__btn" type="button" :disabled="false" @click="emit('open', $event)">
      <span class="as-row__thumb"><AssetPic v-if="url" :url="url" shape="square" :tint="tint && !!item.svg" :alt="item.name" /><Icon v-else name="image" :size="16" /></span>
      <span class="as-row__name">{{ item.name }}<small v-if="missing" class="as-row__warn">本机找不到这个文件</small><small v-else-if="item.disabled" class="as-row__warn">{{ item.disabled }}</small></span>
      <span class="as-row__cell">{{ item.sub ?? '' }}</span>
      <span class="as-row__cell">{{ card ? formatOf(card.format as FormatId).label : '图片' }}</span>
      <span class="as-row__cell">{{ source }}</span>
      <span class="as-row__cell">{{ size ? kb(size) : '—' }}</span>
      <span class="as-row__cell">{{ added }}</span>
    </button>
    <slot name="menu" />
  </li>
</template>
