<script setup lang="ts">
// 掷完，表的正上方出一行（稿 §5.4.7）：点数、结果、再掷、复制、填进酒馆输入框；长表不用往下找。
import { ref } from 'vue'
import { copyText } from '../../../../host/clipboard'
import { appendToInput } from '../../../../host/input'
import Icon from '../../../kit/Icon.vue'
import type { Rolled } from './use-roll'

const props = defineProps<{ name: string; list: ReadonlyArray<Rolled & { from: string }> }>()
const emit = defineEmits<{ again: []; next: []; close: [] }>()
const said = ref('')
const text = (): string => props.list.map((r) => `${r.from || props.name ? `《${r.from || props.name}》` : ''}掷出 ${r.total}：${r.text}`).join('\n')
async function copy(): Promise<void> { said.value = (await copyText(text())) ? '已复制' : '没能复制' }
function fill(): void { said.value = appendToInput(text()) ? '已填进输入框' : '没找到酒馆的输入框' }
</script>

<template>
  <div class="nw-rolled" role="status" data-testid="note-table-result">
    <div class="nw-rolled__say"><p v-for="(r, i) in list" :key="i"><small v-if="r.from">《{{ r.from }}》</small><b>{{ r.total }}</b>：{{ r.text }}</p></div>
    <div class="nw-rolled__do">
      <button v-if="list.at(-1)?.next" class="nw-btn" type="button" data-testid="note-table-next" @click="emit('next')">接着掷《{{ list.at(-1)!.next!.name }}》</button>
      <button class="nw-btn" type="button" data-testid="note-table-again" @click="said = ''; emit('again')">再掷</button>
      <button class="nw-btn" type="button" @click="copy">复制文字</button>
      <button class="nw-btn" type="button" @click="fill">填入酒馆输入框</button>
      <span v-if="said" class="nw-rolled__said">{{ said }}</span>
      <button class="nw-tb" type="button" aria-label="收起结果" title="收起" data-testid="note-table-result-close" @click="emit('close')"><Icon name="x" :size="14" /></button>
    </div>
  </div>
</template>
