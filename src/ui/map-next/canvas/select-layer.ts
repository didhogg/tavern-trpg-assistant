// 选中和临时聚焦的样子（12-18 驾驶员定）：点 = 本体放大 + 柔和光晕；线和面 = 一浅一深两道描边；悬停 = 本体放大 + 暖金细边，线和面脉冲一下；SVG 里的实体 = 虚线框。
//   画图工具的 [选择]、多选、画点预览也用这里的点样式。
import { centreOf } from '../../../core/map/scene-view'
import { effectScope, watch } from 'vue'
import type { Pt } from '../../../core/map/grid'
import { iconPxOf } from '../../../core/map/point-icon'
import { tileCorners } from '../../../core/map/scene-frame'
import { useMapStore } from '../../../stores/map'
import { usePickStore } from '../../../stores/pick'
import { ICONS } from '../../kit/icons'
import { focusKey, hoverRow } from '../party-hover'
import { pxShape } from '../tool-select'
import { useMapTools } from '../tools'
import { colorMap, POINT_EDGE, POINT_PX, pointLook, pointScale } from '../vector'
import { roomsOf } from './hits'
import { createSheet, type Sheet } from './sheet'
import { Z, type Stage } from './stage'

type Marker = ReturnType<typeof useMapStore>['featureItems']['markers'][number]
const colorOf = (m: Marker | undefined): string => pointLook(colorMap(useMapStore().sceneLayers).get(m?.layerId ?? '') ?? '#8A3529', m?.style, 1).fillColor
const radiusOf = (m: Marker | undefined, k: number, grow: number): number => POINT_PX[m?.style?.pointSize ?? 'sm'] * pointScale(k) * grow
const iconOf = (m: Marker | undefined): number | null => (m?.icon ? iconPxOf(m.style, m.iconLevel) : null)

/** 选中的点。图标本体不变色，只加外围两层光晕。 */
export function markSelected(sheet: Sheet, p: Pt, m: Marker | undefined, k: number): void {
  const icon = iconOf(m), r = icon ? icon / 2 + 1 : radiusOf(m, k, 1.15)
  sheet.dot(p, r + 9, 'mn-sel-glow mn-sel-glow--out'); sheet.dot(p, r + 5, 'mn-sel-glow')
  if (!icon) sheet.dot(p, r, 'mn-sel-body', { stroke: POINT_EDGE, 'stroke-width': '1.5px', fill: colorOf(m) })
}
/** 临时聚焦的点（悬停画布 / 悬停列表 / 拖图钉吸中 / 画点命中已有点）。 */
export function markFocused(sheet: Sheet, p: Pt, m: Marker | undefined, k: number): void {
  const icon = iconOf(m)
  if (icon) { sheet.dot(p, icon / 2 + 3, 'mn-focus-ring'); return } // 图标在下面一层：只在外面描一圈，不盖住它
  const r = radiusOf(m, k, 1.2)
  sheet.dot(p, r + 1, 'mn-focus-shadow'); sheet.dot(p, Math.max(1, r - 1), 'mn-focus-body', { stroke: '#FFD36B', 'stroke-width': '2px', fill: colorOf(m) })
}

