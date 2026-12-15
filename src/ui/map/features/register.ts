// UNIT 3 要素层往外壳登记（执行文档 P8-U3_要素层 §5）：左栏「要素」标签、画布图层、详情种类（每种要素一种）、批量清单工作台、顶栏搜索来源。
// 外壳不改：只往 UNIT 0 留好的登记表里加。数据、计算都在 stores/map.ts 与 core/map/*，这里只接线。
import { effectScope, markRaw, watch } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useAppStore } from '../../../stores/app'
import { MAP_CANVAS_LAYERS, MAP_DETAIL_KINDS, MAP_WORKBENCHES } from '../shell'
import { MAP_LEFT_PANELS } from '../panels'
import { MAP_SEARCH_SOURCES } from '../../../core/map/search-registry'
import { LAYER_KINDS, SOURCE_FEATURE, selectKindOf, categoriesOf, categoryName, featureCategory, featureName, featureTo, hiddenKey, isFeatureHidden } from '../../../core/map/layers'
import type { LayerCategory } from '../../../core/map/tavern-map/layer-types'
import { FeatureRenderer, type RenderData } from './renderer'
import FeaturePanel from './FeaturePanel.vue'
import FeatureLensHead from './FeatureLensHead.vue'
import NoteHeldTab from '../notes/NoteHeldTab.vue'
import FeatureLinksTab from './FeatureLinksTab.vue'
import { relTab } from '../relations/state'
import FeatureTriggersTab from './FeatureTriggersTab.vue'
import FeatureInfoTab from './FeatureInfoTab.vue'
import FeatureBatch from './FeatureBatch.vue'
import { openDataImport } from './actions'
import { openAlign } from './align'

const FEATURE_KINDS = new Set<string>([...LAYER_KINDS.map((k) => k.kind), SOURCE_FEATURE.kind])

// ───── 左栏「要素」标签（驾驶员 12-12 叫「要素」栏；标签右侧 [＋] = 导入数据） ─────
MAP_LEFT_PANELS.push({
  id: 'features', label: '要素', component: markRaw(FeaturePanel), head: markRaw(FeatureLensHead), search: '筛图层或分类…', removed: 'feature',
  action: { label: '＋', testid: 'map-features-add', run: () => { const m = useMapStore(); if (m.current) openDataImport(m.current._id) } },
})

