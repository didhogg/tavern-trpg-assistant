<script setup lang="ts">
// 一条记录的原文：纯文本节点显示，不解释里面的任何东西。
defineProps<{ value: unknown }>()
</script>

<template>
  <pre class="mn-extras__raw" data-testid="pack-raw">{{ JSON.stringify(value, null, 2) }}</pre>
</template>
