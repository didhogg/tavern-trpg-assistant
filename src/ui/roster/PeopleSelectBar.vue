<script setup lang="ts">
import type { CheckKind } from '../../rules/kernel/checks'
import type { RestKind } from '../../rules/kernel/rest'
import { CATEGORIES } from '../../stores/roster'
import Icon from '../kit/Icon.vue'
import MoreMenu from '../kit/MoreMenu.vue'

defineProps<{ count: number; total: number; trash: boolean; disabled: boolean }>()
const emit = defineEmits<{ all: []; move: [category: string]; copy: []; remove: []; restore: []; roll: [kind: CheckKind]; rest: [kind: RestKind] }>()
const GROUP_ITEMS: Array<{ key: CheckKind; label: string }> = [
  { key: 'initiative', label: '群体先攻' },
  { key: 'save', label: '群体豁免' },
  { key: 'skill', label: '群体技能检定' },
  { key: 'ability', label: '群体属性检定' },
]
const REST_ITEMS: Array<{ key: RestKind; label: string }> = [
  { key: 'short', label: '群体短休' },
  { key: 'long', label: '群体长休' },
]
</script>

<template>
  <div class="pp-selbar" role="toolbar" aria-label="多选操作">
    <span class="pp-selbar__n">已选 {{ count }} 个</span>
    <button class="trpg-btn trpg-btn--small" type="button" :disabled="count === total" @click="emit('all')">全选{{ trash ? '' : '这一类' }}</button>
    <span class="pp-selbar__gap" />
    <template v-if="trash">
      <button class="trpg-btn trpg-btn--small" type="button" :disabled="disabled || !count" @click="emit('restore')">恢复</button>
      <button class="trpg-btn trpg-btn--small trpg-btn--danger" type="button" :disabled="disabled || !count" @click="emit('remove')"><Icon name="trash" :size="14" />彻底删除</button>
    </template>
    <template v-else>
      <MoreMenu label="群体掷骰" text="群体掷骰" testid="pp-sel-roll" :items="GROUP_ITEMS.map((i) => ({ ...i, disabled: !count }))" @select="(k) => emit('roll', k as CheckKind)" />
      <MoreMenu label="群体休息" text="群体休息" testid="pp-sel-rest" :items="REST_ITEMS.map((i) => ({ ...i, disabled: disabled || !count }))" @select="(k) => emit('rest', k as RestKind)" />
      <MoreMenu label="移到" text="移到" :items="CATEGORIES.map((c) => ({ key: c.id, label: c.label, disabled: disabled || !count }))" @select="(k) => emit('move', k)" />
      <button class="trpg-btn trpg-btn--small" type="button" :disabled="disabled || !count" @click="emit('copy')">复制</button>
      <button class="trpg-btn trpg-btn--small trpg-btn--danger" type="button" :disabled="disabled || !count" @click="emit('remove')"><Icon name="trash" :size="14" />删除</button>
    </template>
  </div>
</template>
