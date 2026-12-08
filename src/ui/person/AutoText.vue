<script setup lang="ts">
// 常驻文字框（驾驶员 12-08：笔记、背景的文字不要「编辑 / 保存 / 撤销」，直接一个能打字的框）。
// 自动存三个时机：离开输入框 · 停手 2 秒 · 页面被关掉时还有没存的。存成功在右下角淡淡写「已保存」，没存上写「没存上」（原因由写入那边弹提示条）。
// 重读人物回来的新值不会冲掉正在打的字：框里有光标时只认自己的草稿，离开后再跟着数据走。
// 页头 ↺ 照样能撤回（写入经人物 store 的静音写入，进撤销栈但不弹提示条）。
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { usePersonStore } from '../../stores/person'

const props = withDefaults(defineProps<{
  text: string
  /** 存：返回 false = 没存上。 */
  save: (text: string) => Promise<boolean | void>
  single?: boolean
  placeholder?: string
  readOnly?: boolean
  testid?: string
  label: string
  minRows?: number
}>(), { single: false, placeholder: '', readOnly: false, testid: undefined, minRows: 3 })
const emit = defineEmits<{ enter: [] }>()
const person = usePersonStore()
const owner = person.id
const draft = ref(props.text)
const saved = ref(props.text)
const focused = ref(false)
const state = ref<'' | 'saved' | 'failed'>('')
const box = ref<HTMLTextAreaElement | HTMLInputElement | null>(null)
let idle: ReturnType<typeof setTimeout> | undefined
let fade: ReturnType<typeof setTimeout> | undefined

function fit(): void {
  const el = box.value
  if (!el || props.single) return
  el.style.height = 'auto'
  el.style.height = `${el.scrollHeight + 2}px`
}
watch(() => props.text, (v) => {
  saved.value = v
  if (!focused.value) { draft.value = v; void nextTick(fit) }
})
onMounted(fit)

async function commit(): Promise<void> {
  clearTimeout(idle)
  if (props.readOnly || draft.value === saved.value) return
  const text = draft.value
  const before = saved.value
  saved.value = text
  const ok = (await props.save(text)) !== false
  if (!ok) { saved.value = before; state.value = 'failed'; return }
  state.value = 'saved'
  clearTimeout(fade)
  fade = setTimeout(() => { if (state.value === 'saved') state.value = '' }, 1600)
}
function onInput(): void {
  state.value = ''
  fit()
  clearTimeout(idle)
  idle = setTimeout(() => void commit(), 2000)
}
function onBlur(): void { focused.value = false; void commit() }
// 页面关掉时还有没存的：只在还是同一个人物时存（换了人就不能写到别人身上）
onBeforeUnmount(() => {
  clearTimeout(idle); clearTimeout(fade)
  if (draft.value !== saved.value && person.id === owner && !props.readOnly) void props.save(draft.value)
})
defineExpose({ focus: () => box.value?.focus() })
</script>

<template>
  <div class="ps-auto" :data-state="state || undefined">
    <input
      v-if="single" ref="box" v-model="draft" class="trpg-input ps-auto-box" :placeholder="placeholder" :readonly="readOnly" :aria-label="label" :data-testid="testid"
      @focus="focused = true" @blur="onBlur" @input="onInput" @keydown.enter.prevent="emit('enter')">
    <textarea
      v-else ref="box" v-model="draft" class="trpg-input ps-auto-box" :rows="minRows" :placeholder="placeholder" :readonly="readOnly" :aria-label="label" :data-testid="testid"
      @focus="focused = true" @blur="onBlur" @input="onInput" />
    <small v-if="state" class="ps-auto-state" role="status">{{ state === 'saved' ? '已保存' : '没存上' }}</small>
  </div>
</template>
