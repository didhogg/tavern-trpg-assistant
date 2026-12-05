<script setup lang="ts">
defineProps<{
  options: Array<{ id: string; name: string; applied: boolean }>
  answer: (value: string | null) => void
}>()
</script>

<template>
  <div class="ps-add-conditions" data-testid="ps-add-conditions">
    <div class="ps-conds">
      <button
        v-for="option in options" :key="option.id" class="ps-cond" type="button" :disabled="option.applied"
        :data-testid="`ps-add-condition-${option.id}`" @click="answer(option.id)">
        {{ option.name }}<small v-if="option.applied">已生效</small>
      </button>
    </div>
    <p v-if="!options.length">暂无可添加的状态。</p>
    <div class="ps-add-conditions-foot"><button class="trpg-btn" type="button" @click="answer(null)">取消</button></div>
  </div>
</template>
