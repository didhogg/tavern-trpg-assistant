<script setup lang="ts">
// 底部「批量清单」（UNIT 3，骨架 §7.4.2）：一层的要素排成表，能搜名字、只看画布视野里的；
// 列 ☐ | 名称 | 上级 / 分类 | 通往 | 笔记（列登记表 BATCH_COLUMNS：UNIT 8 / 9 再加触发 / AI 列）；
// 勾选后 [改上级 / 分类 ▾] [链接到… ▾]（地图 = 批量设 ④；相关地点 / 库内容 / 网页 = 批量加关联轻字段，7b）[打标签]（给挂着的笔记加标签）[删除] [取消]；
// 点行（非勾选处）= 画布居中 + 右栏详情。
// 写都走 store（setFeatures / removeFeatures），这里不算数据。
import { computed, ref, watch } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useToastStore } from '../../../stores/toast'
import { categoriesOf, categoryName, featureCategory, featureName, featureParent, featureTo, kindLabel, regionsOf, type MapFeature, type MapLayer } from '../../../core/map/layers'
import SelectField from '../../kit/SelectField.vue'
import Checkbox from '../../kit/Checkbox.vue'
import GroupCheck from '../../kit/GroupCheck.vue'
import MoreMenu from '../../kit/MoreMenu.vue'
import { askConfirm } from '../../kit/confirm'
import { reportError } from '../actions'
import { noteRefs } from '../../../core/map/journal'
import { askName, pickPlace, pickRef } from '../notes/actions'

const map = useMapStore()
const toast = useToastStore()
const layerId = computed({
  get: () => { const s = map.current; const want = s ? map.ui?.batch[s._id] : undefined; return map.sceneLayers.find((l) => l.id === want)?.id ?? map.sceneLayers[0]?.id ?? '' },
  set: (v: string) => { const s = map.current, u = map.ui; if (s && u) u.batch[s._id] = v },
})
const layer = computed<MapLayer | null>(() => map.sceneLayers.find((l) => l.id === layerId.value) ?? null)
const layerOptions = computed(() => map.sceneLayers.map((l) => ({ value: l.id, label: `${l.name}（${kindLabel(l.kind)} ${l.features.length}）` })))
const q = ref('')
const inView = ref(false)
const picked = ref<Set<string>>(new Set())
watch(layerId, () => { picked.value = new Set() })

/** 上级的显示名：区块层按编号找名字（tavern-map 的 parentId / regionId 是区块编号）。 */
const regionNames = computed(() => new Map(map.sceneLayers.filter((l) => l.kind === 'region').flatMap(regionsOf).map((r) => [r.id, r.name])))
const sceneName = (id: string) => map.scenes.find((s) => s._id === id)?.name ?? null
const BATCH_COLUMNS = [
  { id: 'name', label: '名称', value: (l: MapLayer, f: MapFeature) => featureName(l, f) },
  { id: 'parent', label: '上级 / 分类', value: (l: MapLayer, f: MapFeature) => [featureParent(l, f) ? regionNames.value.get(featureParent(l, f)!) ?? featureParent(l, f) : null, categoryName(l, featureCategory(l, f))].filter(Boolean).join(' · ') },
  { id: 'to', label: '通往', value: (_l: MapLayer, f: MapFeature) => featureTo(f).map(sceneName).filter(Boolean).join('、') },
  { id: 'note', label: '笔记', value: (_l: MapLayer, f: MapFeature) => { const ns = noteRefs(f.properties.note).map((n) => map.noteById.get(n)).filter((n) => !!n); return ns.length ? `${ns.length} 条 · ${ns[0]!.name}` : '' } },
]
const LIMIT = 300
const all = computed(() => {
  const l = layer.value
  if (!l) return []
  const text = q.value.trim().toLowerCase()
  const box = inView.value ? map.viewBounds : null
  return l.features.filter((f) => {
    if (text && !featureName(l, f).toLowerCase().includes(text)) return false
    if (box) { const p = map.featurePoint(`${l.id}/${f.id}`); if (!p || p.x < box.minX || p.x > box.maxX || p.y < box.minY || p.y > box.maxY) return false }
    return true
  })
})
const shown = computed(() => all.value.slice(0, LIMIT))
const pickedInList = computed(() => all.value.filter((f) => picked.value.has(f.id)).length)
function setPick(id: string, on: boolean): void { const s = new Set(picked.value); if (on) s.add(id); else s.delete(id); picked.value = s }
function pickAll(on: boolean): void { picked.value = on ? new Set(all.value.map((f) => f.id)) : new Set() }
function openRow(f: MapFeature): void {
  const l = layer.value
  if (!l) return
  const key = `${l.id}/${f.id}`
  map.select(l.kind, key)
  const p = map.featurePoint(key)
  if (p) map.focusOn(p)
}

