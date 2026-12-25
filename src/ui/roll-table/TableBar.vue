<script setup lang="ts">
// 表上面那一行：开了划掉的写「剩 2 / 4」和 [重新开始抽]；资料库的表右边再有一个 ⋯。
import { computed, inject } from 'vue'
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui'
import { useRollTablesStore, type TableRef } from '../../stores/roll-tables'
import { useToastStore } from '../../stores/toast'
import Icon from '../kit/Icon.vue'
import { hush } from '../kit/hush-keys'
import TableOptions from './TableOptions.vue'

const props = defineProps<{ tableRef: TableRef; /** 资料库的表：能改设置。 */ menu?: boolean }>()
const store = useRollTablesStore(), toast = useToastStore()
const portalTarget = inject<HTMLElement | undefined>('portalTarget', undefined)
const state = computed(() => store.stateOf(props.tableRef))
const options = computed(() => !!props.menu && store.writable && !props.tableRef.table.isNameGenerator)
function restart(): void {
  const back = store.restart(props.tableRef)
  toast.push('success', '重新开始抽了', { actions: [{ label: '撤销', run: back }] })
}
</script>

<template>
  <div v-if="state.once || options" class="trt-bar">
    <template v-if="state.once">
      <span data-testid="table-left">{{ state.total && !state.left ? '都抽过了' : `剩 ${state.left} / ${state.total}` }}</span>
      <button v-if="store.writable" class="trpg-btn trpg-btn--small" type="button" :disabled="state.left === state.total" data-testid="table-restart" @click="restart">重新开始抽</button>
    </template>
    <PopoverRoot v-if="options">
      <PopoverTrigger class="trpg-icon-btn trt-bar__more" aria-label="这张表的更多操作" data-testid="table-menu"><Icon name="dots-three" :size="18" /></PopoverTrigger>
      <PopoverPortal :to="portalTarget">
        <PopoverContent class="trpg-dropdown trt-pop" align="end" :side-offset="4" :collision-padding="8" data-hush @keydown="hush"><TableOptions :once="state.once" :all="state.all" @set="(k, on) => store.setOption(tableRef, k, on)" /></PopoverContent>
      </PopoverPortal>
    </PopoverRoot>
  </div>
</template>
