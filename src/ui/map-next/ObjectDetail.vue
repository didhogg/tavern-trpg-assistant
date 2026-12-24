<script setup lang="ts">
// 右栏「对象详情」（设计 M4 第 5 条 / D20-A 1B 部分）：头栏 [‹] 图标 名称 [编辑|完成] [⋯] [×]；类型（图层有类型字段才画）；[居中][移到这里][进子图▸]；图层、所在；基础只读属性。
//   手画 / 导入一视同仁：能不能改只看图层有没有名称 / 类型字段。编辑没有保存按钮：名称 Enter / 失焦即存、Esc 撤回，类型选中即存，都是 1 步撤销。
//   T2 [选择] 态选中对象直接进编辑态；平时单击对象是查看态。
import { computed, nextTick, reactive, ref, watch } from 'vue'
import { featureCategory, featureName, featureType, typeList } from '../../core/map/layers'
import { isFeatureHidden } from '../../core/map/layer-draw'
import { featureLibRef, type FeatureLibRef } from '../../library/map-view'
import { useMapStore } from '../../stores/map'
import { useToastStore } from '../../stores/toast'
import Icon from '../kit/Icon.vue'
import MoreMenu, { type MenuItem } from '../kit/MoreMenu.vue'
import SelectField from '../kit/SelectField.vue'
import { detailProps } from './detail-props'
import { extraBlocks } from './extra-rows'
import { drawingFacts } from '../../core/map/content/doc-geometry'
import { RO_EDIT } from './texts'
import { DRAW_TYPES, kindOfGeometry } from './tool-draw'
import { useMapTools } from './tools'
import FieldName from './FieldName.vue'
import PositionPage from './PositionPage.vue'
import PropsPage from './PropsPage.vue'
import IconPage from './IconPage.vue'

/** embedded = 放在数据表页里（同一个属性块，不管右栏的选中和返回）：不画返回 / 关闭 / 对象菜单和居中、移到这里、进子图。 */
const props = defineProps<{ featureKey: string; embedded?: boolean }>()
const embedded = computed(() => !!props.embedded)
const emit = defineEmits<{ edited: [] }>()
const map = useMapStore()
const tools = useMapTools()
const toast = useToastStore()

const hit = computed(() => map.featureAt(props.featureKey))
const isPoint = computed(() => { const t = hit.value?.feature.geometry?.type; return t === 'Point' || t === 'MultiPoint' })
const name = computed(() => (hit.value ? featureName(hit.value.layer, hit.value.feature) || '未命名' : ''))
/** 分类从外到里写全（外层 › 里层），和左栏的文件夹是同一份；改类型改的是第一层那一列。 */
const typeText = computed(() => (hit.value ? featureType(hit.value.layer, hit.value.feature) : ''))
const typeField = computed(() => !!hit.value?.layer.fields.category || !!typeText.value)
const typeEditable = computed(() => !!hit.value?.layer.fields.category && !hit.value.layer.meta?.paintedByBase)
const typeValue = computed(() => { const h = hit.value; const c = h ? featureCategory(h.layer, h.feature) : null; return c ?? '' })
const typeOptions = computed(() => { const h = hit.value, k = kindOfGeometry(h?.feature.geometry ?? null); return h ? typeList(h.layer, k ? DRAW_TYPES[k].map((t) => t.name) : []).map((t) => ({ value: t.value, label: t.name })) : [] })
const where = computed(() => map.featureWhere(props.featureKey))
/** FVTT 绘图的专属行（形状、线、填充、文字…）；别的对象没有。 */
const drawing = computed(() => (hit.value ? drawingFacts(hit.value.feature.properties) : null))
const attrs = computed(() => (hit.value ? detailProps(hit.value.layer, hit.value.feature) : []))
const extras = computed(() => (hit.value ? extraBlocks(hit.value.feature) : []))
const expanded = reactive(new Set<string>())
const moreOpen = ref(false)
// 多点（MultiPoint）：成员逐个定位，仍是一条记录（属性只有一份）；只有一个成员时这一行不出现（设计 §9.2）
const members = computed(() => map.featureItems.markers.filter((m) => m.key === props.featureKey))
const memberAt = ref(0)
watch(() => props.featureKey, () => { memberAt.value = 0 })
function stepMember(d: number): void {
  const n = members.value.length
  if (n < 2) return
  memberAt.value = (memberAt.value + d + n) % n
  const m = members.value[memberAt.value]!
  map.focusOn({ x: m.x, y: m.y })
}

