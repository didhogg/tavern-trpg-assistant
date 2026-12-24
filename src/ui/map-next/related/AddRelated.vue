<script setup lang="ts">
// 页签行右边的 ＋（稿 §5.9.6 的表）：去哪挑，看停在哪一块。空态里的按钮走的是同一份（relatedAdd）。
import Icon from '../../kit/Icon.vue'
import MoreMenu from '../../kit/MoreMenu.vue'
import type { HolderRef } from '../../../core/map/refs'
import { ADD_LABEL, OTHER_ADD, useAddRelated } from './add-related'
import type { BlockId } from './use-links'

const props = defineProps<{ holder: HolderRef; block: BlockId; /** 给谁加：写在挑的那一条上。 */ title?: string }>()
const add = useAddRelated(() => props.holder, () => props.title)
</script>

<template>
  <MoreMenu v-if="block === 'other'" label="加关联" icon="plus" :items="OTHER_ADD" testid="rel-add" @select="add.other" />
  <button v-else class="trpg-icon-btn" type="button" :aria-label="ADD_LABEL[block]" :title="ADD_LABEL[block]" data-testid="rel-add" @click="add.go(block)"><Icon name="plus" :size="16" /></button>
</template>
