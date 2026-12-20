<script setup lang="ts">
// 图层设置 ·「字段与信息」（P8-5A 设计 §4A）：左栏原位换页，页头 `< 要素   图层设置 · 层名`。
//   名称列 / 分类列 / 图标列三行同一种写法：标题 → 下拉 → 最多 3 个样例值 → 一句统计 →（改过作者设定才有）[↺ 恢复作者设置]。
//   没有保存 / 取消：选了就生效，6 秒内可撤销（和数据表改值、右栏改名同一个规矩）。字段候选全部列出（不截断）、按原文件顺序。
//   手画层固定不能改；只读窗口三个下拉换成纯文字；暂不画的层不显示分类列、图标列。页面只读真实读取结果，不猜列名。
import { computed, nextTick, onMounted, ref } from 'vue'
import { fieldCandidates, fieldStat, columnGone, type FieldRole } from '../../core/map/layer-fields'
import { featureName } from '../../core/map/layers'
import { drawState } from '../../core/map/base'
import { useMapStore } from '../../stores/map'
import { useToastStore } from '../../stores/toast'
import Icon from '../kit/Icon.vue'
import IssuePopover from '../kit/IssuePopover.vue'
import SelectField from '../kit/SelectField.vue'
import { openDataTable } from './open-b2'
import { COORD_TYPES } from '../../core/map/content/table-coords'

const props = defineProps<{ layerId: string; focus?: FieldRole | null }>()
const emit = defineEmits<{ back: [] }>()
const map = useMapStore()
const toast = useToastStore()

const layer = computed(() => map.sceneLayers.find((l) => l.id === props.layerId) ?? map.allLayers.find((l) => l.id === props.layerId) ?? null)
const cands = computed(() => (layer.value ? fieldCandidates(layer.value) : []))
const loaded = computed(() => !!layer.value && (layer.value.loaded === 'all' || layer.value.loaded === undefined) && !layer.value.pending)
const drawn = computed(() => layer.value?.origin?.type === 'drawn')
const noPoints = computed(() => !!layer.value && !!map.base && drawState(map.base, layer.value).state === 'no-geometry')
const readOnly = computed(() => map.readOnly)
const failure = ref<Partial<Record<FieldRole, string>>>({})

interface RoleDef { role: FieldRole; title: string; fixed?: string }
const roles = computed<RoleDef[]>(() => [
  { role: 'name', title: '名称列', ...(drawn.value ? { fixed: '名称（手画，固定）' } : {}) },
  ...(noPoints.value ? [] : [{ role: 'category' as const, title: '分类列', ...(drawn.value ? { fixed: '要素类型（手画，固定）' } : {}) }]),
  ...(noPoints.value ? [] : [{ role: 'icon' as const, title: '图标列', ...(drawn.value ? { fixed: '手画点的图标在画图时选，或在要素上单独设' } : {}) }]),
])

// ───────── 坐标（设计 §9.3；只有「表、没有几何」的层才有）：横列、纵列、坐标类型三项，选了即生效 + 6 秒撤销 ─────────
const isSourceTable = computed(() => layer.value?.origin?.type === 'source' && (noPoints.value || !!layer.value.meta?.coordSet))
const coordSet = computed(() => layer.value?.meta?.coordSet ?? {})
const coordStat = computed(() => layer.value?.meta?.coordStat ?? null)
const coordFailure = ref('')
const colOptions = computed(() => [{ value: '__none__', label: '不用' }, ...cands.value.map((c) => ({ value: c.name, label: `${c.name}\u3000${c.samples.slice(0, 2).join(' · ')}` }))])
const typeOptions = computed(() => [{ value: '__none__', label: '还没选' }, ...COORD_TYPES])
const colLabel = (v: string | undefined): string => v ?? '不用'
const typeLabel = computed(() => COORD_TYPES.find((t) => t.value === coordSet.value.type)?.label ?? '还没选')
function setCoord(key: 'xCol' | 'yCol' | 'coordType', picked: string | undefined): void {
  const l = layer.value
  if (!l || readOnly.value) return
  const v = !picked || picked === '__none__' ? undefined : picked
  coordFailure.value = ''
  try {
    map.setLayerCoords(l.id, { [key]: v } as never)
    toast.undoable('已改坐标设置', () => { try { void map.undoDraw() } catch (e) { toast.error(`没能撤销：${e instanceof Error ? e.message : String(e)}`) } })
  } catch (e) { coordFailure.value = `没改成：${e instanceof Error ? e.message : String(e)}` }
}
const coordText = computed(() => {
  const st = coordStat.value
  if (!st) return coordSet.value.x || coordSet.value.y || coordSet.value.type ? '三项都选了才会上画布；现在只能查表' : '没选坐标列，这张表只能查表，不上画布'
  const bad = st.rows - st.ok
  return `已读 ${st.rows} 行：${st.ok} 行能放上去${bad ? ` · ${bad} 行不是数字` : ''}`
})
const badRows = computed(() => (coordStat.value?.bad ?? []).map((id) => ({ text: `第 ${id} 行` })))

