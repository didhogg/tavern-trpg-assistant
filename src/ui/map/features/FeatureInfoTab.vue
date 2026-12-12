<script setup lang="ts">
// 要素详情「基本」标签（UNIT 3，执行文档 §5）：分类 · 通往（④）· 来源说明（改过的文字优先，tavern-map 同样做法）· 链接 · 原始属性表。
// 只显示：数据都是导入时原样留下的属性（core/map/layers.ts 读），这里不改、不算。
import { computed } from 'vue'
import { useMapStore } from '../../../stores/map'
import { categoryName, featureCategory, featureTo, kindLabel } from '../../../core/map/layers'
import Icon from '../../kit/Icon.vue'

const props = defineProps<{ id: string }>()
const map = useMapStore()
const hit = computed(() => map.featureAt(props.id))
const props0 = computed(() => hit.value?.feature.properties ?? {})
const cat = computed(() => (hit.value ? categoryName(hit.value.layer, featureCategory(hit.value.layer, hit.value.feature)) : null))
const text = computed(() => { const p = props0.value; const t = p.sourceText ?? p.description; return typeof t === 'string' && t.trim() ? t : null })
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
/** 链接：tavern-map 的 sourceLinks / links / sourceUrl（同一个地址只列一次）。 */
const links = computed(() => {
  const p = props0.value, seen = new Set<string>(), out: Array<{ title: string; url: string }> = []
  const add = (title: unknown, url: unknown) => { if (typeof url === 'string' && /^https?:\/\//.test(url) && !seen.has(url)) { seen.add(url); out.push({ title: typeof title === 'string' && title ? title : url, url }) } }
  for (const key of ['sourceLinks', 'links']) { const v = p[key]; if (Array.isArray(v)) for (const l of v) if (isObj(l)) add(l.title, l.url) }
  add(p.sourceTitle, p.sourceUrl)
  return out
})
const to = computed(() => (hit.value ? featureTo(hit.value.feature).map((id) => map.scenes.find((s) => s._id === id)).filter((s): s is NonNullable<typeof s> => !!s) : []))
/** 原始属性表：tavern-map 区块的 properties（成对数组）原样摊开；其余字段排除上面已显示的和坐标类。 */
const SKIP = new Set(['name', 'description', 'sourceText', 'sourceLinks', 'links', 'sourceUrl', 'sourceTitle', 'labelX', 'labelY', 'to', 'properties', 'custom', 'createdAt', 'updatedAt'])
const rows = computed(() => {
  const p = props0.value
  const out: Array<[string, string]> = []
  if (Array.isArray(p.properties)) for (const pair of p.properties) if (Array.isArray(pair) && pair.length >= 2) out.push([String(pair[0]), String(pair[1])])
  for (const [k, v] of Object.entries(p)) {
    if (SKIP.has(k) || v === null || v === undefined || v === '') continue
    out.push([k, typeof v === 'object' ? JSON.stringify(v) : String(v)])
  }
  return out
})
</script>

<template>
  <div v-if="hit" class="map-finfo" data-testid="map-feature-info">
    <dl class="map-finfo__meta">
      <dt>图层</dt><dd>{{ hit.layer.name }}<template v-if="hit.layer.name !== kindLabel(hit.layer.kind)">（{{ kindLabel(hit.layer.kind) }}）</template></dd>
      <template v-if="cat"><dt>分类</dt><dd data-testid="map-feature-cat">{{ cat }}</dd></template>
      <template v-if="to.length">
        <dt>通往</dt>
        <dd><button v-for="s in to" :key="s._id" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="map-feature-to" @click="map.open(s._id)">{{ s.name }} ▸</button></dd>
      </template>
      <template v-if="hit.feature.properties.custom === true"><dt>来源</dt><dd>自建图钉</dd></template>
    </dl>
    <div v-if="text" class="map-finfo__text" data-testid="map-feature-text">{{ text }}</div>
    <ul v-if="links.length" class="map-finfo__links">
      <li v-for="l in links" :key="l.url"><Icon name="arrow-right" :size="12" /><a :href="l.url" target="_blank" rel="noopener noreferrer">{{ l.title }}</a></li>
    </ul>
    <details v-if="rows.length" class="map-finfo__props">
      <summary>原始属性（{{ rows.length }}）</summary>
      <table><tbody><tr v-for="([k, v], i) in rows" :key="i"><th>{{ k }}</th><td>{{ v }}</td></tr></tbody></table>
    </details>
    <div v-if="!text && !links.length && !rows.length && !cat" class="map-empty">这个要素只有名字和位置</div>
  </div>
</template>
