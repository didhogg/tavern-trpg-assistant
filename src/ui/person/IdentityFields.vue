<script setup lang="ts">
// 名字弹窗里的「身份」一节：阵营 + 官方传记特征（性别 年龄 身高 体重 眼睛 皮肤 头发 信仰）+ 自己加的条目。
// 每一项怎么填由登记表（bio-spec.ts）定：普通文字 / 数字 + 官方单位 / 信仰（写或从库里搜神）/ 阵营（写或从库里的阵营下拉选）；这里只负责按类型排控件，值由外面（名字弹窗）一起保存。
import Icon from '../kit/Icon.vue'
import AlignField from './AlignField.vue'
import BioFaith from './BioFaith.vue'
import BioMeasure from './BioMeasure.vue'
import type { BioExtra } from './bio-spec'
import { newExtraId } from './bio-spec'
import type { IdentityField } from './identity'

defineProps<{ fields: IdentityField[]; disabled?: boolean }>()
const values = defineModel<Record<string, string>>('values', { required: true })
const extras = defineModel<BioExtra[]>('extras', { required: true })
const setValue = (path: string, text: string): void => { values.value = { ...values.value, [path]: text } }
const setExtra = (i: number, patch: Partial<BioExtra>): void => { extras.value = extras.value.map((e, n) => (n === i ? { ...e, ...patch } : e)) }
const addExtra = (): void => { extras.value = [...extras.value, { id: newExtraId(), title: '', text: '' }] }
const removeExtra = (i: number): void => { extras.value = extras.value.filter((_, n) => n !== i) }
const keyOf = (path: string): string => path.split('.').pop() ?? path
</script>

<template>
  <div class="pf-fields" data-testid="ps-identity-fields">
    <div v-for="f in fields" :key="f.path" class="pf-row" :data-testid="`ps-identity-${keyOf(f.path)}`">
      <label class="pf-label">{{ f.label }}</label>
      <div class="pf-control">
        <BioMeasure v-if="f.kind === 'measure'" :model-value="values[f.path] ?? ''" :label="f.label" :units="f.units ?? []" @update:model-value="(v: string) => setValue(f.path, v)" />
        <BioFaith v-else-if="f.kind === 'faith'" :model-value="values[f.path] ?? ''" :label="f.label" @update:model-value="(v: string) => setValue(f.path, v)" />
        <AlignField v-else-if="f.kind === 'align'" :model-value="values[f.path] ?? ''" :label="f.label" @update:model-value="(v: string) => setValue(f.path, v)" />
        <input v-else class="trpg-input" :value="values[f.path] ?? ''" :aria-label="f.label" :disabled="disabled" :data-testid="`ps-identity-input-${keyOf(f.path)}`" @input="setValue(f.path, ($event.target as HTMLInputElement).value)">
      </div>
    </div>
    <div v-for="(e, i) in extras" :key="e.id" class="pf-row ps-identity-extra" data-testid="ps-identity-extra">
      <input class="trpg-input ps-identity-extra-title" :value="e.title" maxlength="40" placeholder="条目名字，如：爱好" aria-label="条目名字" :disabled="disabled" :data-testid="`ps-identity-extra-title-${i}`" @input="setExtra(i, { title: ($event.target as HTMLInputElement).value })">
      <div class="pf-control ps-identity-extra-body">
        <input class="trpg-input" :value="e.text" placeholder="内容" :aria-label="`${e.title || '条目'}的内容`" :disabled="disabled" :data-testid="`ps-identity-extra-text-${i}`" @input="setExtra(i, { text: ($event.target as HTMLInputElement).value })">
        <button type="button" class="trpg-icon-btn" :aria-label="`删除${e.title || '这个条目'}`" :disabled="disabled" :data-testid="`ps-identity-extra-remove-${i}`" @click="removeExtra(i)"><Icon name="trash" :size="14" /></button>
      </div>
    </div>
    <div class="pf-row"><span class="pf-label" /><div class="pf-control"><button type="button" class="ps-add-chip" :disabled="disabled" data-testid="ps-identity-extra-add" @click="addExtra">＋ 自定义条目</button></div></div>
  </div>
</template>
