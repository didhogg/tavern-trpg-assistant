<script setup lang="ts">
// 背景 / 日志页的文字卡（线框 p6-12 原地编辑，照 Tidy5e DescriptionControls）：卡头名字 + 复制 + ✎；点 ✎ 卡里变输入区，[取消][保存]；没写的卡可以收起成「＋ 名字」。
// 12-08 背景页重做：removable = 卡头多一个 🗑「清空」（清空后这张卡收回成「＋」）；editText = 编辑框里的起点和显示的文字不同时给（带格式的传记：显示文字、编辑框里是原始格式代码）；
// 没改动就点保存 = 当作取消；取消 / 保存 / 清空都会通知外面（外面据此把「刚点了＋」的空卡收回）。
import { nextTick, ref } from 'vue'
import Icon from '../kit/Icon.vue'

const props = defineProps<{ title: string; text: string; readOnly?: boolean; single?: boolean; placeholder?: string; testid?: string; removable?: boolean; editText?: string; hint?: string }>()
const emit = defineEmits<{ save: [text: string]; cancel: []; remove: [] }>()
const editing = ref(false)
const draft = ref('')
const box = ref<HTMLTextAreaElement | HTMLInputElement | null>(null)
const source = (): string => props.editText ?? props.text
async function start(): Promise<void> { draft.value = source(); editing.value = true; await nextTick(); box.value?.focus() }
function cancel(): void { editing.value = false; emit('cancel') }
function save(): void {
  if (draft.value === source()) { cancel(); return }
  editing.value = false
  emit('save', draft.value)
}
const copied = ref(false)
async function copy(): Promise<void> {
  try { await navigator.clipboard.writeText(props.text); copied.value = true; setTimeout(() => { copied.value = false }, 1500) } catch (e) { console.warn('复制没成功', e) }
}
defineExpose({ start })
</script>

<template>
  <section class="ps-text-card" :data-editing="editing || undefined" :data-testid="testid">
    <header class="ps-grp-head"><b>{{ title }}</b><button v-if="text && !single" class="trpg-icon-btn ps-text-pen" type="button" :aria-label="`复制${title}`" :title="copied ? '已复制' : '复制到剪贴板'" @click="copy"><Icon :name="copied ? 'check' : 'copy'" :size="14" /></button><button class="trpg-icon-btn" type="button" :aria-label="`改${title}`" :disabled="readOnly || editing" @click="start"><Icon name="pencil-simple" :size="14" /></button><button v-if="removable && text" class="trpg-icon-btn" type="button" :aria-label="`清空${title}`" title="清空这一项（可以撤销）" :disabled="readOnly || editing" @click="emit('remove')"><Icon name="trash" :size="14" /></button></header>
    <form v-if="editing" class="ps-text-edit" @submit.prevent="save">
      <textarea v-if="!single" ref="box" v-model="draft" class="trpg-input" rows="5" :placeholder="placeholder" @keydown.esc.prevent="cancel" />
      <input v-else ref="box" v-model="draft" class="trpg-input" :placeholder="placeholder" @keydown.esc.prevent="cancel">
      <small v-if="hint" class="ps-text-hint">{{ hint }}</small>
      <div class="ps-text-actions"><button class="trpg-btn trpg-btn--small" type="button" @click="cancel">取消</button><button class="trpg-btn trpg-btn--small trpg-btn--primary" type="submit">保存</button></div>
    </form>
    <div v-else class="ps-text-body"><slot>{{ text }}</slot></div>
  </section>
</template>
