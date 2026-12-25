<script setup lang="ts">
// 掷完，表的正上方出这一块（稿 §5.4.15）。外框和按钮只有这一份；中的那行的内容由所在的地方画（#cell）：
//   资料库画条目正文，笔记和右栏画只读的笔记正文，所以名字点得开、限知下盖着的字照旧盖着。没点开的字不进复制和填入。
import { computed, nextTick, onBeforeUnmount, onMounted, onUpdated, ref, shallowRef, watch } from 'vue'
import { copyText } from '../../host/clipboard'
import { appendToInput } from '../../host/input'
import type { Done, DrawnRoll, NextRef } from '../../stores/roll-tables'
import Icon from '../kit/Icon.vue'
import { commentOf, type RollSession } from './session'

const props = defineProps<{ session: RollSession }>()
const emit = defineEmits<{ /** 点了第一层的某一条：滚到中的那一行。 */ see: [row: number] }>()
const list = computed(() => props.session.list.value), ask = computed(() => props.session.ask.value), message = computed(() => props.session.message.value), busy = computed(() => props.session.busy.value)
interface Line { key: string; done: Done; roll: DrawnRoll; depth: number; last: boolean }
const lines = computed(() => {
  const out: Line[] = []
  const walk = (done: Done, depth: number, at: string): void => {
    done.rolls.forEach((roll, i) => out.push({ key: `${at}.${i}`, done, roll, depth, last: i === done.rolls.length - 1 }))
    done.subs.forEach((s, i) => walk(s, depth + 1, `${at}-${i}`))
  }
  list.value.forEach((d, i) => walk(d, 0, String(i)))
  return out
})
const picks = ref<number[]>([])
watch(ask, (a) => { if (a?.drawn.status === 'needs-input') picks.value = a.drawn.prompts.map((p) => p.default) })
const said = ref('')
watch(list, () => { said.value = '' })

// 现在屏幕上每一条露着什么字、还有没有盖着的：跟着画面走（点开、盖回去、资料慢一拍读出来）
const root = ref<HTMLElement | null>(null)
const seen = shallowRef<Record<string, { text: string; covered: boolean }>>({})
function read(): void {
  const out: Record<string, { text: string; covered: boolean }> = {}
  for (const line of root.value?.querySelectorAll<HTMLElement>('[data-line]') ?? []) {
    const cells = [...line.querySelectorAll<HTMLElement>('[data-cell]')].map((c) => {
      let t = c.innerText
      for (const h of c.querySelectorAll<HTMLElement>('[data-hidden]')) if (h.innerText) t = t.replace(h.innerText, '')
      return t.replace(/\s+/g, ' ').trim()
    })
    out[line.dataset.line!] = { text: cells.filter(Boolean).join('；'), covered: !!line.querySelector('[data-hidden]') }
  }
  if (JSON.stringify(out) !== JSON.stringify(seen.value)) seen.value = out
}
let watcher: MutationObserver | null = null
function follow(): void {
  watcher?.disconnect()
  if (!root.value) return
  watcher = new MutationObserver(read)
  watcher.observe(root.value, { subtree: true, childList: true, characterData: true })
  read()
}
watch(root, follow)
onMounted(follow)
onUpdated(() => void nextTick(read))
onBeforeUnmount(() => watcher?.disconnect())

const ready = computed(() => lines.value.flatMap((l) => {
  if (l.roll.row === null) return [{ done: l.done, roll: l.roll, text: '这个号没写' }]
  const s = seen.value[l.key]
  return !s || (!s.text && s.covered) ? [] : [{ done: l.done, roll: l.roll, text: s.text || '（空的）' }]
}))
const open = (done: Done): boolean => lines.value.filter((l) => l.done === done).every((l) => !seen.value[l.key]?.covered)
/** 还能接着掷的：写在盖着的字里的，点开以后才给。 */
const nexts = computed(() => [...new Set(lines.value.map((l) => l.done))].flatMap((done) => done.next.filter((n: NextRef) => !n.hidden || open(done)).map((n) => ({ done, n }))))
const unstruck = computed(() => lines.value.some((l) => l.done.unstruck))
async function copy(): Promise<void> { said.value = (await copyText(commentOf(ready.value))) ? '已复制' : '没能复制' }
function fill(): void { said.value = appendToInput(commentOf(ready.value)) ? '已填进输入框' : '没找到酒馆的输入框' }
function see(l: Line, e: Event): void { if (!l.depth && l.roll.row !== null && !(e.target as HTMLElement).closest('button, a, input, .nw-pill, [data-hidden]')) emit('see', l.roll.row) }
</script>

