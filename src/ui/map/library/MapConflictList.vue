<script setup lang="ts">
// 存到书架第②步的查重结果（设计稿 §8.3.3）：按官方编号与来源比对，分「重复项目 / 新增项目 / 本分支移除的书架项目」三组。
//   重复项目可整批选，也可逐行选（覆盖 / 跳过 / 保留两者）；本分支移除的默认不勾（保留书架原有条目，避免误删）；引用了本战役人物的标「含人物引用 N 处」。
import { computed } from 'vue'
import type { PushChoice, PushItem, PushPlan } from '../../../core/map/library/merge'
import Checkbox from '../../kit/Checkbox.vue'
import Icon from '../../kit/Icon.vue'
import SelectField from '../../kit/SelectField.vue'
import { KIND_LABEL } from './labels'

const props = defineProps<{ plan: PushPlan; prefix: string }>()
const choices = defineModel<Record<string, PushChoice>>('choices', { required: true })
const removed = defineModel<string[]>('removed', { required: true })
const OPTIONS = [{ value: 'overwrite', label: '覆盖' }, { value: 'skip', label: '跳过' }, { value: 'both', label: '保留两者' }] as const
const copyable = (i: PushItem) => i.kind === 'note' || i.kind === 'feature'
const key = (i: PushItem) => `${props.prefix}|${i.key}`
const rows = (status: PushItem['status']) => props.plan.items.filter((i) => i.status === status)
const changed = computed(() => rows('changed'))
const added = computed(() => rows('new'))
const gone = computed(() => rows('removed'))
function batch(c: PushChoice): void { for (const i of changed.value) choices.value[key(i)] = c === 'both' && !copyable(i) ? 'skip' : c }
const label = (i: PushItem) => `${KIND_LABEL[i.kind]} · ${i.label}`
</script>

<template>
  <div class="map-push-dup" data-testid="map-push-dup">
    <p class="map-pos__hint" data-testid="map-push-counts">查重结果（按官方编号与来源比对：新增 {{ added.length }} 项 · 重复 {{ changed.length }} 项 · 本分支移除 {{ gone.length }} 项）</p>
    <div v-if="changed.length" class="map-mrow__btns" data-testid="map-push-batch">
      <span class="map-form__label">重复项批量策略：</span>
      <button class="trpg-btn trpg-btn--small" type="button" data-testid="map-push-all-overwrite" @click="batch('overwrite')">全部覆盖</button>
      <button class="trpg-btn trpg-btn--small" type="button" data-testid="map-push-all-skip" @click="batch('skip')">全部跳过</button>
      <button class="trpg-btn trpg-btn--small" type="button" data-testid="map-push-all-both" @click="batch('both')">全部保留两者</button>
    </div>
    <details v-if="changed.length" open>
      <summary>重复项目 ({{ changed.length }})</summary>
      <div v-for="i in changed" :key="i.key" class="map-conflict map-conflict--row" data-testid="map-push-dup-row">
        <span class="map-conflict__name">{{ label(i) }}</span>
        <span class="map-pos__hint">{{ i.persons.length ? `含人物引用 ${i.persons.length} 处 · ` : '' }}本战役有改动</span>
        <SelectField :options="OPTIONS.filter((o) => copyable(i) || o.value !== 'both')" :model-value="choices[key(i)] ?? 'overwrite'" :label="`${i.label} 怎么处理`" data-testid="map-push-dup-choice" @update:model-value="(v) => (choices[key(i)] = v as PushChoice)" />
      </div>
    </details>
    <details v-if="added.length">
      <summary>新增项目 ({{ added.length }})（将直接写入书架）</summary>
      <div v-for="i in added" :key="i.key" class="map-conflict map-conflict--row"><span class="map-conflict__name">{{ label(i) }}</span><span v-if="i.persons.length" class="map-pos__hint">含人物引用 {{ i.persons.length }} 处</span></div>
    </details>
    <details v-if="gone.length" open>
      <summary>本分支移除的书架项目 ({{ gone.length }})</summary>
      <div v-for="i in gone" :key="i.key" class="map-conflict map-conflict--row" data-testid="map-push-gone-row">
        <Checkbox :model-value="removed.includes(key(i))" @update:model-value="(v: boolean) => (removed = v ? [...removed, key(i)] : removed.filter((k) => k !== key(i)))">同步从书架中移除「{{ i.label }}」</Checkbox>
      </div>
      <p class="map-pos__hint"><Icon name="info" :size="12" /> 默认不勾选：保留书架原有条目，避免误删。</p>
    </details>
    <p v-if="!plan.items.some((i) => i.status !== 'same')" class="map-pos__hint">和书架上的这一版完全一样，没有要写入的内容。</p>
  </div>
</template>
