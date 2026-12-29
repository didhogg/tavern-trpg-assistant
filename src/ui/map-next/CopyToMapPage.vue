<script setup lang="ts">
// 右栏「复制到其他地图」专项单页（设计 §11A；单项与批量共用）：选目标图和楼层 → 放进哪个图层 → 下一步（画布切到目标图预览）→ 引导条 [复制]。
//   点、线、面可以跨图复制；图块只能在同一张图复制（写进「不复制」块，逐条原因）。复制出的是目标图里独立的一份，一次写入、一步撤销。
import { computed, ref } from 'vue'
import { levelsOf } from '../../core/map/data'
import { countsText } from '../../core/map/batch'
import type { CopyGeom } from '../../core/map/copy-plan'
import { useMapStore } from '../../stores/map'
import Icon from '../kit/Icon.vue'
import SelectField from '../kit/SelectField.vue'

const map = useMapStore()
const flow = computed(() => map.copyFlow)
const query = ref('')
const GEOM: Record<CopyGeom, string> = { point: '点', line: '线', area: '面' }
const NEW = 'new'

const counts = computed(() => {
  const c = { point: 0, line: 0, area: 0, tile: 0, wall: 0 }
  for (const it of flow.value?.snap ?? []) c[it.geom] += 1
  return c
})
const usable = computed(() => (flow.value?.snap ?? []).filter((x) => x.px))
const skipped = computed(() => [...(flow.value?.excluded ?? []), ...(flow.value?.snap ?? []).filter((x) => !x.px).map((x) => ({ name: x.name, why: '这一层的坐标对不回场景，暂时不能复制。' }))])

interface Row { key: string; scene: string; level: string; label: string; depth: number; here: boolean; scene_name: string; head: boolean }
/** 目标树：地图集 → 地图 → 楼层（只到楼层一级、单选）；当前这一层灰着写「（当前）」。 */
const rows = computed<Row[]>(() => {
  const out: Row[] = []
  const f = flow.value
  const q = query.value.trim().toLowerCase()
  const groups = [...map.atlasList.map((a) => ({ id: a._id as string | null, name: a.name })), ...(map.loose.length ? [{ id: null as string | null, name: '未归类' }] : [])]
  for (const g of groups) {
    const list = map.flatIn(g.id).filter((r) => !q || (r.scene.name ?? '').toLowerCase().includes(q))
    if (!list.length) continue
    out.push({ key: `a:${g.id}`, scene: '', level: '', label: g.name, depth: 0, here: false, scene_name: '', head: true })
    for (const { scene, depth } of list) {
      const lv = levelsOf(scene)
      if (lv.length <= 1) { out.push({ key: `${scene._id}|${lv[0]?._id ?? ''}`, scene: scene._id, level: lv[0]?._id ?? '', label: scene.name ?? '未命名', depth: depth + 1, here: !!f && f.origin.scene === scene._id, scene_name: scene.name ?? '', head: false }); continue }
      out.push({ key: `s:${scene._id}`, scene: '', level: '', label: scene.name ?? '未命名', depth: depth + 1, here: false, scene_name: '', head: true })
      for (const l of lv) out.push({ key: `${scene._id}|${l._id}`, scene: scene._id, level: l._id, label: l.name ?? '楼层', depth: depth + 2, here: !!f && f.origin.scene === scene._id && f.origin.level === l._id, scene_name: scene.name ?? '', head: false })
    }
  }
  return out
})
const anyTarget = computed(() => rows.value.some((r) => !r.head && !r.here))
const picked = computed(() => (flow.value?.target ? `${flow.value.target.scene}|${flow.value.target.level}` : ''))
const place = computed(() => map.copyRelation)
const layerOptions = (g: CopyGeom): Array<{ value: string; label: string }> => {
  const t = flow.value?.target
  const have = t ? map.targetLayers(t.scene, t.level, g) : []
  const first = flow.value?.snap.find((x) => x.geom === g)?.srcLayerName ?? ''
  return [...have.map((l) => ({ value: l.id, label: l.name })), { value: NEW, label: `新建「复制 · ${first}」` }]
}
const layerOf = (g: CopyGeom): string => flow.value?.layers[g] ?? NEW
const setLayer = (g: CopyGeom, v: string | undefined): void => { if (flow.value && v) flow.value.layers = { ...flow.value.layers, [g]: v } }
const overflow = computed(() => map.copyPlanNow?.blocked ?? null)
const noteCount = computed(() => (flow.value?.snap ?? []).filter((x) => Array.isArray(x.props.note) && x.props.note.length).length)
const canNext = computed(() => !!flow.value?.target && usable.value.length > 0)
</script>

