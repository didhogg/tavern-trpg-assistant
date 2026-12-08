<script setup lang="ts">
// 背景页「特征」里的一行（一行一项，照 Tidy5e 传记页右侧的特征表）：名字 · 现在的值 · ✎ 改 · 🗑 清空。
// 怎么填由登记表（bio-spec.ts FIELD_RULES）定：普通文字 / 数字 + 单位 / 信仰（写或从库里选神）/ 阵营（写或从库里的阵营下拉选，和「特征」弹窗里同一个下拉）；
// 自定义条目（custom）名字也能改。autoEdit = 刚点了「＋」，一出来就进入编辑；取消或清空后没值的行由外面收回成「＋」。
import { nextTick, onMounted, ref } from 'vue'
import Icon from '../kit/Icon.vue'
import AlignField from './AlignField.vue'
import BioFaith from './BioFaith.vue'
import BioMeasure from './BioMeasure.vue'
import type { FieldKind, UnitChoice } from './bio-spec'

const props = defineProps<{ title: string; text: string; kind: FieldKind; units?: UnitChoice[]; readOnly?: boolean; custom?: boolean; autoEdit?: boolean; testid?: string }>()
const emit = defineEmits<{ save: [text: string, title: string]; cancel: []; remove: [] }>()
const editing = ref(false)
const draft = ref('')
const draftTitle = ref('')
const form = ref<HTMLFormElement | null>(null)
async function start(): Promise<void> {
  draft.value = props.text; draftTitle.value = props.title; editing.value = true
  await nextTick()
  form.value?.querySelector('input')?.focus()
}
function cancel(): void { editing.value = false; emit('cancel') }
function save(): void {
  const title = draftTitle.value.trim()
  if (props.custom && !title) return
  if (draft.value.trim() === props.text && (!props.custom || title === props.title)) { cancel(); return }
  editing.value = false
  emit('save', draft.value.trim(), title)
}
onMounted(() => { if (props.autoEdit) void start() })
defineExpose({ start })
</script>

<template>
  <li class="ps-bio-row" :data-editing="editing || undefined" :data-testid="testid">
    <div class="ps-bio-row-main">
      <span class="ps-bio-row-label">{{ title }}</span>
      <span v-if="!editing" class="ps-bio-row-value">{{ text || '—' }}</span><span v-else />
      <span class="ps-bio-row-acts">
        <button class="trpg-icon-btn" type="button" :aria-label="`改${title}`" :disabled="readOnly || editing" @click="start"><Icon name="pencil-simple" :size="14" /></button>
        <button v-if="text || custom" class="trpg-icon-btn" type="button" :aria-label="`${custom ? '删除' : '清空'}${title}`" :title="custom ? '删除这个条目（可以撤销）' : '清空这一项（可以撤销）'" :disabled="readOnly || editing" @click="emit('remove')"><Icon name="trash" :size="14" /></button>
      </span>
    </div>
    <form v-if="editing" ref="form" class="ps-bio-row-edit" @submit.prevent="save">
      <input v-if="custom" v-model="draftTitle" class="trpg-input" maxlength="40" placeholder="条目名字，如：爱好" aria-label="条目名字" data-testid="ps-bio-custom-title" @keydown.esc.prevent="cancel">
      <BioMeasure v-if="kind === 'measure'" v-model="draft" :label="title" :units="units ?? []" />
      <BioFaith v-else-if="kind === 'faith'" v-model="draft" :label="title" />
      <AlignField v-else-if="kind === 'align'" v-model="draft" :label="title" />
      <input v-else v-model="draft" class="trpg-input" :aria-label="title" :placeholder="custom ? '内容' : ''" data-testid="ps-bio-row-input" @keydown.esc.prevent="cancel">
      <div class="ps-text-actions"><button class="trpg-btn trpg-btn--small" type="button" @click="cancel">取消</button><button class="trpg-btn trpg-btn--small trpg-btn--primary" type="submit" :disabled="custom && !draftTitle.trim()">保存</button></div>
    </form>
  </li>
</template>
