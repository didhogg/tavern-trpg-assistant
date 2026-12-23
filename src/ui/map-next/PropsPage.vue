<script setup lang="ts">
// 「全部属性」单页（设计 §7.3，右栏原地换页）：就是数据表里这一行，竖排：字段名 | 值 | [↺ 重置]。
//   编辑、重置、不能改的身份字段、撤销规则全部沿数据表（P8-4 B2-2）：右栏与数据表走同一组写函数（editCell / resetCell），进同一份地图 ↶↷ 历史。
//   值是一组内容（对象 / 数组）的不能在这里直接改，写明原因；作者编号不能改。只读窗口只看，不出输入框。
import { computed, ref } from 'vue'
import { cellEdit, cellLocked, cellStart, isPlainCell as isPlain } from '../../core/map/cell-edit'
import { FEATURE_FLAG, FEATURE_STYLE_KEY } from '../../core/map/layers'
import { useMapStore } from '../../stores/map'
import { useToastStore } from '../../stores/toast'
import Icon from '../kit/Icon.vue'
import FieldName from './FieldName.vue'
import { openDataTable } from './open-b2'
import { extraBlocks } from './extra-rows'

const props = defineProps<{ featureKey: string }>()
const emit = defineEmits<{ back: [] }>()
const map = useMapStore()
const toast = useToastStore()
const IDENT = /^(id|_id|fid|ogc_fid|objectid|gid|uuid|key)$/i
const hit = computed(() => map.featureAt(props.featureKey))
const layerId = computed(() => hit.value?.layer.id ?? '')
const featureId = computed(() => hit.value?.feature.id ?? '')
const edited = computed(() => (hit.value ? map.editedCells(layerId.value, featureId.value) : []))
interface Row { key: string; value: unknown; plain: boolean; ident: boolean; locked: string | null; edited: boolean }
const rows = computed<Row[]>(() => {
  const h = hit.value
  if (!h) return []
  const author = h.feature.authorNote
  return Object.entries({ ...h.feature.properties, ...(author !== undefined ? { note: author } : {}) })
    .filter(([k]) => !k.startsWith('-=') && k !== FEATURE_STYLE_KEY && k !== FEATURE_FLAG && !(k.startsWith('_') && !IDENT.test(k)))
    .map(([key, value]) => ({ key, value, plain: isPlain(value), ident: IDENT.test(key), locked: cellLocked(key), edited: edited.value.includes(key) && !(key === 'note' && author !== undefined) }))
})
const extras = computed(() => (hit.value ? extraBlocks(hit.value.feature) : []))
const ro = computed(() => map.readOnly)
const editing = ref<string | null>(null)
const draft = ref('')
const err = ref('')
const show = (v: unknown): string => (v === null || v === undefined ? '（空）' : isPlain(v) ? String(v) : JSON.stringify(v))
function begin(r: Row): void {
  if (ro.value) return
  if (r.locked) { err.value = r.locked; return }
  if (!r.plain) { err.value = '这一项里是一组内容，不能在这里直接改'; return }
  err.value = ''; editing.value = r.key; draft.value = cellStart(r.value)
}
function commit(r: Row): void {
  if (editing.value !== r.key) return
  editing.value = null
  const e = cellEdit(r.value, draft.value)
  if (e.kind === 'same') return
  if (e.kind === 'bad') { err.value = e.why; return }
  err.value = ''
  try { map.editCell(layerId.value, String(featureId.value), { [r.key]: e.value }) } catch (e) { err.value = `没有改成功：${e instanceof Error ? e.message : String(e)}`; toast.error(err.value) }
}
function reset(r: Row): void {
  try { map.resetCell(layerId.value, String(featureId.value), r.key) } catch (e) { err.value = `没有重置成功：${e instanceof Error ? e.message : String(e)}`; toast.error(err.value) }
}
function openTable(): void { const l = hit.value?.layer; if (l) openDataTable(l.id, l.name, !!l.pending, l.origin?.type === 'source' ? l.origin.source ?? null : null) }
</script>

<template>
  <section v-if="hit" class="mn-detail mn-props" data-testid="map-props-page">
    <div class="mn-detail__bar">
      <button class="trpg-btn mn-small" type="button" data-testid="map-props-back" @click="emit('back')">‹ 详情</button>
      <strong class="mn-detail__name">全部属性</strong>
    </div>
    <p v-if="err" class="trpg-field__err" role="alert" data-testid="map-props-err">{{ err }}</p>
    <dl class="mn-detail__rows">
      <div v-for="r in rows" :key="r.key" class="mn-detail__row mn-props__row" :class="{ 'is-ident': r.ident, 'is-edited': r.edited }" :data-testid="`map-props-row-${r.key}`">
        <dt :title="r.key"><FieldName :name="r.key" /><span v-if="r.edited" class="mn-table__pen" title="本战役改过">✎</span></dt>
        <dd>
          <input v-if="editing === r.key" v-model="draft" class="trpg-input mn-props__in" :aria-label="r.key" :data-testid="`map-props-input-${r.key}`" @keydown.enter.prevent="commit(r)" @keydown.esc.stop.prevent="editing = null" @blur="commit(r)">
          <button v-else type="button" class="mn-props__cell" :title="r.locked ? r.locked : ro ? undefined : r.plain ? '单击修改' : '这一项里是一组内容，不能在这里直接改'" :data-testid="`map-props-cell-${r.key}`" @click="begin(r)">{{ show(r.value) }}</button>
          <button v-if="!ro && r.edited" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" title="回到原始文件里的值" :data-testid="`map-props-reset-${r.key}`" @click="reset(r)"><Icon name="arrow-counter-clockwise" :size="12" />重置</button>
        </dd>
      </div>
    </dl>
    <div v-for="b in extras" :key="b.title" class="mn-detail__extra" data-testid="map-props-extra">
      <p class="mn-detail__extra-t">{{ b.title }}</p>
      <dl class="mn-detail__rows"><div v-for="r in b.rows" :key="r.key" class="mn-detail__row"><dt :title="r.key"><FieldName :name="r.key" /></dt><dd :data-testid="`map-extra-${r.key}`">{{ r.text }}<span v-if="r.differs" class="mn-detail__muted">（和地图文件里写的不一样）</span></dd></div></dl>
    </div>
    <p class="trpg-field__hint">✎ = 本战役改过。原始文件不会被改，点「重置」回到原来的值。作者编号不能改。</p>
    <p><button class="trpg-btn mn-small" type="button" data-testid="map-props-table" @click="openTable">在数据表里看整层…</button></p>
  </section>
</template>
