<script setup lang="ts">
// 名字显示在哪就在哪改（稿 §5.1.3）：点一下变格子、全选；回车或离开就存，Esc 不要，空着等于没改；选字中的回车不算；拖选文字不算点。
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useToastStore } from '../../../stores/toast'
import { hush } from '../../kit/hush-keys'

const props = defineProps<{ name: string; save?: (s: string) => void | Promise<void>; /** 能清空。 */ blankOk?: boolean; /** 不能改的原因。 */ why?: string; /** 在图上编辑：一直是格子。 */ always?: boolean; /** 刚画完：光标直接进来。 */ fresh?: boolean }>()
const emit = defineEmits<{ took: [] }>()
const open = ref(false), draft = ref(props.name), bad = ref(''), field = ref<HTMLTextAreaElement | null>(null), word = ref<HTMLElement | null>(null)
const toast = useToastStore()
let down = { x: 0, y: 0 }, dropped = false
const fit = (): void => { const el = field.value; if (el) { el.style.height = 'auto'; el.style.height = `${el.scrollHeight + 2}px` } }
function start(): void {
  if (!props.save) return
  draft.value = props.name; bad.value = ''; open.value = true; dropped = false
  void nextTick(() => { fit(); field.value?.focus({ preventScroll: true }); field.value?.select() })
}
const tap = (e: MouseEvent): void => { if (Math.hypot(e.clientX - down.x, e.clientY - down.y) < 4) start() }
async function commit(): Promise<void> {
  if (dropped) { dropped = false; return }
  const s = draft.value.replace(/\s+/g, ' ').trim()
  if ((!s && !props.blankOk) || s === props.name) { draft.value = props.name; bad.value = ''; open.value = false; return }
  try { await props.save?.(s); bad.value = ''; open.value = false } catch (e) { bad.value = `没存上：${e instanceof Error ? e.message : String(e)}` }
}
function key(e: KeyboardEvent): void {
  e.stopPropagation()
  if (e.isComposing || e.keyCode === 229) return
  if (e.key === 'Enter') { e.preventDefault(); void commit().then(() => { if (!bad.value) { if (props.always) field.value?.blur(); else void nextTick(() => word.value?.focus({ preventScroll: true })) } }) }
  else if (e.key === 'Escape') { e.preventDefault(); hush(e); dropped = true; draft.value = props.name; bad.value = ''; open.value = false; field.value?.blur(); dropped = false; void nextTick(() => word.value?.focus({ preventScroll: true })) }
}
watch(() => props.name, (n, was) => { if (!open.value || draft.value === was) { draft.value = n; void nextTick(fit) } })
watch(() => props.always, () => void nextTick(fit), { immediate: true })
watch(() => props.fresh, (f) => { if (f) { start(); emit('took') } }, { immediate: true })
/** 填到一半点了别的：先存上再换过去；没存上弹出来说。 */
onBeforeUnmount(() => { if (open.value && !dropped) void commit().then(() => { if (bad.value) toast.push('error', bad.value) }) })
defineExpose({ start })
</script>

<template>
  <span v-if="save && (open || always)" class="ob-field">
    <textarea ref="field" v-model="draft" class="ob-in" rows="1" maxlength="80" aria-label="名字" data-testid="object-name-in" @focus="open = true" @input="fit(); bad = ''" @keydown="key" @keyup.stop @keypress.stop @blur="commit" />
    <small v-if="bad" class="ob-bad" role="alert">{{ bad }}</small>
  </span>
  <strong v-else-if="save" ref="word" class="ob-name is-edit" role="button" tabindex="0" title="点一下改名" data-testid="object-name" @pointerdown="down = { x: $event.clientX, y: $event.clientY }" @click="tap" @keydown.enter.prevent.stop="start" @keydown.f2.prevent.stop="start" @keydown.space.prevent.stop="start">{{ name }}</strong>
  <strong v-else class="ob-name" :title="why" data-testid="object-name">{{ name }}</strong>
</template>