const libRef = computed<FeatureLibRef | null>(() => featureLibRef(hit.value?.feature.properties, (map.current?.flags?.['trpg-assistant'] as { libraryMap?: { set?: string } } | undefined)?.libraryMap?.set))

// ── 单页：位置与尺寸（右栏原地换页，‹ 详情 返回；换选中对象 = 回详情）
const page = ref<'detail' | 'pos' | 'icon' | 'props'>('detail')
watch(() => props.featureKey, () => { page.value = 'detail' })
// ── 编辑态
const manual = ref(false)
const editing = computed(() => !map.readOnly && (manual.value || (tools.active === 'draw' && tools.dMode === 'select')))
const draft = ref('')
const nameInput = ref<HTMLTextAreaElement | null>(null)
/** 名称输入框随内容撑高（长名字折行看全）。 */
function fitName(): void { const el = nameInput.value; if (!el) return; el.style.height = 'auto'; el.style.height = `${el.scrollHeight}px` }
watch(() => props.featureKey, () => { manual.value = false; moreOpen.value = false; expanded.clear() })
watch([editing, name], () => { draft.value = name.value }, { immediate: true })
function startEdit(): void {
  if (map.readOnly || embedded.value) { if (!map.readOnly) { manual.value = true; void nextTick(() => nameInput.value?.focus()) } return }
  tools.editObject(props.featureKey) // 设计 §4.1：[编辑] = 切到「画图 · 选择」并选中这个对象（手柄、工作台、右栏字段一起出来）
  if (!(tools.active === 'draw' && tools.dMode === 'select')) { manual.value = true; void nextTick(() => nameInput.value?.focus()) } // 被半成品检查拦下没进工具：至少名称能改
}
/** [完成]：名称先记下，「画图 · 选择」是 [编辑] 带出来的，一起退出（有没画完的由工具自己问）。 */
function endEdit(): void { commitName(); manual.value = false; if (tools.active === 'draw' && tools.dMode === 'select') tools.exit() }
watch(editing, (on) => { if (on) void nextTick(fitName) })
function commitName(): void {
  const next = draft.value.trim()
  if (!next || next === name.value) { draft.value = name.value; return }
  try { map.renameFeature(props.featureKey, next); emit('edited') } catch (e) { draft.value = name.value; toast.push('error', `没能改名：${e instanceof Error ? e.message : String(e)}`) }
}
function onNameKey(e: KeyboardEvent): void {
  if (e.key === 'Enter') { e.preventDefault(); commitName(); (e.target as HTMLElement).blur() }
  else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); draft.value = name.value; (e.target as HTMLElement).blur() }
}
function setType(v: string | undefined): void {
  if (!v || v === typeValue.value) return
  try { map.editFeatureProps(props.featureKey, { category: v }); emit('edited') } catch (e) { toast.push('error', `没能改类型：${e instanceof Error ? e.message : String(e)}`) }
}

