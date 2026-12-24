<script setup lang="ts">
// 点一下卡片或整张，正上方浮出来的一条（稿 §5.4.8）：换样子、打开、删除。小窗里换样子也用这三个按钮。
import Icon from '../../kit/Icon.vue'

defineProps<{ look: 'name' | 'card' | 'full'; /** 只要三个样子的按钮。 */ bare?: boolean; /** 能换成别的。 */ swap?: boolean }>()
const emit = defineEmits<{ look: [l: 'name' | 'card' | 'full']; open: []; swap: []; drop: [] }>()
const LOOKS = [{ id: 'name', label: '名字' }, { id: 'card', label: '卡片' }, { id: 'full', label: '整张' }] as const
</script>

<template>
  <div class="nw-cardbar">
    <div class="nw-mode" role="group" aria-label="样子"><button v-for="l in LOOKS" :key="l.id" type="button" :aria-pressed="look === l.id" :data-testid="`note-look-${l.id}`" @click="look !== l.id && emit('look', l.id)">{{ l.label }}</button></div>
    <template v-if="!bare">
      <button class="nw-tb nw-tb--text" type="button" data-testid="note-card-open" @click="emit('open')">打开</button>
      <button v-if="swap" class="nw-tb nw-tb--text" type="button" data-testid="note-card-swap" @click="emit('swap')">换成别的…</button>
      <button class="nw-tb" type="button" title="删除" aria-label="删除这张卡片" data-testid="note-card-drop" @click="emit('drop')"><Icon name="trash" :size="15" /></button>
    </template>
  </div>
</template>