// ───── 画布图层（tavern-map 画法，见 renderer.ts） ─────
const atlasImages = new Map<string, Promise<HTMLImageElement | null>>()
function loadImage(src: string): Promise<HTMLImageElement | null> {
  let hit = atlasImages.get(src)
  if (!hit) {
    hit = useAppStore().svc().assets.url(src).then((url) => (url ? new Promise<HTMLImageElement | null>((resolve) => {
      const img = new Image()
      img.onload = () => resolve(img)
      img.onerror = () => { console.warn('[trpg-assistant] 图标图集读不出来', src); resolve(null) }
      img.src = url
    }) : null))
    atlasImages.set(src, hit)
  }
  return hit
}
/** 当前画布上的要素画法（UNIT 4 画图：点下去先问有没有点中要素，没点中才开始画）。 */
let active: FeatureRenderer | null = null
/** 画布像素处点中的要素键（没点中 / 点中聚合圈 = null）。 */
export function featureHitAt(c: { x: number; y: number }): string | null { const k = active?.hit(c.x, c.y) ?? null; return k === 'consumed' ? null : k }
/** 画图改形状时先不画这一条（Geoman 的可编辑图形画在原处）。 */
export const editingFeature = { key: null as string | null, set(k: string | null) { this.key = k; refreshEditing?.() } }
let refreshEditing: (() => void) | null = null
MAP_CANVAS_LAYERS.push({
  id: 'features',
  mount(ctx) {
    const map = useMapStore()
    const base = map.base
    const s = map.current
    const renderer = new FeatureRenderer(ctx.map, ctx.proj, {
      tiles: base.kind === 'tiles', minTileZoom: base.kind === 'tiles' ? base.tiles.minZoom : null,
      sceneW: s?.width ?? 1, sceneH: s?.height ?? 1,
    })
    active = renderer
    let lastData: RenderData | null = null
    const withoutEditing = (d: RenderData): RenderData => {
      const k = editingFeature.key
      return k ? { ...d, regions: d.regions.filter((x) => x.key !== k), streets: d.streets.filter((x) => x.key !== k), markers: d.markers.filter((x) => x.key !== k) } : d
    }
    refreshEditing = () => { if (lastData) renderer.setData(withoutEditing(lastData)) }
    const scope = effectScope()
    scope.run(() => {
      watch(() => map.featureItems, async (items) => {
        const categories = new Map<string, LayerCategory>()
        const atlases: RenderData['atlases'] = new Map()
        for (const { layer } of map.drawable) {
          for (const c of layer.style.categories ?? []) categories.set(`${layer.id}|${c.id}`, c)
          const icons = layer.style.icons
          if (icons?.atlas && icons.frames) {
            const img = await loadImage(icons.atlas)
            if (img) atlases.set(layer.id, { image: img, frames: icons.frames as Record<string, { x: number; y: number; width: number; height: number }> })
          }
        }
        const kinds = new Map<string, string>()
        for (const { layer } of map.drawable) for (const f of layer.features) kinds.set(`${layer.id}/${f.id}`, selectKindOf(layer))
        lastData = { ...items, categories, atlases, kinds }
        renderer.setData(withoutEditing(lastData))
      }, { immediate: true })
      watch(() => map.selected, (sel) => renderer.setSelected(sel && FEATURE_KINDS.has(sel.kind) ? sel.id : null), { immediate: true })
    })
    return {
      hit: (_p, c) => {
        const key = renderer.hit(c.x, c.y)
        if (key === 'consumed' || key === null) return key
        const found = map.featureAt(key)
        return found ? { kind: selectKindOf(found.layer), id: key } : null
      },
      dispose: () => { scope.stop(); renderer.dispose(); if (active === renderer) { active = null; refreshEditing = null } },
    }
  },
  problems: () => {
    const map = useMapStore()
    // 读取器说没有几何的层本来就不画（要素栏原位灰显），不算「对不上」
    const bad = map.sceneLayers.filter((l) => l.meta?.geometry !== 'no' && map.layerDraw(l).state === 'mismatch')
    if (!bad.length) return []
    const first = map.layerDraw(bad[0]!)
    const reason = first.state === 'mismatch' ? first.reason : ''
    return [{
      id: 'features-mismatch',
      text: bad.length === 1 ? `「${bad[0]!.name}」和底图格式对不上，没画出来：${reason}` : `${bad.length} 层数据和底图格式对不上，没画出来（例：「${bad[0]!.name}」${reason}）`,
      action: { label: '手动对齐位置…', run: () => openAlign(bad[0]!.id) },
    }]
  },
})