defineExpose({ toIcon: () => { page.value = 'icon' } })
// ── 「本战役改过」：导入对象改过哪几样，[恢复原样 ▾] 只恢复其中一样或全部（每次一步撤销）
const parts = computed(() => (hit.value ? map.editedParts(props.featureKey) : []))
const restoreItems = computed<MenuItem[]>(() => [
  ...parts.value.map((p) => ({ key: p.id, label: `只恢复${p.label}`, disabled: map.readOnly, reason: map.readOnly ? RO_EDIT : undefined })),
  ...(parts.value.length > 1 ? [{ key: 'all', label: '全部恢复', sep: true, disabled: map.readOnly }] : []),
])
function onRestore(k: string): void {
  try { const r = map.restoreParts(props.featureKey, k); for (const n of r.notes) toast.push('info', n); emit('edited') } catch (e) { toast.push('error', `没能恢复：${e instanceof Error ? e.message : String(e)}`) }
}
// ── 同一段正文还有别的对象（5etools 图钉和区块各是一个对象，指向同一段正文）：只列出来，一点切过去；两者互不带动
const sibling = computed(() => {
  const r = libRef.value, h = hit.value
  if (!r || !h) return null
  for (const l of map.allLayers) {
    if (l.scene !== h.layer.scene) continue
    for (const f of l.features) {
      if (l.id === h.layer.id && f.id === h.feature.id) continue
      const o = featureLibRef(f.properties, r.set)
      if (o && o.corpus === r.corpus && o.prop === r.prop && o.area === r.area) return { key: `${l.id}/${f.id}`, name: featureName(l, f) || '未命名', kind: f.geometry?.type === 'Point' || f.geometry?.type === 'MultiPoint' ? '图钉' : '区块' }
    }
  }
  return null
})
const hiddenNow = computed(() => !!hit.value && isFeatureHidden(map.hiddenKeys, hit.value.layer, hit.value.feature))
</script>

<template>
  <PositionPage v-if="hit && page === 'pos'" :feature-key="featureKey" @back="page = 'detail'" />
  <IconPage v-else-if="hit && page === 'icon'" :feature-key="featureKey" @back="page = 'detail'" />
  <PropsPage v-else-if="hit && page === 'props'" :feature-key="featureKey" @back="page = 'detail'" />
  <section v-else-if="hit" class="mn-detail" :data-editing="editing ? 'true' : undefined" data-testid="map-detail">
    <template v-if="embedded">
      <div class="mn-detail__bar">
        <span class="mn-detail__gap" />
        <button v-if="editing" class="trpg-btn trpg-btn--primary mn-small" type="button" data-testid="map-detail-done" @click="endEdit">完成</button>
        <button v-else class="trpg-btn mn-small" type="button" :disabled="map.readOnly" :title="map.readOnly ? RO_EDIT : '编辑名称与类型'" data-testid="map-detail-edit" @click="startEdit">编辑</button>
      </div>
      <div class="mn-detail__head">
        <Icon name="map-pin" :size="16" class="mn-detail__icon" />
        <textarea v-if="editing" ref="nameInput" v-model="draft" class="mn-detail__name-input" rows="1" maxlength="80" aria-label="名称" data-testid="map-detail-name-input" @input="fitName" @keydown="onNameKey" @blur="commitName" />
        <strong v-else class="mn-detail__name" :title="name" data-testid="map-detail-name">{{ name }}</strong>
      </div>
    </template>
    <div v-else class="mn-right__acts">
      <span class="mn-detail__gap">搬动、改外观</span>
      <button v-if="editing" class="trpg-btn trpg-btn--primary mn-small" type="button" data-testid="map-detail-done" @click="endEdit">完成</button>
      <button v-else class="trpg-btn mn-small" type="button" :disabled="map.readOnly" :title="map.readOnly ? RO_EDIT : ''" data-testid="map-detail-edit" @click="startEdit">在图上编辑</button>
    </div>
    <div v-if="members.length > 1" class="mn-detail__members" data-testid="map-detail-members">
      <span>共 {{ members.length }} 处</span>
      <button class="mn-iconbtn" type="button" aria-label="上一处" data-testid="map-member-prev" @click="stepMember(-1)"><Icon name="caret-left" :size="14" /></button>
      <span data-testid="map-member-at">第 {{ memberAt + 1 }} 处</span>
      <button class="mn-iconbtn" type="button" aria-label="下一处" data-testid="map-member-next" @click="stepMember(1)"><Icon name="caret-right" :size="14" /></button>
      <button class="trpg-btn mn-small" type="button" data-testid="map-member-center" @click="stepMember(0)">居中这一处</button>
    </div>
    <dl v-if="embedded" class="mn-detail__rows">
      <div v-if="typeField" class="mn-detail__row">