<template>
  <div v-if="list.length || ask || message" ref="root" class="trt-res" role="status" data-testid="roll-result" @click.stop @dblclick.stop>
    <div v-for="l in lines" :key="l.key" class="trt-line" :style="l.depth ? { marginLeft: `${l.depth * 14}px` } : undefined" :data-line="l.key" :data-depth="l.depth" data-testid="roll-line" @click="see(l, $event)">
      <div class="trt-line__say">
        <span class="trt-line__head"><template v-if="l.depth">└ <template v-if="l.done.name">《{{ l.done.name }}》</template></template><template v-if="l.roll.column">{{ l.roll.column }} · </template>掷出 <b>{{ l.roll.total }}</b>：</span>
        <span v-if="l.roll.row === null">这个号没写</span>
        <template v-else><div v-for="(c, j) in l.roll.cells" :key="j" class="trt-line__cell" data-cell><slot name="cell" :cell="c" :done="l.done" /></div></template>
      </div>
      <template v-if="l.last"><p v-for="n in l.done.notes" :key="n" class="trt-res__why" data-testid="roll-stopped">{{ n }}</p></template>
    </div>
    <template v-if="ask?.drawn.status === 'choose'">
      <b>这张表有几种骰法，先选一种</b>
      <div class="trt-res__do"><button v-for="(o, i) in ask.drawn.options" :key="i" class="trpg-btn trpg-btn--small" type="button" @click="ask.run({ formulaIndex: i })">{{ o.formula }}</button></div>
    </template>
    <template v-else-if="ask?.drawn.status === 'needs-input'">
      <b>这张表的骰子需要你填数</b>
      <label v-for="(p, i) in ask.drawn.prompts" :key="i" class="lib-numbox"><span>{{ p.title ?? `第 ${i + 1} 个数` }} =</span><input v-model.number="picks[i]" type="number" :min="p.min" :max="p.max ?? undefined" class="trpg-input" style="width: 80px" /></label>
      <div class="trt-res__do"><button class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" @click="ask.run({ promptValues: picks })">掷</button></div>
    </template>
    <p v-if="message" class="trt-res__why" data-testid="roll-message">{{ message }}</p>
    <p v-if="unstruck" class="trt-res__why">这个窗口只能查看，没有划掉</p>
    <div class="trt-res__do">
      <template v-if="list.length">
        <button v-for="x in nexts" :key="`${x.n.key}`" class="trpg-btn trpg-btn--small" type="button" :disabled="busy" data-testid="roll-next" @click="session.next(x.done, x.n)">接着掷《{{ x.n.name }}》</button>
        <button class="trpg-btn trpg-btn--small" type="button" :disabled="busy" data-testid="roll-again" @click="session.again()">再掷</button>
        <button class="trpg-btn trpg-btn--small" type="button" :disabled="busy || session.usedUp()" data-testid="roll-more" @click="session.more()">＋再抽一条</button>
        <button class="trpg-btn trpg-btn--small" type="button" :disabled="!ready.length" data-testid="roll-copy" @click="copy"><Icon name="copy" :size="14" /><span>复制<span class="trt-long">文字</span></span></button>
        <button class="trpg-btn trpg-btn--small" type="button" :disabled="!ready.length" data-testid="roll-fill" @click="fill"><span>填入酒馆<span class="trt-long">输入框</span></span></button>
        <span v-if="said" class="trt-res__why">{{ said }}</span>
      </template>
      <button class="trpg-icon-btn trt-res__x" type="button" aria-label="收起结果" title="收起" data-testid="roll-close" @click="session.close()"><Icon name="x" :size="14" /></button>
    </div>
  </div>
</template>