const NONE = '__none__'
const AUTHOR = '__author__'
const current = (role: FieldRole): string | undefined => layer.value?.fields[role]
const userSet = (role: FieldRole): string | undefined => layer.value?.meta?.fieldSet?.[role]
function authorText(role: FieldRole): string | null {
  const a = layer.value?.meta?.author
  if (role === 'name') return a?.name ? `作者设定：${a.name}` : null
  if (role === 'icon') return a?.icon === 'kml' ? '作者设定：KML 图标样式' : a?.icon === 'path' ? '作者设定：FVTT 图钉图' : null
  return null
}
/** 下拉当前值：用户改过 = 他选的列（空串 = 不用）；没改过 = 作者设定（有）/ 不用。 */
function modelOf(role: FieldRole): string {
  const u = userSet(role)
  if (u !== undefined) return u === '' ? NONE : u
  return authorText(role) ? AUTHOR : NONE
}
function optionsOf(role: FieldRole): Array<{ value: string; label: string }> {
  const out: Array<{ value: string; label: string }> = []
  const a = authorText(role)
  if (a) out.push({ value: AUTHOR, label: a })
  out.push({ value: NONE, label: '不用' })
  for (const c of cands.value) out.push({ value: c.name, label: `${c.name}\u3000${c.samples.slice(0, 2).join(' · ')}\u3000${c.filled}` })
  const cur = userSet(role)
  if (cur && !cands.value.some((c) => c.name === cur)) out.push({ value: cur, label: `${cur}（这一列在当前文件里找不到了）` })
  return out
}
const selectedLabel = (role: FieldRole): string => {
  const m = modelOf(role)
  if (m === AUTHOR) return authorText(role) ?? ''
  if (m === NONE) return '不用'
  return columnGone(cands.value, m, loaded.value) ? `${m}（这一列在当前文件里找不到了）` : m
}
const gone = (role: FieldRole): boolean => { const u = userSet(role); return !!u && columnGone(cands.value, u, loaded.value) }
/** 现在生效的列名（用户改过的；没改过取层上登记的）。 */
const effective = (role: FieldRole): string | null => { const c = current(role); return c ? c : null }
const samplesOf = (role: FieldRole): string[] => cands.value.find((c) => c.name === effective(role))?.samples ?? []
const statOf = (role: FieldRole) => (layer.value && !gone(role) ? fieldStat(layer.value, role, effective(role), (f) => featureName(layer.value!, f)) : null)
function statText(role: FieldRole): string {
  const st = statOf(role)
  if (!effective(role)) return role === 'name' ? '没选名称列，名字显示「无名称#编号」' : role === 'category' ? '没选分类列，左栏不分类' : '没选图标列，按「单点 › 分类 › 地图自带 › 图层默认」往下找'
  if (gone(role)) return '这一列找不到了，效果按「不用」处理'
  if (!st) return ''
  const head = loaded.value ? `共 ${st.read} 条` : `已读 ${st.read} 条`
  if (role === 'name') return `${head}，${st.filled} 条有值`
  if (role === 'category') return `${head}，分成 ${st.kinds ?? 0} 类，${st.empty} 条没有值${(st.kinds ?? 0) > 20 && st.filled && (st.kinds ?? 0) / st.filled > 0.5 ? `；几乎每条都不一样，分出来会有 ${st.kinds} 类` : ''}`
  return `${st.usable ?? 0} 个能用 · ${st.empty} 个空 · ${st.missing?.length ?? 0} 个找不到`
}
const missingIssues = computed(() => (statOf('icon')?.missing ?? []).map((m) => ({ text: `${m.name}：${m.value}` })))
// 补上图标文件（5A §4A）：把用户挑的图片放进这份数据的原件里，图标列写的相对路径就找得到
const iconInput = ref<HTMLInputElement | null>(null)
const iconDir = ref<HTMLInputElement | null>(null)
const canAttach = computed(() => !readOnly.value && layer.value?.origin?.type === 'source' && !!layer.value.origin.source && missingIssues.value.length > 0)
const attachNote = ref('')
async function onIconFiles(e: Event): Promise<void> {
  const el = e.target as HTMLInputElement
  const picked = Array.from(el.files ?? []).map((file) => ({ path: (file as File & { webkitRelativePath?: string }).webkitRelativePath || file.name, file }))
  el.value = ''
  const l = layer.value
  if (!l || l.origin?.type !== 'source' || !l.origin.source || !picked.length) return
  attachNote.value = ''
  try {
    const r = await map.attachFiles(l.origin.source, picked, (statOf('icon')?.missing ?? []).map((m) => String(m.value)))
    attachNote.value = r.added ? `补上了 ${r.added} 个图标文件${r.stillMissing.length ? `，还有 ${r.stillMissing.length} 种写法没对上` : ''}` : '挑的文件里没有对得上缺口的（按路径或文件名对）'
  } catch (err) { attachNote.value = `没补成功：${err instanceof Error ? err.message : String(err)}` }
}