export function selectLayer(stage: Stage): { destroy(): void } {
  const map = useMapStore(), tools = useMapTools(), scope = effectScope()
  const sel = createSheet(stage, Z.select), pulse = createSheet(stage, Z.pulse), chosen = createSheet(stage, Z.pulse), pick = usePickStore()
  const markerOf = (key: string): Marker | undefined => map.featureItems.markers.find((x) => x.key === key)
  /** areaOnly = 点本身另有记号，这里只描它带着的区块。 */
  function outline(sheet: Sheet, key: string, classes: readonly string[], areaOnly = false): void {
    const h = map.featureAt(key), d = h && map.drawable.find((x) => x.layer.id === h.layer.id)
    if (!h?.feature.geometry || !d) return
    const all = [...(areaOnly ? [] : h.feature.geometry.type === 'GeometryCollection' ? h.feature.geometry.geometries : [h.feature.geometry]), ...(h.feature.area ? [h.feature.area] : [])]
    for (const cls of classes) for (const s of all.map((x) => pxShape(x, d.toPx))) {
      if (s.kind === 'area') sheet.area(s.parts, cls); else if (s.kind === 'line') for (const p of s.parts) sheet.line(p, cls); else for (const p of s.parts.flat()) sheet.dot(p, 12, cls)
    }
  }
  /** 来源图钉带着的房间：选中、指到时一起描边。 */
  function room(sheet: Sheet, thing: string | null, classes: readonly string[]): void {
    if (thing) for (const r of roomsOf(map)) if (r.thing === thing) for (const cls of classes) sheet.area(r.rings.map((ring) => ring.map(([x, y]) => ({ x, y }))), cls)
  }
  const thingOf = (key: string | null): string | null => {
    if (!key) return null
    if (key.startsWith('notes:')) return key
    const i = key.lastIndexOf('/'), h = i > 0 ? map.objectRef({ kind: 'feature', layer: key.slice(0, i), feature: key.slice(i + 1) }) as { kind: string; field?: string; id?: string } : null
    return h?.kind === 'embedded' ? `${h.field}:${h.id}` : null
  }
  function drawSelected(): void {
    sel.clear()
    room(sel, map.pickedThing, ['mn-selring mn-selring--outer', 'mn-selring mn-selring--inner'])
    const s = map.selected
    if (s?.kind === 'svg') { const b = map.svgIndex?.entities.find((x) => x.id === s.id)?.box; if (b) sel.area([[{ x: b.x, y: b.y }, { x: b.x + b.w, y: b.y }, { x: b.x + b.w, y: b.y + b.h }, { x: b.x, y: b.y + b.h }]], 'mn-svgsel'); return }
    if (!s || s.kind === 'party' || !s.id.includes('/') || (tools.active === 'draw' && tools.dMode === 'select')) return // 画图的 [选择] 有自己的画法
    const h = map.featureAt(s.id)
    if (!h || map.hiddenKeys.has(h.layer.id)) return // 图层在左栏藏起来了：画布上没有它，也不画选中
    const m = markerOf(s.id)
    if (m) markSelected(sel, m, m, 2 ** stage.zoom())
    outline(sel, s.id, ['mn-selring mn-selring--outer', 'mn-selring mn-selring--inner'], !!m)
  }
  /** 正在挑：选了的画一个勾（点上面、线和面描边、图块描框）。 */
  function drawPicked(): void {
    chosen.clear()
    const scene = map.current?._id
    if (!pick.onMap || !scene) return
    const tick = (p: Pt): void => { const el = document.createElement('span'); el.className = 'mn-picked'; el.innerHTML = ICONS.check ? `<svg viewBox="0 0 256 256" width="12" height="12" aria-hidden="true">${ICONS.check}</svg>` : ''; chosen.mark(p, el, true) }
    for (const { to } of pick.picked) {
      if (to.kind === 'feature') { const key = `${to.layer}/${to.feature}` as const, m = markerOf(key), p = map.featureAt(key) ? map.featurePoint(key) : null; if (!m) outline(chosen, key, ['mn-selring mn-selring--outer', 'mn-selring mn-selring--inner']); if (p) tick(p) }
      else if (to.kind === 'embedded' && to.scene === scene && to.field === 'tiles') { const t = map.sceneTiles.find((x) => x.id === to.id); if (t) { const c = tileCorners(t).map(([x, y]) => ({ x, y })); chosen.area([c], 'mn-selring mn-selring--inner'); tick({ x: (c[0]!.x + c[2]!.x) / 2, y: (c[0]!.y + c[2]!.y) / 2 }) } }
      else if (to.kind === 'spot') { if (to.scene === scene) tick(to) }
      else if (to.kind === 'embedded' && to.scene === scene) { const i = map.sceneObjects.items.find((x) => x.key === `${to.field}:${to.id}`), p = i ? centreOf(i) : null; if (p) tick(p) }
    }
  }
  function drawPulse(): void {
    pulse.clear()
    const key = focusKey(), m = key ? markerOf(key) : undefined
    if (m) markFocused(pulse, m, m, 2 ** stage.zoom())
    if (key) outline(pulse, key, ['mn-pulse'], !!m)
    room(pulse, thingOf(hoverRow.thing ?? key), ['mn-pulse'])
  }
  let z = 0
  const off = stage.onRest(() => { if (z === stage.zoom()) return; z = stage.zoom(); drawSelected(); drawPulse() }) // 点的大小跟着缩放档走
  scope.run(() => {
    watch([() => map.selected, () => map.featureItems, () => map.objectItems, () => map.hiddenKeys, () => tools.active, () => tools.dMode, () => map.sceneLayers, () => map.svgIndex], drawSelected, { immediate: true, flush: 'post' })
    watch([() => pick.onMap, () => pick.picked, () => map.featureItems, () => map.current?._id, () => map.level?._id, () => map.sceneTiles], drawPicked, { immediate: true, flush: 'post' })
    watch([() => hoverRow.key, () => hoverRow.cv, () => hoverRow.snap, () => hoverRow.thing, () => map.featureItems, () => map.objectItems], drawPulse, { immediate: true, flush: 'post' })
  })
  return { destroy() { scope.stop(); off(); sel.destroy(); pulse.destroy(); chosen.destroy() } }
}