// ───── 详情（每种要素一种；名称 / 所在由 store 算） ─────
function targets(id: string) {
  const m = useMapStore()
  const hit = m.featureAt(id)
  return hit ? featureTo(hit.feature).filter(sid => m.scenes.some(s => s._id === sid)) : []
}
for (const k of [...LAYER_KINDS, SOURCE_FEATURE]) {
  MAP_DETAIL_KINDS.push({
    kind: k.kind,
    icon: k.icon,
    header: markRaw(FeatureInfoTab),
    origin: (id) => { const hit = useMapStore().featureAt(id); return hit ? { kind: 'feature', id, scene: hit.layer.scene } : null },
    resolve: (id) => {
      const map = useMapStore()
      const hit = map.featureAt(id)
      if (!hit) return null
      const where = map.featureWhere(id)
      const at = map.featurePoint(id)
      return { name: featureName(hit.layer, hit.feature), where: [where, map.current?.name, at && '(' + Math.round(at.x) + ', ' + Math.round(at.y) + ')'].filter(Boolean).join(' · ') }
    },
    actions: [
      {
        id: 'center', label: '居中',
        run: (id) => { const p = useMapStore().featurePoint(id); if (p) useMapStore().focusOn(p) },
        disabled: (id) => (useMapStore().featurePoint(id) ? null : '这层数据没画在图上'),
      },
      {
        id: 'move',
        get label() {
          const m = useMapStore()
          return m.subjects.length > 1 ? '移' + m.focused.name + '到这里' : '移到这里'
        },
        run: id => useMapStore().moveToFeature(id),
        disabled: id => {
          const m = useMapStore()
          if (m.readOnly) return '只读'
          const hit = m.featureAt(id)
          if (!hit || !m.featurePoint(id)) return '这层数据没画在图上'
          return isFeatureHidden(m.hiddenKeys, hit.layer, hit.feature) ? '请先重新显示' : null
        },
      },
      ...(k.kind === 'road' ? [] : [{
        id: 'enter', label: '进入子图',
        title: (id: string) => targets(id).length ? '进入子图 ▸' : '＋配子图',
        run: (id: string) => {
          const m = useMapStore()
          const scenes = targets(id)
          if (scenes.length === 1) m.open(scenes[0]!)
          else if (m.ui) { m.ui.detailTab[k.kind] = 'links'; relTab.feature = 'maps' }
        },
      }]),
    ],
    notice: (id) => {
      const m = useMapStore()
      const hit = m.featureAt(id)
      if (!hit || !isFeatureHidden(m.hiddenKeys, hit.layer, hit.feature)) return null
      const cat = featureCategory(hit.layer, hit.feature)
      const layerHidden = m.hiddenKeys.has(hit.layer.id)
      return {
        text: layerHidden ? `所在图层「${hit.layer.name}」已隐藏` : `所属分类「${categoryName(hit.layer, cat)}」已隐藏`,
        action: { label: '重新显示', run: () => m.setHidden([...m.hiddenKeys].filter((x) => x !== hit.layer.id && x !== hiddenKey(hit.layer.id, cat))) },
      }
    },
    tabs: [
      { id: 'notes', label: '笔记', component: markRaw(NoteHeldTab) },
      { id: 'links', label: '关联', component: markRaw(FeatureLinksTab) },
      { id: 'triggers', label: '触发', component: markRaw(FeatureTriggersTab), when: () => k.kind === 'region' },
    ],
  })
}

// ───── 批量清单（从图层 [⋯] 打开，不经工具） ─────
MAP_WORKBENCHES.push({ id: 'feature-batch', label: '批量清单', icon: 'table', component: markRaw(FeatureBatch) })
// ───── 顶栏「搜这张图」：地点 / 区块 / 道路… 按名字；分类 → 左栏筛出这一类 ─────
MAP_SEARCH_SOURCES.push({
  id: 'features', label: '要素',
  items: () => {
    const m = useMapStore()
    return m.drawable.flatMap(({ layer }) => layer.features.map((f) => {
      const id = `${layer.id}/${f.id}`
      const cat = categoryName(layer, featureCategory(layer, f))
      const at = m.featurePoint(id)
      return { id: `f:${id}`, label: featureName(layer, f), badge: cat ? `${layer.name} · ${cat}` : layer.name, select: { kind: selectKindOf(layer), id }, ...(at ? { at } : {}) }
    }))
  },
})
MAP_SEARCH_SOURCES.push({
  id: 'feature-categories', label: '分类',
  items: () => {
    const m = useMapStore()
    return m.drawable.flatMap(({ layer }) => categoriesOf(layer).filter((c) => c.count).map((c) => ({
      id: `c:${layer.id}|${c.id}`, label: c.name, badge: `分类 · ${c.count} 个`,
      run: () => { const u = m.ui; if (u) { u.leftTab = 'features'; u.queries.features = c.name } },
    })))
  },
})
