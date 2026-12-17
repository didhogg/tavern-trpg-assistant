<script setup lang="ts">
// T2 点要素的原地轻命名条（设计 D03-M3 第 4 条）：落点即已写入默认名；Enter / ✓ 改名，Esc / × 保留默认名收起（不删点）；点画布别处 = 自动保存输入并连放下一个。
import { nextTick, ref, watch } from 'vue'
import Icon from '../kit/Icon.vue'
import { useMapTools } from './tools'

const tools = useMapTools()
const input = ref<HTMLInputElement | null>(null)
watch(() => tools.rename?.id, async (id) => { if (!id) return; await nextTick(); input.value?.focus(); input.value?.select() })
</script>

<template>
  <div v-if="tools.rename && tools.rename.screen" class="mn-rename" :style="{ left: tools.rename.screen.x + 'px', top: tools.rename.screen.y - 14 + 'px' }" data-testid="map-rename" @pointerdown.stop @mousedown.stop @click.stop @dblclick.stop>
    <input ref="input" v-model="tools.rename.name" class="mn-rename__in" type="text" maxlength="60" aria-label="要素名称" data-testid="map-rename-input" autocomplete="off" @keydown.enter.prevent.stop="tools.commitRename()" @keydown.esc.prevent.stop="tools.dismissRename()" />
    <button class="mn-rename__btn" type="button" aria-label="确定" title="确定" data-testid="map-rename-ok" @click="tools.commitRename()"><Icon name="check" :size="14" /></button>
    <button class="mn-rename__btn" type="button" aria-label="保留默认名" title="保留默认名" data-testid="map-rename-cancel" @click="tools.dismissRename()"><Icon name="x" :size="14" /></button>
  </div>
</template>