function change(role: FieldRole, picked: string): void {
  const l = layer.value
  if (!l || readOnly.value) return
  const next = picked === AUTHOR ? undefined : picked === NONE ? '' : picked
  if (next === userSet(role)) return
  failure.value = { ...failure.value, [role]: '' }
  try {
    map.setLayerFields(l.id, { [role]: next })
    const said = role === 'name' ? '已改名称列' : role === 'category' ? '已改分类列' : '已改图标列'
    toast.undoable(said, () => { try { void map.undoDraw() } catch (e) { toast.error(`没能撤销：${e instanceof Error ? e.message : String(e)}`) } })
  } catch (e) { failure.value = { ...failure.value, [role]: `没改成：${e instanceof Error ? e.message : String(e)}` } }
}
const restore = (role: FieldRole): void => change(role, AUTHOR)

const where = computed(() => [...map.breadcrumb.map((x) => (x as { name?: string }).name ?? ''), map.level?.name ?? ''].filter(Boolean).join(' › '))
const info = computed(() => {
  const l = layer.value
  if (!l) return []
  const meta = l.meta
  const nFields = cands.value.length
  return [
    { k: '位置', v: where.value || '—' },
    { k: '来源', v: l.source?.label ?? (l.origin?.type === 'drawn' ? '手画' : '旧版导入') },
    { k: '格式', v: [meta?.readerKind ?? '', typeof l.count === 'number' ? `${l.count} 条` : '', nFields ? `${nFields} 个字段` : ''].filter(Boolean).join(' · ') || '—' },
    { k: '坐标', v: l.space === 'px' ? '场景像素' : '经纬度（经图片配准）' },
  ]
})
const root = ref<HTMLElement | null>(null)
onMounted(async () => {
  await nextTick()
  if (props.focus) root.value?.querySelector<HTMLElement>(`[data-role="${props.focus}"]`)?.scrollIntoView({ block: 'nearest' })
})
const table = (): void => { const l = layer.value; if (l) openDataTable(l.id, l.name, !!l.pending, l.origin?.type === 'source' ? l.origin.source ?? null : null) }
</script>

