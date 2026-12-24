<script setup lang="ts">
// 掷完，表的正上方出一行（稿 §5.4.7）：点数、结果、再掷、复制、填进酒馆输入框；长表不用往下找。
//   限知下中的那行有盖着的字，这里也盖着，点一下露出来，再点一下盖回去；没露出来的不进复制和填入。
import { computed, ref, watch } from 'vue'
import { copyText } from '../../../../host/clipboard'
import { appendToInput } from '../../../../host/input'
import Icon from '../../../kit/Icon.vue'
import type { Rolled } from './use-roll'

const props = defineProps<{ name: string; list: ReadonlyArray<Rolled & { from: string }> }>()
const emit = defineEmits<{ again: []; next: []; close: []; /** 点结果：滚到中的那一行。 */ see: [] }>()
const said = ref(''), open = ref<ReadonlySet<string>>(new Set())
watch(() => props.list[0], () => { open.value = new Set(); said.value = '' })
function flip(keys: string[]): void { const s = new Set(open.value); for (const k of keys) if (s.has(k)) s.delete(k); else s.add(k); open.value = s; said.value = '' }
/** 每次掷出来的一行：能给的字、哪几段还盖着。 */
const rows = computed(() => props.list.map((r, i) => {
  const cells = r.cells.map((c, j) => c.map((p, k) => { const key = `${i}.${j}.${k}`; return { ...p, key, covered: p.hidden && !open.value.has(key), len: Math.min(60, p.text.trim().length) } }))
  const parts = cells.flat(), text = r.row === null ? '这个号没写' : cells.map((c) => c.filter((p) => !p.covered).map((p) => p.text).join('').trim()).filter(Boolean).join('；')
  return { from: r.from, total: r.total, cells, text, shut: !text && parts.some((p) => p.covered) ? parts.filter((p) => p.covered).map((p) => p.key) : null }
}))
const ready = computed(() => rows.value.filter((r) => !r.shut)), next = computed(() => { const i = props.list.length - 1, n = props.list[i]?.next; return n && (!n.hidden || rows.value[i]!.cells.flat().every((p) => !p.covered)) ? n : null })
const text = (): string => ready.value.map((r) => `${r.from || props.name ? `《${r.from || props.name}》` : ''}掷出 ${r.total}：${r.text || '（空的）'}`).join('\n')
async function copy(): Promise<void> { said.value = (await copyText(text())) ? '已复制' : '没能复制' }
function fill(): void { said.value = appendToInput(text()) ? '已填进输入框' : '没找到酒馆的输入框' }
</script>

<template>
  <div class="nw-rolled" role="status" data-testid="note-table-result">
    <div class="nw-rolled__say" title="点一下看是哪一行" @click="(e) => { if (!(e.target as HTMLElement).closest('button, a, .nw-pill')) emit('see') }">
      <p v-for="(r, i) in rows" :key="i"><small v-if="r.from">《{{ r.from }}》</small><b>{{ r.total }}</b>：<button v-if="r.shut" class="nw-rolled__shut" type="button" data-testid="note-table-shut" @click="flip(r.shut)">盖着，点开看</button><template v-else-if="r.cells.length"><template v-for="(c, j) in r.cells" :key="j"><template v-if="j">；</template><template v-for="p in c" :key="p.key"><span v-if="p.covered" class="nw-hole" role="button" tabindex="0" aria-label="秘密，按回车显示" title="秘密，点一下显示" data-testid="note-table-hole" @click="flip([p.key])" @keydown.enter.prevent="flip([p.key])" @keydown.space.prevent="flip([p.key])"><i v-for="n in p.len" :key="n" /></span><span v-else-if="p.hidden" class="nw-secret" title="点一下盖回去" @click="flip([p.key])">{{ p.text }}</span><template v-else>{{ p.text }}</template></template></template></template><template v-else>{{ r.text || '（空的）' }}</template></p>
    </div>
    <div class="nw-rolled__do">
      <button v-if="next" class="nw-btn" type="button" data-testid="note-table-next" @click="emit('next')">接着掷《{{ next.name }}》</button>
      <button class="nw-btn" type="button" data-testid="note-table-again" @click="emit('again')">再掷</button>
      <button class="nw-btn" type="button" :disabled="!ready.length" data-testid="note-table-copy" @click="copy">复制<span class="nw-long">文字</span></button>
      <button class="nw-btn" type="button" :disabled="!ready.length" data-testid="note-table-fill" @click="fill">填入酒馆<span class="nw-long">输入框</span></button>
      <span v-if="said" class="nw-rolled__said">{{ said }}</span>
      <button class="nw-tb" type="button" aria-label="收起结果" title="收起" data-testid="note-table-result-close" @click="emit('close')"><Icon name="x" :size="14" /></button>
    </div>
  </div>
</template>