<dt>类型</dt><dd>
        <SelectField v-if="editing && typeEditable" :model-value="typeValue" label="类型" :options="typeOptions" class="mn-detail__sel" data-testid="map-detail-type-sel" @update:model-value="setType" />
        <span v-else data-testid="map-detail-type">{{ typeText || '—' }}</span>
</dd>
</div>
    </dl>
    <dl v-if="drawing" class="mn-detail__rows" data-testid="map-detail-drawing">
      <div v-for="r in drawing" :key="r.key" class="mn-detail__row"><dt>{{ r.label }}</dt><dd :data-testid="`map-drawing-${r.key}`">{{ r.text }}</dd></div>
    </dl>
    <div v-if="sibling" class="mn-detail__edited" data-testid="map-detail-sibling"><span>同一段正文还有：{{ sibling.kind }}「{{ sibling.name }}」</span> <button class="trpg-btn mn-small" type="button" data-testid="map-detail-sibling-go" @click="map.goToFeature(sibling.key, 'pane')">选中它</button></div>
    <div v-if="parts.length" class="mn-detail__edited" data-testid="map-detail-edited"><span>本战役改过：<b data-testid="map-detail-edited-text">{{ parts.map((p) => p.label).join('、') }}</b></span> <MoreMenu label="恢复原样" text="恢复原样 ▾" :items="restoreItems" testid="map-detail-restore" @select="onRestore" /></div>
    <dl class="mn-detail__rows">
      <div class="mn-detail__row"><dt>图层</dt><dd>{{ hit.layer.name }}<span v-if="hiddenNow" class="mn-detail__muted">（地图上已隐藏）</span></dd></div>
      <div v-if="where" class="mn-detail__row"><dt>所在</dt><dd data-testid="map-detail-where">{{ where }}</dd></div>
    </dl>
    <div v-for="b in extras" :key="b.title" class="mn-detail__extra" data-testid="map-detail-extra">
      <p class="mn-detail__extra-t">{{ b.title }}</p>
      <dl class="mn-detail__rows"><div v-for="r in b.rows" :key="r.key" class="mn-detail__row"><dt :title="r.key"><FieldName :name="r.key" /></dt><dd :data-testid="`map-extra-${r.key}`">{{ r.text }}<span v-if="r.differs" class="mn-detail__muted">（和地图文件里写的不一样）</span></dd></div></dl>
    </div>
    <div v-if="attrs.length" class="mn-detail__more" data-testid="map-detail-more">
      <button class="mn-detail__more-btn" type="button" :aria-expanded="moreOpen" data-testid="map-detail-more-toggle" @click="moreOpen = !moreOpen"><span class="mn-detail__caret" :data-open="moreOpen ? 'true' : undefined" aria-hidden="true">▸</span> 更多参数</button>
      <dl v-if="moreOpen" class="mn-detail__rows" data-testid="map-detail-more-rows">
      <div v-for="a in attrs" :key="a.key" class="mn-detail__row">
<dt :title="a.key"><FieldName :name="a.key" /></dt>
        <dd><template v-if="a.long && !expanded.has(a.key)">{{ a.short }}<button class="mn-link" type="button" @click="expanded.add(a.key)">展开</button></template><template v-else>{{ a.text }}</template></dd>
</div>
      </dl>
    </div>
    <div v-if="!embedded" class="mn-right__acts mn-detail__acts">
      <button class="trpg-btn mn-small" type="button" :disabled="!hit.feature.geometry || map.readOnly" :title="map.readOnly ? RO_EDIT : '精确输入位置'" data-testid="map-detail-pos" @click="page = 'pos'">位置与尺寸…</button>
      <button v-if="isPoint" class="trpg-btn mn-small" type="button" data-testid="map-detail-iconpage" @click="page = 'icon'">图标…</button>
      <button class="trpg-btn mn-small" type="button" data-testid="map-detail-props" @click="page = 'props'">全部属性…</button>
    </div>
  </section>
</template>
