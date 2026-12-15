<script setup lang="ts">
import { computed, ref } from 'vue'
import { useMapStore } from '../../../stores/map'
import { categoryName, categoriesOf, featureName, featureCategory } from '../../../core/map/layers'
import SelectField from '../../kit/SelectField.vue'
import { reportError } from '../actions'

const props = defineProps<{ id: string; where?: string }>()
const map = useMapStore()
const hit = computed(() => map.featureAt(props.id))
const props0 = computed(() => hit.value?.feature.properties ?? {})
const adding = ref(false)
const tag = ref('')
const tags = computed(() => {
  const t = props0.value.tags
  return Array.isArray(t) ? t.filter((v): v is string => typeof v === 'string') : []
})
function updateTags(remove?: string) {
  if (!hit.value || map.readOnly) return
  const { layer,feature } = hit.value
  const name = tag.value.trim().replace(/^#/, '')
  if (!remove && !name) return
  const next = remove ? tags.value.filter(t => t !== remove) : [...new Set([...tags.value,name])]
  try {
    map.setFeatures(layer.id,[feature.id],{ tags: next })
    adding.value = false
    tag.value = ''
  } catch (e) { reportError(e, '修改标签失败') }
}
const draft = ref<{ name: string; category: string; fields: Record<string,string>; pairs: { index: number; key: string; value: string }[] } | null>(null)
const options = computed(() => [{ value: '__none__', label: '未分类' }, ...(hit.value ? categoriesOf(hit.value.layer).map(c => ({ value: c.id, label: c.name })) : [])])
function start() {
  if (!hit.value) return
  const { layer, feature } = hit.value
  const fields = Object.fromEntries(rows.value.filter(([k]) => typeof feature.properties[k] === 'string' && !Object.values(layer.fields).includes(k) && !k.endsWith('Id')))
  const pairs = Array.isArray(feature.properties.properties) ? feature.properties.properties.flatMap((pair,index) =>
    Array.isArray(pair) && typeof pair[1] === 'string' ? [{ index, key: String(pair[0]), value: pair[1] }] : []) : []
  draft.value = { pairs, name: featureName(layer, feature), category: featureCategory(layer,feature) ?? '__none__', fields }
}
function save() {
  if (!draft.value || !hit.value || map.readOnly) return
  const { layer, feature } = hit.value
  const { name, category, fields } = draft.value
  if (!name.trim()) return
  const patch: Record<string,unknown> = { ...fields, [layer.fields.name ?? 'name']: name.trim() }
  if (draft.value.pairs.length && Array.isArray(feature.properties.properties)) {
    const pairs = [...feature.properties.properties]
    for (const { index, value } of draft.value.pairs) {
      const pair = [...pairs[index]]
      pair[1] = value
      pairs[index] = pair
    }
    patch.properties = pairs
  }
  if (layer.fields.category) patch[layer.fields.category] = category === '__none__' ? undefined : category
  try { map.setFeatures(layer.id, [feature.id], patch); draft.value = null }
  catch (e) { reportError(e, '修改基本信息失败') }
}
/** 原始属性表：tavern-map 区块的 properties（成对数组）原样摊开；其余字段排除上面已显示的和坐标类。 */
// 7b：[关联] 的轻字段（relatedPlaces / links / libRefs）在 [关联] 子页签里看，这里不重复列
const SKIP = new Set(['tags', 'note', 'images', 'name', 'description', 'sourceText', 'sourceLinks', 'sourceUrl', 'sourceTitle', 'labelX', 'labelY', 'to', 'properties', 'custom', 'createdAt', 'updatedAt', 'personalNote', ...Object.values(REL_FIELDS)].map((k) => k.toLowerCase()))
const rows = computed(() => {
  const p = props0.value
  const out: Array<[string, string]> = []
  if (Array.isArray(p.properties)) for (const pair of p.properties) if (Array.isArray(pair) && pair.length >= 2) out.push([String(pair[0]), String(pair[1])])
  for (const [k, v] of Object.entries(p)) {
    if (SKIP.has(k.toLowerCase()) || v === undefined) continue
    out.push([k, cell(v)])
  }
  return out
})
/** 属性值照原样分清：空（null）、空字符串、否、0 都不一样，不合并成「空」。 */
function cell(v: unknown): string {
  if (v === null) return '（空）'
  if (v === '') return '（空字符串）'
  if (v === true) return '是'
  if (v === false) return '否'
  if (Array.isArray(v)) return v.length ? `含 ${v.length} 项：${JSON.stringify(v).slice(0, 120)}` : '（空列表）'
  if (typeof v === 'object') return JSON.stringify(v).slice(0, 160)
  return String(v)
}
const moreOpen = ref(false)
const moreQ = ref('')
const more = computed(() => { const t = moreQ.value.trim().toLowerCase(); return t ? visible.value.filter(([k, v]) => k.toLowerCase().includes(t) || v.toLowerCase().includes(t)) : visible.value })
/** 同一份导入数据挂在几张图上：改属性 / 形状是这份数据共用的修改，几张图一起变。 */
const sharedMaps = computed(() => { const src = hit.value?.layer.origin?.source; const s = src ? map.mapSources.find((x) => x.id === src) : null; return s ? new Set(s.uses.filter((u) => u.as === 'data' && u.scene).map((u) => u.scene)).size : 0 })
// 上面已经显示过的不再重复：字段名不分大小写比（tavern-map 成对属性里常是 Name / Type），值和标题、分类一样的也不重复列
const shown = computed(() => (hit.value ? [featureName(hit.value.layer, hit.value.feature), categoryName(hit.value.layer, featureCategory(hit.value.layer, hit.value.feature))].filter(Boolean).map((v) => String(v).trim()) : []))
const visible = computed(() => {
  const fields = new Set(Object.values(hit.value?.layer.fields ?? {}).filter((v): v is string => typeof v === 'string').map((k) => k.toLowerCase()))
  return rows.value.filter(([key, value]) => {
    const k = key.toLowerCase()
    return !key.endsWith('Id') && !SKIP.has(k.toLowerCase()) && !fields.has(k) && !shown.value.includes(value.trim())
  })
})
import { REL_FIELDS } from '../../../core/map/relations'
</script>

<template>
  <div v-if="hit" class="map-finfo" data-testid="map-feature-info">
    <dl class="map-finfo__meta">
      <dt>图层</dt><dd>{{ hit.layer.name }}</dd>
      <dt>分类</dt><dd data-testid="map-feature-cat">{{ categoryName(hit.layer, featureCategory(hit.layer, hit.feature)) ?? '未分类' }}</dd>
      <template v-if="where"><dt>所在</dt><dd class="map-detail__where">{{ where }}</dd></template>
    </dl>
    <p v-if="sharedMaps > 1" class="map-notice" role="note" data-testid="map-feature-shared">这份数据同时用在 {{ sharedMaps }} 张地图上，修改内容会同步到这 {{ sharedMaps }} 张图</p>
    <p v-if="hit.feature.edited?.geometry" class="map-pos__hint" data-testid="map-feature-moved">位置 / 形状改过。画图工具里的 [恢复原位] 只还原位置和形状，不撤销文字属性的修改。</p>
    <div v-if="visible.length" class="map-more" data-testid="map-feature-more">
      <button class="map-removed__toggle" type="button" :aria-expanded="moreOpen" data-testid="map-feature-more-toggle" @click="moreOpen = !moreOpen">{{ moreOpen ? '▾' : '▸' }} 更多属性 ({{ visible.length }})</button>
      <template v-if="moreOpen">
        <input v-if="visible.length > 6" v-model="moreQ" class="map-input" type="search" placeholder="搜属性名或内容…" aria-label="搜属性">
        <dl class="map-finfo__meta map-more__list">
          <template v-for="([key, value], i) in more" :key="i"><dt>{{ key }}</dt><dd>{{ value }}</dd></template>
        </dl>
        <div v-if="!more.length" class="map-empty-note">没有符合的属性</div>
      </template>
    </div>
    <div class="map-entity-tags">
      标签
      <button v-for="t in tags" :key="t" type="button" class="trpg-btn trpg-btn--small" :disabled="map.readOnly" :aria-label="'移除标签' + t" @click="updateTags(t)">{{ t }} ×</button>
      <button v-if="!map.readOnly" class="trpg-icon-btn" type="button" aria-label="添加标签" @click="adding = !adding">＋</button>
      <button v-if="!draft && !map.readOnly" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="feature-edit" @click="start">编辑</button>
    </div>
    <form v-if="adding" class="map-entity-tags" @submit.prevent="updateTags()">
      <input v-model="tag" class="map-input" aria-label="标签名称" placeholder="输入标签，回车添加" @keydown.esc.stop="adding = false">
      <button type="submit" class="trpg-btn trpg-btn--small">添加</button>
    </form>
    <form v-if="draft" class="map-form" @submit.prevent="save">
      <label>名称<input v-model="draft.name" class="map-input" required data-testid="feature-name"></label>
      <label v-if="hit.layer.fields.category">分类<SelectField v-model="draft.category" label="分类" :options="options" /></label>
      <label v-for="pair in draft.pairs" :key="pair.index">{{ pair.key }}<input v-model="pair.value" class="map-input"></label>
      <label v-for="(_,k) in draft.fields" :key="k">{{ k }}<input v-model="draft.fields[k]" class="map-input"></label>
      <button class="trpg-btn trpg-btn--small" type="button" @click="draft = null">取消</button>
      <button class="trpg-btn trpg-btn--small trpg-btn--primary" type="submit" data-testid="feature-apply" :disabled="!draft.name.trim()">应用</button>
    </form>
  </div>
</template>
