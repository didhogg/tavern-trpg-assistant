<script setup lang="ts">
// 批量整理小页（设计 §11.1.2）：改用途… / 移到分类…。
//   改用途：加上一个用途（并选分类）、去掉这几个素材里有的用途；格式不合的会跳过并写明（不拦住其他的）。
//   移到分类：选这个用途下的一个分类（或未分类）。确定后由调用方执行（可撤销的提示条在调用方）。
import { computed, ref } from 'vue'
import { formatOf, type FormatId } from '../../core/assets/registry/formats'
import { acceptCheck, useDef, type UseId } from '../../core/assets/registry/uses'
import type { CategoryNode } from '../../core/assets/registry/categories'
import type { AssetCard } from '../../core/assets/records'
import SelectField from '../kit/SelectField.vue'
import Checkbox from '../kit/Checkbox.vue'

type Answer = { mode: 'uses'; add: { use: UseId; category: string | null } | null; remove: string[] } | { mode: 'move'; category: string | null }
const props = defineProps<{ mode: 'uses' | 'move'; cards: AssetCard[]; use?: string; uses: Array<{ id: string; label: string }>; nodesOf: (use: string) => CategoryNode[]; onAnswer: (v: Answer | null) => void }>()
const addUse = ref<string>('')
const addCat = ref<string>('__none')
const dropped = ref<Record<string, boolean>>({})
const moveCat = ref<string>('__none')
const have = computed(() => props.uses.filter((u) => props.cards.some((c) => c.uses.some((x) => x.use === u.id))))
const blocked = computed(() => (addUse.value ? props.cards.filter((c) => !acceptCheck(addUse.value as UseId, c.format as FormatId, (f) => formatOf(f).label).ok) : []))
const catOptions = (use: string) => [{ value: '__none', label: '未分类' }, ...props.nodesOf(use).filter((n) => !n.hidden).map((n) => ({ value: n.id, label: n.parent ? `\u00a0\u00a0› ${n.name}` : n.name }))]
const none = (v: string): string | null => (v === '__none' ? null : v)
const can = computed(() => (props.mode === 'move' ? true : !!addUse.value || have.value.some((u) => dropped.value[u.id])))
function ok(): void {
  if (props.mode === 'move') props.onAnswer({ mode: 'move', category: none(moveCat.value) })
  else props.onAnswer({ mode: 'uses', add: addUse.value ? { use: addUse.value as UseId, category: none(addCat.value) } : null, remove: have.value.filter((u) => dropped.value[u.id]).map((u) => u.id) })
}
</script>

<template>
  <div class="trpg-confirm as-batch" data-testid="asset-batch-page">
    <p class="trpg-confirm__message">{{ mode === 'uses' ? `改用途（${cards.length} 个素材）` : `移到分类（${cards.length} 个素材）` }}</p>
    <template v-if="mode === 'uses'">
      <div class="as-batch__row">
        <SelectField :model-value="addUse || '__'" label="加上用途" :options="[{ value: '__', label: '不加' }, ...uses.map((u) => ({ value: u.id, label: u.label }))]" data-testid="batch-add-use" @update:model-value="(v?: string) => { addUse = !v || v === '__' ? '' : v; addCat = '__none' }" />
        <SelectField v-if="addUse" :model-value="addCat" label="放进分类" :options="catOptions(addUse)" data-testid="batch-add-cat" @update:model-value="(v?: string) => (addCat = v ?? '__none')" />
      </div>
      <p v-if="blocked.length" class="as-edit__hint" data-testid="batch-blocked">⚠ {{ blocked.length }} 个是{{ [...new Set(blocked.map((c) => formatOf(c.format as FormatId).label))].join('、') }}，不能当{{ useDef(addUse)?.label }}，会跳过</p>
      <div v-if="have.length" class="as-batch__drop"><strong>去掉用途</strong><span class="as-batch__chips"><Checkbox v-for="u in have" :key="u.id" v-model="dropped[u.id]" :data-testid="`batch-drop-${u.id}`">{{ u.label }}</Checkbox></span><small class="as-edit__hint">只去掉这个用途和它的设置，素材本身留着。</small></div>
    </template>
    <div v-else class="as-batch__row"><SelectField :model-value="moveCat" :label="`${useDef(use ?? '')?.label ?? ''}的分类`" :options="catOptions(use ?? '')" data-testid="batch-move-cat" @update:model-value="(v?: string) => (moveCat = v ?? '__none')" /></div>
    <div class="trpg-confirm__actions">
      <button class="trpg-btn" type="button" @click="onAnswer(null)">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="button" :disabled="!can" data-testid="batch-ok" @click="ok">确定</button>
    </div>
  </div>
</template>
