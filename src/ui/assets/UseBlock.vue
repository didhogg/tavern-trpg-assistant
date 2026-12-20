<script setup lang="ts">
// 用途设置块 A13（设计 §10.7）：一个用途一块——分类 + 这个用途的设置字段。字段全部读用途登记表（registry/uses.ts），加字段这里不改。
//   设置 = 「下次用时带过去的默认值」；用出去后那一处自己改自己的，改素材不回改已用处（总规划 §3.2 规则 2）。
import { computed, ref, watch } from 'vue'
import type { CategoryNode } from '../../core/assets/registry/categories'
import { useDef, type FieldDef } from '../../core/assets/registry/uses'
import Icon from '../kit/Icon.vue'
import Segmented from '../kit/Segmented.vue'
import CategoryPicker from './CategoryPicker.vue'
import Switch from '../kit/Switch.vue'
import AssetPic from './AssetPic.vue'
import type { IconView } from '../../core/map/point-icon'
import { readDefaultSize, type DefaultSize } from '../../core/assets/registry/uses'

const props = defineProps<{
  use: string
  category: string | null
  settings: Record<string, unknown>
  categories: CategoryNode[]
  /** 预览图地址（取景按钮旁的小预览）；没有就不画。 */
  previewUrl?: string | null
  monochrome?: boolean
  readOnly?: boolean
  /** 不能去掉这个用途（内置图标只能是地图图标）。 */
  noRemove?: boolean
}>()
const emit = defineEmits<{ category: [id: string | null]; settings: [next: Record<string, unknown>]; adjust: []; remove: []; createCategory: [] }>()
const def = computed(() => useDef(props.use))
const set = (patch: Record<string, unknown>): void => emit('settings', { ...props.settings, ...patch })
const num = (k: string, d: number): number => (typeof props.settings[k] === 'number' ? (props.settings[k] as number) : d)
const str = (k: string, d: string): string => (typeof props.settings[k] === 'string' ? (props.settings[k] as string) : d)
const view = computed(() => (props.settings.view as IconView | undefined) ?? undefined)
const step = (f: Extract<FieldDef, { kind: 'number-pair' }>, i: 0 | 1, dir: 1 | -1): void => {
  const k = f.keys[i], cur = num(k, f.default[i])
  const next = Math.round((cur + dir * (cur >= 2 || dir > 0 && cur >= 1 ? 1 : 0.5)) * 2) / 2
  set({ [k]: Math.min(f.max, Math.max(f.min, next)) })
}
const sizeOf = (k: string): DefaultSize | null => readDefaultSize(props.settings[k])
/** 默认大小：先选单位再填宽高；两维要大于 0（不合格时不写，输入框标红）；[清除] = 沿用原图大小。 */
const sizeDraft = ref<Record<string, { unit: 'grid' | 'px'; w: string; h: string }>>({})
const draftOf = (k: string): { unit: 'grid' | 'px'; w: string; h: string } => (sizeDraft.value[k] ??= { unit: sizeOf(k)?.unit ?? 'grid', w: String(sizeOf(k)?.width ?? ''), h: String(sizeOf(k)?.height ?? '') })
const sizeBad = (k: string): boolean => { const d = draftOf(k); return (d.w !== '' || d.h !== '') && !(Number(d.w) > 0 && Number(d.h) > 0) }
function sizeCommit(k: string): void {
  const d = draftOf(k)
  if (d.w === '' && d.h === '') { if (sizeOf(k)) set({ [k]: undefined }); return }
  if (!(Number(d.w) > 0 && Number(d.h) > 0)) return
  set({ [k]: { unit: d.unit, width: Number(d.w), height: Number(d.h) } })
}
watch(() => props.settings, () => { for (const k of Object.keys(sizeDraft.value)) { const v = sizeOf(k); if (v) sizeDraft.value[k] = { unit: v.unit, w: String(v.width), h: String(v.height) } } })
</script>

<template>
  <section class="as-use" :data-testid="`asset-use-${use}`">
    <header class="as-use__head">
      <strong>{{ def?.label ?? use }}</strong>
      <label class="as-use__cat"><span>分类</span><CategoryPicker :model-value="category" :nodes="categories" :disabled="readOnly" :can-create="!readOnly" :testid="`asset-use-cat-${use}`" @update:model-value="(id: string | null) => emit('category', id)" @create="emit('createCategory')" /></label>
      <button v-if="!readOnly && !noRemove" class="trpg-icon-btn" type="button" :aria-label="`去掉用途「${def?.label ?? use}」`" data-testid="asset-use-remove" @click="emit('remove')"><Icon name="x" :size="14" /></button>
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
        <div v-else-if="f.kind === 'size'" class="as-use__row" :data-testid="`asset-use-size`">
          <span>{{ f.label }}</span>
          <span class="as-use__size">
            <Segmented :model-value="draftOf(f.key).unit" :options="[{ value: 'grid', label: '格' }, { value: 'px', label: '像素' }]" label="默认大小的单位" @update:model-value="(v?: string) => { draftOf(f.key).unit = (v as 'grid' | 'px'); sizeCommit(f.key) }" />
            <input v-model="draftOf(f.key).w" class="trpg-input as-use__num" :class="{ 'is-bad': sizeBad(f.key) }" inputmode="decimal" aria-label="默认宽" :disabled="readOnly" data-testid="asset-use-size-w" @change="sizeCommit(f.key)">
            <i aria-hidden="true">×</i>
            <input v-model="draftOf(f.key).h" class="trpg-input as-use__num" :class="{ 'is-bad': sizeBad(f.key) }" inputmode="decimal" aria-label="默认高" :disabled="readOnly" data-testid="asset-use-size-h" @change="sizeCommit(f.key)">
            <button v-if="sizeOf(f.key) && !readOnly" class="trpg-btn trpg-btn--small" type="button" data-testid="asset-use-size-clear" @click="() => { sizeDraft[f.key] = { unit: 'grid', w: '', h: '' }; set({ [f.key]: undefined }) }">清除</button>
          </span>
          <small v-if="sizeBad(f.key)" class="as-use__why" role="alert">宽高都要填大于 0 的数</small>
          <small v-else-if="!sizeOf(f.key)" class="as-use__why">没设就按原图大小放。放下后图块只记实际大小，以后改这里不影响已放的。</small>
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