<template>
  <div ref="root" class="mn-set" data-testid="map-layer-settings">
    <div class="mn-set__head">
      <button class="mn-iconbtn" type="button" aria-label="返回要素列表" data-testid="map-layer-settings-back" @click="emit('back')"><Icon name="caret-left" :size="14" /></button>
      <span class="mn-set__crumb"><button class="mn-link" type="button" @click="emit('back')">要素</button><span class="mn-set__title" :title="layer?.name">图层设置 · {{ layer?.name ?? '' }}</span></span>
    </div>
    <div class="mn-left__scroll">
      <p v-if="!layer" class="mn-left__none" data-testid="map-layer-settings-gone">这一层找不到了，可能已经被移除。</p>
      <template v-else>
        <p v-if="readOnly" class="mn-set__note" data-testid="map-layer-settings-ro">只读窗口不能改</p>
        <template v-if="isSourceTable">
          <h4 class="mn-set__sec">坐标</h4>
          <section class="mn-set__row" data-role="coords" data-testid="map-layer-coords">
            <label class="mn-set__label">横坐标列</label>
            <p v-if="readOnly" class="mn-set__fixed">{{ colLabel(coordSet.x) }}</p>
            <SelectField v-else :model-value="coordSet.x ?? '__none__'" class="mn-set__sel" label="横坐标列" :options="colOptions" :selected-label="colLabel(coordSet.x)" data-testid="map-layer-coord-x" @update:model-value="setCoord('xCol', $event)" />
            <label class="mn-set__label">纵坐标列</label>
            <p v-if="readOnly" class="mn-set__fixed">{{ colLabel(coordSet.y) }}</p>
            <SelectField v-else :model-value="coordSet.y ?? '__none__'" class="mn-set__sel" label="纵坐标列" :options="colOptions" :selected-label="colLabel(coordSet.y)" data-testid="map-layer-coord-y" @update:model-value="setCoord('yCol', $event)" />
            <label class="mn-set__label">坐标是</label>
            <p v-if="readOnly" class="mn-set__fixed">{{ typeLabel }}</p>
            <SelectField v-else :model-value="coordSet.type ?? '__none__'" class="mn-set__sel" label="坐标类型" :options="typeOptions" :selected-label="typeLabel" data-testid="map-layer-coord-type" @update:model-value="setCoord('coordType', $event)" />
            <p class="mn-set__stat" data-testid="map-layer-coord-stat">{{ coordText }}
              <IssuePopover v-if="badRows.length" title="不是数字的行" label="看是哪些" :issues="badRows" test-id="map-layer-coord-bad" :size="13" />
            </p>
            <p v-if="coordFailure" class="mn-set__err" role="alert">{{ coordFailure }}</p>
          </section>
        </template>
        <h4 class="mn-set__sec">字段</h4>
        <section v-for="r in roles" :key="r.role" class="mn-set__row" :data-role="r.role" :data-testid="`map-layer-field-${r.role}`">
          <label class="mn-set__label">{{ r.title }}</label>
          <p v-if="r.fixed" class="mn-set__fixed">{{ r.fixed }}</p>
          <template v-else>
            <p v-if="readOnly" class="mn-set__fixed" :data-testid="`map-layer-field-${r.role}-text`">{{ selectedLabel(r.role) }}</p>
            <SelectField v-else :model-value="modelOf(r.role)" class="mn-set__sel" :label="r.title" :options="optionsOf(r.role)" :selected-label="selectedLabel(r.role)" :data-testid="`map-layer-field-${r.role}-select`" @update:model-value="change(r.role, $event ?? NONE)" />
            <p v-if="samplesOf(r.role).length" class="mn-set__samples" :title="samplesOf(r.role).join(' · ')">{{ samplesOf(r.role).join(' · ') }}</p>
            <p v-if="!cands.length && !r.fixed" class="mn-set__samples" data-testid="map-layer-nofields">这一层还没读出字段</p>
            <p class="mn-set__stat" :class="{ 'is-bad': gone(r.role) }" :data-testid="`map-layer-field-${r.role}-stat`">{{ statText(r.role) }}
              <IssuePopover v-if="r.role === 'icon' && missingIssues.length" title="找不到图标文件的点" label="看是哪些" :issues="missingIssues" test-id="map-layer-icon-missing" :size="13" />
            </p>
            <template v-if="r.role === 'icon' && canAttach">
              <button class="mn-ghost mn-small" type="button" data-testid="map-layer-icon-attach" @click="iconInput?.click()">补上图标文件…</button>
              <button class="mn-ghost mn-small" type="button" data-testid="map-layer-icon-attach-dir" @click="iconDir?.click()">选图标文件夹…</button>
              <input ref="iconInput" type="file" multiple accept="image/*" hidden data-testid="map-layer-icon-input" @change="onIconFiles" />
              <input ref="iconDir" type="file" webkitdirectory hidden data-testid="map-layer-icon-dir-input" @change="onIconFiles" />
            </template>
            <p v-if="r.role === 'icon' && attachNote" class="mn-set__samples" role="status" data-testid="map-layer-icon-attach-note">{{ attachNote }}</p>
            <p v-if="failure[r.role]" class="mn-set__err" role="alert">{{ failure[r.role] }}</p>
            <button v-if="!readOnly && userSet(r.role) !== undefined && authorText(r.role)" class="mn-feat__reset mn-set__restore" type="button" :data-testid="`map-layer-field-${r.role}-restore`" @click="restore(r.role)"><Icon name="arrow-counter-clockwise" :size="13" />恢复作者设置</button>
          </template>
        </section>
        <h4 class="mn-set__sec">图层信息</h4>
        <dl class="mn-set__info">
          <template v-for="x in info" :key="x.k"><dt>{{ x.k }}</dt><dd>{{ x.v }}</dd></template>
        </dl>
        <button class="mn-ghost mn-small mn-set__table" type="button" data-testid="map-layer-settings-table" @click="table">查看数据表…</button>
        <p class="mn-set__note">改动只存当前战役，原文件不变。</p>
      </template>
    </div>
  </div>
</template>
