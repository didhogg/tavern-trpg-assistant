<script setup lang="ts">
// 「随机表」两项（稿 §5.4.15）：抽过的要不要划掉、子表要不要一次掷完。资料库表的 ⋯ 和笔记整张表的菜单共用。
defineProps<{ once: boolean; all: boolean }>()
defineEmits<{ set: [option: 'once' | 'all', on: boolean] }>()
const ROWS = [{ key: 'once', label: '抽过的', off: '还能抽', on: '划掉' }, { key: 'all', label: '子表', off: '点了才掷', on: '一次掷完' }] as const
</script>

<template>
  <div class="trt-opts" data-testid="table-options">
    <p class="trt-opts__title">随机表</p>
    <div v-for="r in ROWS" :key="r.key" class="trt-opts__row">
      <span>{{ r.label }}</span>
      <span class="trt-seg" role="group" :aria-label="r.label">
        <button type="button" :aria-pressed="!(r.key === 'once' ? once : all)" :data-testid="`table-${r.key}-off`" @click="$emit('set', r.key, false)">{{ r.off }}</button>
        <button type="button" :aria-pressed="r.key === 'once' ? once : all" :data-testid="`table-${r.key}-on`" @click="$emit('set', r.key, true)">{{ r.on }}</button>
      </span>
    </div>
  </div>
</template>
