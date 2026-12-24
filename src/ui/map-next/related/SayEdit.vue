<script setup lang="ts">
// 就地改说明（稿 §5.9.7）：回车、点别处就存，Esc 不改，清空就是不要这句。放不下就往下长。行被收走时也存，不丢刚打的字。
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { hush } from '../../kit/hush-keys'

const props = defineProps<{ say: string }>()
/** null = 不改；enter = 按键收的尾，焦点还给树。 */
const emit = defineEmits<{ done: [say: string | null, enter: boolean] }>()
const text = ref(props.say), box = ref<HTMLTextAreaElement | null>(null)
let over = false
function finish(say: string | null, enter = false): void { if (over) return; over = true; emit('done', say === null ? null : say.replace(/\s*\n\s*/g, ' ').trim(), enter) }
function grow(): void { const b = box.value; if (b) { b.style.height = 'auto'; b.style.height = `${b.scrollHeight + 2}px` } }
function key(e: KeyboardEvent): void {
  e.stopPropagation()
  if (e.isComposing || e.keyCode === 229) return
  if (e.key === 'Enter') { e.preventDefault(); finish(text.value, true) } else if (e.key === 'Escape') { e.preventDefault(); hush(e); finish(null, true) }
}
onMounted(() => void nextTick(() => { grow(); box.value?.focus({ preventScroll: true }); box.value?.setSelectionRange(text.value.length, text.value.length); box.value?.scrollIntoView({ block: 'nearest' }) }))
onBeforeUnmount(() => finish(text.value))
</script>

<template>
  <textarea ref="box" v-model="text" class="rl-edit" rows="1" placeholder="写一句说明，可不写" aria-label="说明" data-testid="rel-say-edit" @input="grow" @blur="finish(text)" @keydown="key" @keyup.stop @keypress.stop @click.stop @pointerdown.stop />
</template>