// ───── 批量操作（操作登记表；后面 UNIT 加 [批量设 AI] [打标签] [链接到库 / 网页]） ─────
const ids = computed(() => [...picked.value])
const off = computed(() => map.readOnly)
/** 改上级 / 分类：有分类列 = 改分类；只有上级列（区块）= 改上级区块。 */
const reassignItems = computed(() => {
  const l = layer.value
  if (!l) return []
  if (l.fields.category) return categoriesOf(l).map((c) => ({ key: `cat:${c.id}`, label: `分类 → ${c.name}` }))
  if (l.fields.parent) return [{ key: 'parent:', label: '上级 → （无）' }, ...[...regionNames.value].map(([id, name]) => ({ key: `parent:${id}`, label: `上级 → ${name}` }))]
  return []
})
function reassign(key: string): void {
  const l = layer.value
  if (!l) return
  try {
    if (key.startsWith('cat:') && l.fields.category) map.setFeatures(l.id, ids.value, { [l.fields.category]: key.slice(4) })
    else if (key.startsWith('parent:') && l.fields.parent) map.setFeatures(l.id, ids.value, { [l.fields.parent]: key.slice(7) || undefined })
    toast.push('success', `已改 ${ids.value.length} 项`)
  } catch (e) { reportError(e, '批量修改没成功') }
}
const linkItems = computed(() => [
  { key: '__place__', label: '相关地点…', icon: 'map-pin' }, { key: '__lib__', label: '人物 / 库内容…', icon: 'book-open' }, { key: '__web__', label: '网页链接…', icon: 'globe' },
  ...map.flat.filter((n) => n.scene._id !== map.current?._id).map((n, i) => ({ key: n.scene._id, label: `通往 ${'　'.repeat(n.depth)}${n.scene.name}`, ...(i ? {} : { sep: true }) })), { key: '__clear__', label: '清除「通往」' },
])
const holders = () => { const l = layer.value; return l ? ids.value.map((id) => ({ kind: 'feature' as const, key: `${l.id}/${id}` })) : [] }
/** 链接到相关地点 / 库内容 / 网页：每个选中的地点各加一条（同 [关联] 里的 [＋]）。 */
async function linkMore(key: string): Promise<void> {
  const hs = holders()
  try {
    if (key === '__place__') { const k = await pickPlace([], ''); if (!k) return; for (const h of hs) if (h.key !== k) await map.addRelated(h, k) }
    else if (key === '__lib__') { const a = await pickRef({ only: ['people', 'library'], mode: 'inline' }); if (a?.kind !== 'inline') return; for (const h of hs) await map.addLibRef(h, a.tag) }
    else { const url = await askName({ title: '批量加网页链接', label: '网址（https://…）' }); if (!url) return; for (const h of hs) if (!map.linksOf(h).some((x) => x.url === url.trim())) await map.addLink(h, { title: '', url }) }
    toast.push('success', `已给 ${hs.length} 项加上`)
  } catch (e) { reportError(e, '批量链接没成功') }
}
/** [打标签]：标签在笔记上（左栏 #标签筛选），给选中地点挂着的笔记都加上；没挂笔记的地点说一声。 */
async function tagNotes(): Promise<void> {
  const l = layer.value
  if (!l) return
  const notes = [...new Set(l.features.filter((f) => picked.value.has(f.id)).flatMap((f) => noteRefs(f.properties.note)).filter((n) => map.noteById.has(n)))]
  const bare = l.features.filter((f) => picked.value.has(f.id) && !noteRefs(f.properties.note).some((n) => map.noteById.has(n))).length
  if (!notes.length) { toast.push('info', '选中的地点都还没有笔记，先给它们写笔记再打标签'); return }
  const tag = (await askName({ title: '打标签', label: `给这 ${notes.length} 条笔记加上标签`, suggest: [...new Set(map.notes.flatMap((n) => n.tags))].slice(0, 12) }))?.trim().replace(/^#/, '')
  if (!tag) return
  try {
    for (const id of notes) { const n = map.noteById.get(id)!; if (!n.tags.includes(tag)) map.setNoteTags(id, [...n.tags, tag]) }
    toast.push('success', `${notes.length} 条笔记加上了 #${tag}${bare ? `（${bare} 个地点没有笔记，没加）` : ''}`)
  } catch (e) { reportError(e, '打标签没成功') }
}
function linkTo(key: string): void {
  const l = layer.value
  if (!l) return
  if (key.startsWith('__') && key !== '__clear__') { void linkMore(key); return }
  try {
    map.setFeatures(l.id, ids.value, { to: key === '__clear__' ? undefined : [key] })
    toast.push('success', key === '__clear__' ? `已清除 ${ids.value.length} 项的「通往」` : `${ids.value.length} 项已链接到「${sceneName(key) ?? ''}」`)
  } catch (e) { reportError(e, '链接没成功') }
}
async function remove(): Promise<void> {
  const l = layer.value
  if (!l) return
  const ok = await askConfirm({ title: '删除要素', message: `从「${l.name}」删除选中的 ${ids.value.length} 项？删了可以重新导入这一层。`, confirmLabel: '删除', danger: true })
  if (!ok) return
  try { map.removeFeatures(l.id, ids.value); picked.value = new Set(); toast.push('success', '已删除') } catch (e) { reportError(e, '删除没成功') }
}
</script>

<template>
  <div class="map-batch" data-testid="map-batch">
    <div v-if="!picked.size" class="map-batch__bar">
      <SelectField v-model="layerId" :options="layerOptions" label="哪一层" data-testid="map-batch-layer" />
      <input v-model="q" class="map-input" type="search" placeholder="搜名称…" aria-label="搜名称" data-testid="map-batch-search">
      <Checkbox v-model="inView" label="只看画布视野内">只看视野内</Checkbox>
      <span class="map-row__meta" data-testid="map-batch-count">{{ all.length }} 项</span>
    </div>
    <div v-else class="map-batch__bar map-batch__bar--ops" data-testid="map-batch-ops">
      <strong>已选 {{ picked.size }} 项</strong>
      <MoreMenu v-if="reassignItems.length" label="改上级 / 分类" text="改上级 / 分类" :items="reassignItems.map((x) => ({ ...x, disabled: off }))" testid="map-batch-reassign" @select="reassign" />
      <MoreMenu label="链接到…" text="链接到…" :items="linkItems.map((x) => ({ ...x, disabled: off }))" testid="map-batch-link" @select="linkTo" />
      <button class="trpg-btn trpg-btn--small" type="button" :disabled="off" data-testid="map-batch-tag" @click="tagNotes">打标签</button>
      <button class="trpg-btn trpg-btn--small" type="button" :disabled="off" data-testid="map-batch-delete" @click="remove">删除</button>
      <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="map-batch-cancel" @click="picked = new Set()">取消</button>
    </div>
    <div class="map-batch__table">
      <table v-if="layer">
        <thead>
          <tr>
            <th class="map-batch__check"><GroupCheck :selected="pickedInList" :total="all.length" :label="layer.name" @change="pickAll" /></th>
            <th v-for="c in BATCH_COLUMNS" :key="c.id">{{ c.label }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="f in shown" :key="f.id" :data-feature="f.id" :aria-selected="map.selected?.id === `${layer.id}/${f.id}`" data-testid="map-batch-row" @click="openRow(f)">
            <td class="map-batch__check" @click.stop><Checkbox :model-value="picked.has(f.id)" :label="`选 ${featureName(layer, f)}`" @update:model-value="(v: boolean) => setPick(f.id, v)" /></td>
            <td v-for="c in BATCH_COLUMNS" :key="c.id">{{ c.value(layer, f) }}</td>
          </tr>
        </tbody>
      </table>
      <div v-if="all.length > LIMIT" class="map-recog">只列前 {{ LIMIT }} 项，继续输入名字可以缩小范围</div>
      <div v-if="layer && !all.length" class="map-empty">没有符合的要素</div>
    </div>
  </div>
</template>