<template>
  <section v-if="flow" class="mn-detail mn-copyto" data-testid="map-copyto">
    <div class="mn-detail__bar">
      <button class="mn-iconbtn" type="button" aria-label="返回" data-testid="map-copyto-back" @click="map.closeCopy()"><Icon name="arrow-left" :size="16" /></button>
      <strong class="mn-batch__title" data-testid="map-copyto-title">复制到其他地图</strong>
    </div>
    <p class="mn-batch__counts" data-testid="map-copyto-counts">复制 {{ usable.length }} 个<template v-if="usable.length">：{{ countsText(counts) }}</template></p>
    <p v-if="flow.stage === 'place'" class="mn-batch__hint mn-copyto__prev" data-testid="map-copyto-previewing">正在预览：<template v-if="place?.same">按原坐标放好了，点画布上方的 [复制]。</template><template v-else>在画布上点一下放下，点别处可以改位置，然后点 [复制]。</template></p>
    <div v-if="skipped.length" class="mn-copyto__skip" data-testid="map-copyto-skip">
      <b>不复制 {{ skipped.length }} 个</b>
      <ul><li v-for="(s, i) in skipped" :key="i" data-testid="map-copyto-skip-row">{{ s.name }}：{{ s.why }}</li></ul>
    </div>
    <label class="mn-search mn-search--tree"><Icon name="magnifying-glass" :size="14" /><input v-model="query" type="text" placeholder="搜地图…" aria-label="搜地图" data-testid="map-copyto-search" autocomplete="off"></label>
    <ul class="mn-copyto__tree" role="radiogroup" aria-label="复制到" data-testid="map-copyto-tree">
      <li v-for="r in rows" :key="r.key" :style="{ '--ind': r.depth }" :class="{ 'is-head': r.head }">
        <span v-if="r.head" class="mn-copyto__head"><Icon :name="r.key.startsWith('a:') ? 'folder-simple' : 'map-trifold'" :size="14" />{{ r.label }}</span>
        <label v-else class="mn-copyto__row" :class="{ 'is-here': r.here }">
          <input type="radio" name="copyto" :value="r.key" :checked="picked === r.key" :disabled="r.here || flow.stage === 'place'" :data-testid="`map-copyto-target-${r.scene}-${r.level}`" @change="map.chooseCopyTarget(r.scene, r.level)">
          <span>{{ r.label }}<small v-if="r.here">（当前）</small></span>
        </label>
      </li>
      <li v-if="!anyTarget" class="mn-copyto__none" data-testid="map-copyto-none">本战役没有其他地图或楼层。</li>
    </ul>
    <template v-if="flow.target">
      <div v-for="g in map.copyGeoms" :key="g" class="mn-batch__row" :data-testid="`map-copyto-layer-${g}`">
        <b>放进图层（{{ GEOM[g] }}）</b>
        <SelectField :model-value="layerOf(g)" :label="`放进图层 ${GEOM[g]}`" :options="layerOptions(g)" class="mn-batch__sel" :data-testid="`map-copyto-layer-sel-${g}`" @update:model-value="setLayer(g, $event)" />
      </div>
      <p class="mn-batch__use" data-testid="map-copyto-where"><b>位置：</b><template v-if="place?.same">两张图能对上：按原坐标自动放。</template><template v-else>两张图对不上：下一步在图上点位置。</template></p>
      <div v-if="place && !place.same" class="mn-batch__row" data-testid="map-copyto-size-row">
        <b>大小</b>
        <span class="mn-seg" role="group" aria-label="大小"><button class="mn-seg__b" :class="{ 'is-on': flow.size === 'grid' }" type="button" :disabled="!place.sizes.includes('grid')" :title="place.sizes.includes('grid') ? '' : '两张图的网格都校准了才能按格'" data-testid="map-copyto-size-grid" @click="flow.size = 'grid'">按格</button><button class="mn-seg__b" :class="{ 'is-on': flow.size === 'px' }" type="button" data-testid="map-copyto-size-px" @click="flow.size = 'px'">按像素</button></span>
      </div>
      <p class="mn-batch__hint" data-testid="map-copyto-info"><Icon name="info" :size="13" />复制后是目标图里独立的一份：名字、类型、属性、图标和颜色都带着，另记一笔「复制自」。<template v-if="noteCount">关联的 {{ noteCount }} 篇笔记在目标图也能打开（同一篇，不复制正文）。</template></p>
    </template>
    <p v-if="overflow && flow.stage === 'place'" class="trpg-field__err" role="alert" data-testid="map-copyto-blocked">{{ overflow }}</p>
    <p v-if="flow.error" class="trpg-field__err" role="alert" data-testid="map-copyto-err">{{ flow.error }}</p>
    <div class="mn-right__acts mn-copyto__acts">
      <button class="trpg-btn mn-small" type="button" data-testid="map-copyto-cancel" @click="map.closeCopy()">取消</button>
      <button v-if="flow.stage === 'choose'" class="trpg-btn trpg-btn--primary mn-small" type="button" :disabled="!canNext" data-testid="map-copyto-next" @click="map.startCopyPlace()">下一步</button>
      <button v-else class="trpg-btn mn-small" type="button" data-testid="map-copyto-rechoose" @click="map.backToChoose()">重新选目标</button>
    </div>
  </section>
</template>
