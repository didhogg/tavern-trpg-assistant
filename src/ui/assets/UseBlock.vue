<script setup lang="ts">
// 用途设置块 A13（设计 §10.7）：一个用途一块——分类 + 这个用途的设置字段。字段全部读用途登记表（registry/uses.ts），加字段这里不改。
//   设置 = 「下次用时带过去的默认值」；用出去后那一处自己改自己的，改素材不回改已用处（总规划 §3.2 规则 2）。
import { computed } from 'vue'
import type { CategoryNode } from '../../core/assets/registry/categories'
import { categoryPath } from '../../core/assets/registry/categories'
import { useDef, type FieldDef } from '../../core/assets/registry/uses'
import Icon from '../kit/Icon.vue'
import Segmented from '../kit/Segmented.vue'
import SelectField from '../kit/SelectField.vue'
import Switch from '../kit/Switch.vue'
import AssetPic from './AssetPic.vue'
import type { IconView } from '../../core/map/point-icon'

const props = defineProps<{
  use: string
  category: string | null
  settings: Record<string, unknown>
  categories: CategoryNode[]
  /** 预览图地址（取景按钮旁的小预览）；没有就不画。 */
  previewUrl?: string | null
  monochrome?: boolean
  readOnly?: boolean
}>()
const emit = defineEmits<{ category: [id: string | null]; settings: [next: Record<string, unknown>]; adjust: []; remove: [] }>()
/** 下拉里「未分类」的值（下拉项的值不能是空字符串）。 */
const NONE = '__none'
const def = computed(() => useDef(props.use))
const catOptions = computed(() => [{ value: NONE, label: '未分类' }, ...props.categories.filter((c) => !c.hidden).map((c) => ({ value: c.id, label: c.parent ? `\u00a0\u00a0› ${c.name}` : c.name }))])
const set = (patch: Record<string, unknown>): void => emit('settings', { ...props.settings, ...patch })
const num = (k: string, d: number): number => (typeof props.settings[k] === 'number' ? (props.settings[k] as number) : d)
const str = (k: string, d: string): string => (typeof props.settings[k] === 'string' ? (props.settings[k] as string) : d)
const view = computed(() => (props.settings.view as IconView | undefined) ?? undefined)
const step = (f: Extract<FieldDef, { kind: 'number-pair' }>, i: 0 | 1, dir: 1 | -1): void => {
  const k = f.keys[i], cur = num(k, f.default[i])
  const next = Math.round((cur + dir * (cur >= 2 || dir > 0 && cur >= 1 ? 1 : 0.5)) * 2) / 2
  set({ [k]: Math.min(f.max, Math.max(f.min, next)) })
}
</script>

<template>
  <section class="as-use" :data-testid="`asset-use-${use}`">
    <header class="as-use__head">
      <strong>{{ def?.label ?? use }}</strong>
      <label class="as-use__cat"><span>分类</span>
        <SelectField :model-value="category ?? NONE" :selected-label="categoryPath(categories, category)" :options="catOptions" label="分类" :disabled="readOnly" @update:model-value="(v?: string) => emit('category', v && v !== NONE ? v : null)" />
      </label>
      <button v-if="!readOnly" class="trpg-icon-btn" type="button" :aria-label="`去掉用途「${def?.label ?? use}」`" data-testid="asset-use-remove" @click="emit('remove')"><Icon name="x" :size="14" /></button>
    </header>
    <div v-if="def?.fields.length" class="as-use__fields">
      <template v-for="f in def.fields" :key="f.key">
        <div v-if="f.kind === 'number-pair'" class="as-use__row">
<span>{{ f.label }}</span>
          <span class="as-use__pair">
            <button class="trpg-icon-btn" type="button" :disabled="readOnly" aria-label="宽减一档" @click="step(f, 0, -1)"><Icon name="minus" :size="12" /></button><output>{{ num(f.keys[0], f.default[0]) }}</output><button class="trpg-icon-btn" type="button" :disabled="readOnly" aria-label="宽加一档" @click="step(f, 0, 1)"><Icon name="plus" :size="12" /></button>
            <i aria-hidden="true">×</i>
            <button class="trpg-icon-btn" type="button" :disabled="readOnly" aria-label="高减一档" @click="step(f, 1, -1)"><Icon name="minus" :size="12" /></button><output>{{ num(f.keys[1], f.default[1]) }}</output><button class="trpg-icon-btn" type="button" :disabled="readOnly" aria-label="高加一档" @click="step(f, 1, 1)"><Icon name="plus" :size="12" /></button>
          </span>
        </div>
        <div v-else-if="f.kind === 'choice'" class="as-use__row"><span>{{ f.label }}</span><Segmented :model-value="str(f.key, f.default)" :options="f.options" :label="f.label" @update:model-value="(v?: string) => set({ [f.key]: v })" /></div>
        <div v-else-if="f.kind === 'color-or-auto'" class="as-use__row">
<span>{{ f.label }}</span>
          <span class="as-use__color">
            <Segmented :model-value="settings[f.key] ? 'color' : 'auto'" :options="[{ value: 'auto', label: f.autoLabel }, { value: 'color', label: '指定' }]" :label="f.label" @update:model-value="(v?: string) => set({ [f.key]: v === 'color' ? (settings[f.key] || '#8a3529') : null })" />
            <input v-if="settings[f.key]" type="color" :value="String(settings[f.key])" :aria-label="`${f.label}的颜色`" :disabled="readOnly" @input="(e) => set({ [f.key]: (e.target as HTMLInputElement).value })">
          </span>
        </div>
        <div v-else-if="f.kind === 'toggle'" class="as-use__row">
<span>{{ f.label }}</span>
          <span><Switch :model-value="!!settings[f.key]" :label="f.label" :disabled="readOnly || (!!f.needsMonochrome && !monochrome)" @update:model-value="(v: boolean) => set({ [f.key]: v })" />
            <small v-if="f.needsMonochrome && !monochrome" class="as-use__why" data-testid="asset-use-why">{{ f.whyNot }}</small></span>
        </div>
        <div v-else-if="f.kind === 'crop'" class="as-use__row">
<span>{{ f.label }}</span>
          <span class="as-use__crop"><AssetPic v-if="previewUrl" :url="previewUrl" :shape="def.shape" :view="view" class="as-use__thumb" />
            <button class="trpg-btn trpg-btn--small" type="button" :disabled="readOnly || !previewUrl" data-testid="asset-use-adjust" @click="emit('adjust')">调整显示…</button></span>
        </div>
      </template>
    </div>
  </section>
</template>
