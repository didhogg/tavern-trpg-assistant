// 画布上的「队伍与对象」层（设计 M4 第 2、3 条 + D26 1B 部分）：队伍图钉（可拖 / 放置磁吸）、附近半径参考圈、选中双环、右栏附近悬停脉冲、
// 平时的单击选中 / 双击进子图 / 点空白取消选中。工具激活时只留图钉（半透明锁拖）和参考圈，输入全交给工具层。
// 颜色、线宽全交给 CSS（类名 mn-*）；这里只管几何。坐标：场景像素 x 向右 y 向下；Leaflet 简单坐标系用 [-y, x]。
import { pinDragJustEnded } from './scene-pins'
import L from 'leaflet'
import type { Geometry } from 'geojson'
import { effectScope, watch, watchEffect } from 'vue'
import type { Pt } from '../../core/map/grid'
import { selectKindOf, featureTo } from '../../core/map/layers'
import { radiusToDisplay } from '../../core/map/nearby-radius'
import { gridOf } from '../../core/map/grid'
import { ICONS } from '../kit/icons'
import { useToastStore } from '../../stores/toast'
import { useMapStore } from '../../stores/map'
import { calibratedGrid, radiusUnit, unitValueText } from './nearby-view'
import { useMapNav } from './nav'
import { focusKey, hoverRow } from './party-hover'
import { snapPlace } from './party-snap'
import { focusLayers, softSelectLayers } from './point-select'
import { hitFeature, hitStack, overlapTier, hitMarker } from './tool-select'
import { useMapTools } from './tools'
import { iconPxOf } from '../../core/map/point-icon'
import { colorMap, pointLook } from './vector'

const ll = (p: Pt): L.LatLngExpression => [-p.y, p.x]
const pt = (l: L.LatLng): Pt => ({ x: l.lng, y: -l.lat })
export const PIN_W = 28, PIN_H = 36

/** 图钉：Phosphor map-pin Fill（水滴）+ 白色圆心 + 「队伍」小名牌；针尖对准落点（iconAnchor 底边中点）。 */
function pinIcon(): L.DivIcon {
  const el = document.createElement('span')
  el.className = 'mn-pin'
  const d = /d="([^"]+)"/.exec(ICONS['map-pin-fill'] ?? '')?.[1] ?? ''
  el.innerHTML = `<svg class="mn-pin__svg" viewBox="40 16 176 224" width="${PIN_W}" height="${PIN_H}" aria-hidden="true"><circle class="mn-pin__core" cx="128" cy="104" r="34"/><path class="mn-pin__drop" d="${d}"/></svg><span class="mn-pin__tag">队伍</span><i class="mn-pin__shadow"></i>`
  return L.divIcon({ html: el, className: 'mn-pin-wrap', iconSize: [PIN_W, PIN_H], iconAnchor: [PIN_W / 2, PIN_H] })
}
const bubbleIcon = (text: string): L.DivIcon => {
  const el = document.createElement('span'); el.className = 'mn-tl mn-tl--bubble'; el.textContent = text
  el.style.setProperty('--dx', '10px'); el.style.setProperty('--dy', '0px')
  return L.divIcon({ html: el, className: 'mn-tl-wrap', iconSize: [0, 0] })
}

/** 几何换成场景像素后的形状（给选中环 / 脉冲环画）：点、折线组、多边形组。 */
function shapeOf(g: Geometry | null, toPx: (x: number, y: number) => [number, number]): { points: Pt[]; lines: Pt[][]; polys: Pt[][][] } {
  const out = { points: [] as Pt[], lines: [] as Pt[][], polys: [] as Pt[][][] }
  if (!g) return out
  const p = (c: number[]): Pt => { const [x, y] = toPx(c[0]!, c[1]!); return { x, y } }
  const add = (geo: Geometry): void => {
    if (geo.type === 'Point') out.points.push(p(geo.coordinates))
    else if (geo.type === 'MultiPoint') geo.coordinates.forEach((c) => out.points.push(p(c)))
    else if (geo.type === 'LineString') out.lines.push(geo.coordinates.map(p))
    else if (geo.type === 'MultiLineString') geo.coordinates.forEach((l) => out.lines.push(l.map(p)))
    else if (geo.type === 'Polygon') out.polys.push(geo.coordinates.map((r) => r.map(p)))
    else if (geo.type === 'MultiPolygon') geo.coordinates.forEach((poly) => out.polys.push(poly.map((r) => r.map(p))))
    else if (geo.type === 'GeometryCollection') geo.geometries.forEach(add)
  }
  add(g)
  return out
}

export interface PartyCanvas { destroy(): void }

export function attachPartyCanvas(lf: L.Map, host: HTMLElement): PartyCanvas {
  const map = useMapStore()
  const tools = useMapTools()
  const nav = useMapNav()
  const toast = useToastStore()
  const scope = effectScope()
  const pane = (name: string, z: number, events = false): void => { const p = lf.createPane(name); p.style.zIndex = String(z); if (!events) p.style.pointerEvents = 'none' }
  pane('mn-ring', 440); pane('mn-sel', 445); pane('mn-pulse', 446); pane('mn-party', 460, true)
  const svg = (name: string): L.SVG => L.svg({ pane: name, padding: 0.5 })
  const ringSvg = svg('mn-ring'), selSvg = svg('mn-sel'), pulseSvg = svg('mn-pulse')
  const ringGroup = L.layerGroup().addTo(lf)
  const selGroup = L.layerGroup().addTo(lf)
  const pulseGroup = L.layerGroup().addTo(lf)
    const sceneW = (): number => map.current?.width ?? 0
  const scale = (): number => 2 ** lf.getZoom()
  let alt = false
  const onAlt = (e: KeyboardEvent): void => { alt = e.altKey }
  const onPointer = (e: PointerEvent): void => { alt = e.altKey }
  window.addEventListener('keydown', onAlt); window.addEventListener('keyup', onAlt); host.addEventListener('pointermove', onPointer, true)

  // ───────── 队伍图钉 ─────────
  let pin: L.Marker | null = null
  let dragging = false
  /** 工具激活时画布上不显示任何代表队伍位置的东西（图钉、参考圈、磁吸高亮）；退出工具后回来。 */
  const pinPoint = (): Pt | null => (map.partyMarker && !tools.active ? map.partyMarker : null)
  const pinEl = (): Element | null | undefined => pin?.getElement()?.querySelector('.mn-pin')
  /** 被吸中的点 = 走统一的「临时聚焦」样式；图钉“咔哒”下沉贴近；右栏「在：…」实时回显。at 空 = 取消。 */
  function showSnap(p: Pt | null, at?: string): void {
    const on = !!(p && at && map.featureItems.markers.some((x) => x.key === at))
    hoverRow.snap = on ? at! : null
    pinEl()?.classList.toggle('is-snapped', on)
  }
  const candidate = (p: Pt, free: boolean) => snapPlace(map.featureItems.markers, p, scale(), free)
  function ensurePin(p: Pt): void {
    if (!pin) {
      pin = L.marker(ll(p), { icon: pinIcon(), pane: 'mn-party', draggable: true, keyboard: false, riseOnHover: false, autoPan: false }).addTo(lf)
      pin.on('click', () => { map.clearSelection(); map.select('party', map.focused.who) })
      pin.on('dragstart', () => { dragging = true; pinEl()?.classList.add('is-lifted') })
      pin.on('drag', () => {
        if (!pin) return
        const s = candidate(pt(pin.getLatLng()), alt)
        if (s.at) pin.setLatLng(ll(s.point)) // 针尖吸到圆心
        map.dragPreview = { point: s.point, ...(s.at ? { at: s.at } : {}) }
        showSnap(s.at ? s.point : null, s.at)
      })
      pin.on('dragend', () => {
        if (!pin) return
        dragging = false
        const raw = pt(pin.getLatLng()), s = candidate(raw, alt)
        showSnap(null); map.dragPreview = null
        pinEl()?.classList.remove('is-lifted')
        try { map.placeParty(s.point, s.at) } catch (e) { toast.push('error', `没能移动队伍：${e instanceof Error ? e.message : String(e)}`) }
        const cur = pinPoint(); if (cur && pin) pin.setLatLng(ll(cur)) // 成功 = 已是新位置；失败 = 弹回原处
      })
    } else pin.setLatLng(ll(p))
  }
  const locked = (): boolean => map.readOnly || tools.placing
  function syncPin(): void {
    const p = pinPoint()
    if (!p) { pin?.remove(); pin = null; showSnap(null); return }
    ensurePin(p)
    if (!pin!.getElement()) return
    const el = pin!.getElement()!.querySelector('.mn-pin')
    el?.classList.toggle('is-selected', map.selected?.kind === 'party')
    el?.classList.toggle('is-readonly', map.readOnly)
    if (locked()) pin!.dragging?.disable(); else pin!.dragging?.enable()
  }

  // ───────── 附近半径参考圈 ─────────
  function syncRing(): void {
    ringGroup.clearLayers()
    const p = pinPoint(), w = sceneW()
    if (!p || !w || (!map.adjusting && !map.fadeRing)) return
    const r = map.radius * w
    const live = map.adjusting
    L.circle(ll(p), { renderer: ringSvg, interactive: false, radius: r, className: `mn-ring${live ? '' : ' is-ref'}`, fill: false, pane: 'mn-ring' }).addTo(ringGroup)
    if (!live) return
    L.polyline([ll(p), ll({ x: p.x + r, y: p.y })], { renderer: ringSvg, interactive: false, className: 'mn-ring-line', pane: 'mn-ring' }).addTo(ringGroup)
    const g = gridOf(map.current), u = radiusUnit(calibratedGrid(g) ? g : null)
    const text = `${unitValueText(radiusToDisplay(map.radius, w, map.cellPx), u.per)}${u.label === '% 图宽' ? '%' : u.label}`
    L.marker(ll({ x: p.x + r, y: p.y }), { icon: bubbleIcon(text), interactive: false, keyboard: false, pane: 'mn-ring' }).addTo(ringGroup)
  }

  // ───────── 选中双环 / 悬停脉冲 ─────────
  function outline(group: L.LayerGroup, svgR: L.SVG, key: string, klass: string): void {
    const h = map.featureAt(key)
    const d = h ? map.drawable.find((x) => x.layer.id === h.layer.id) : undefined
    if (!h || !d) return
    const s = shapeOf(h.feature.geometry, d.toPx)
    const base = { renderer: svgR, interactive: false, fill: false, pane: svgR.options.pane } as L.PathOptions
    for (const c of s.points) L.circleMarker(ll(c), { ...base, radius: 12, className: klass }).addTo(group)
    for (const l of s.lines) L.polyline(l.map(ll), { ...base, className: klass }).addTo(group)
    for (const poly of s.polys) L.polygon(poly.map((r) => r.map(ll)) as L.LatLngExpression[][], { ...base, className: klass }).addTo(group)
  }
  function syncSelection(): void {
    selGroup.clearLayers()
    const s = map.selected
    if (!s || s.kind === 'party' || !s.id.includes('/')) return
    if (tools.active === 'draw' && tools.dMode === 'select') return // T2 [选择] 有自己的选中画法
    const h = map.featureAt(s.id)
    if (!h || map.hiddenKeys.has(h.layer.id)) return // 图层在左栏被藏起来：画布上没有这个对象，也不画选中环
    const m = map.featureItems.markers.find((x) => x.key === s.id)
    if (m) { // 点：本体放大 + 柔和光晕（不套同心环）
      const color = pointLook(colorMap(map.sceneLayers).get(m.layerId) ?? '#8A3529', m.style, 1).fillColor
      for (const l of softSelectLayers(ll({ x: m.x, y: m.y }), color, m.style?.pointSize, lf.getZoom(), selSvg, selSvg.options.pane, m.icon ? iconPxOf(m.style, m.iconLevel) : undefined)) l.addTo(selGroup)
      return
    }
    outline(selGroup, selSvg, s.id, 'mn-selring mn-selring--outer'); outline(selGroup, selSvg, s.id, 'mn-selring mn-selring--inner')
  }
  function syncPulse(): void {
    pulseGroup.clearLayers()
    const key = focusKey()
    if (!key) return
    const m = map.featureItems.markers.find((x) => x.key === key)
    if (m) { // 点：统一的临时聚焦（不画脉冲环）
      const color = pointLook(colorMap(map.sceneLayers).get(m.layerId) ?? '#8A3529', m.style, 1).fillColor
      for (const l of focusLayers(ll({ x: m.x, y: m.y }), color, m.style?.pointSize, lf.getZoom(), pulseSvg, pulseSvg.options.pane, m.icon ? iconPxOf(m.style, m.iconLevel) : undefined)) l.addTo(pulseGroup)
    } else outline(pulseGroup, pulseSvg, key, 'mn-pulse') // 线 / 面：沿用轮廓脉冲
  }

  // ───────── 输入：放置、单击选中、双击进子图 ─────────
  const touch = (e: L.LeafletMouseEvent): boolean => (e.originalEvent as PointerEvent).pointerType === 'touch'
  function onClick(e: L.LeafletMouseEvent): void {
    if (pinDragJustEnded()) return // 刚拖完笔记图钉补出来的那下 click
    // 画布上有「点图放下」的引导（复制到其他地图的落点等）时，这一下只是落点，不当成选中对象 / 弹叠选卡
    if (tools.active || map.guide?.pick) return
    const p = pt(e.latlng), k = scale()
    if (map.local?.ui.picking) {
      if (map.pickRequest) { map.acceptPick(p, 1 / k); return }
      const s = candidate(p, e.originalEvent.altKey)
      try { map.placeParty(s.point, s.at) } catch (err) { toast.push('error', `没能放置：${err instanceof Error ? err.message : String(err)}`) }
      return
    }
    map.closeOverlap()
    // 这个位置命中的全部东西，上面的在前：点 > 线 > 面（小的在前）> 图块（上层在前）。叠选卡只在点（或线）这一档有 ≥ 2 个时弹；Alt（Option）+ 点击 = 选当前选中对象下面的那一个，连续点一路往下
    const stack = hitStack(map.featureItems, p, k, touch(e))
    // SVG 底图里的实体（有 id 的图形、文字）：排在数据要素之后、图块之前
    const svgHit = map.svgIndex?.hit(p.x, p.y) ?? null
    const order: Array<{ key: string; tile: boolean; svg?: boolean }> = [...stack.markers, ...stack.lines, ...stack.regions].map((key): { key: string; tile: boolean; svg?: boolean } => ({ key, tile: false })).concat(svgHit ? [{ key: svgHit.id, tile: false, svg: true }] : [], map.sceneTilesAtPoint({ x: p.x, y: p.y }).map((key) => ({ key, tile: true })))
    const choose = (it: { key: string; tile: boolean; svg?: boolean } | undefined): boolean => {
      if (!it) return false
      if (it.svg) { map.select('svg', it.key); return true }
      if (it.tile) { map.select('tile', it.key); return true }
      const h = map.featureAt(it.key)
      if (!h) return false
      map.select(selectKindOf(h.layer), it.key)
      return true
    }
    if (e.originalEvent.altKey) {
      const cur = map.selected && map.selected.kind !== 'party' ? order.findIndex((o) => o.key === map.selected!.id) : -1
      if (choose(order[cur >= 0 ? Math.min(order.length - 1, cur + 1) : 0])) return
    } else {
      const tier = overlapTier(stack)
      if (tier) { map.overlapCard = { at: { x: e.containerPoint.x, y: e.containerPoint.y }, keys: tier }; return }
      if (choose(order[0])) return
    }
    if (map.selected) map.clearSelection()
  }
  function onDbl(e: L.LeafletMouseEvent): void {
    if (tools.active === 'measure' || tools.active === 'draw' || tools.active === 'grid') return
    if (map.local?.ui.picking) return
    const p = pt(e.latlng), k = scale()
    const key = hitFeature(map.featureItems, p, k, touch(e))
    const h = key ? map.featureAt(key) : null
    if (h) {
      const targets = featureTo(h.feature).filter((id) => map.scenes.some((s) => s._id === id))
      if (targets.length === 1) { nav.go({ scene: targets[0]! }, 'pin'); return }
      const at = map.featurePoint(key!)
      if (at) { lf.setView(ll(at), Math.min(lf.getMaxZoom(), lf.getZoom() + 1)); return }
    }
    lf.setZoomAround(e.latlng, Math.min(lf.getMaxZoom(), lf.getZoom() + (e.originalEvent.shiftKey ? -1 : 1)))
  }
  function onMove(e: L.LeafletMouseEvent): void {
    if (!map.local?.ui.picking || map.pickRequest || tools.active) {
      if (!dragging) showSnap(null)
      // 平时（没有工具、不在放置）：鼠标指着点 = 统一的临时聚焦 + 手型光标
      if (!tools.active && !map.local?.ui.picking && !dragging) {
        const h = hitMarker(map.featureItems, pt(e.latlng), scale(), touch(e))
        const k = h?.key ?? null
        if (hoverRow.cv !== k) { hoverRow.cv = k; host.dataset.cursor = k ? 'pointer' : '' }
      } else if (hoverRow.cv) hoverRow.cv = null
      return
    }
    hoverRow.cv = null
    const s = candidate(pt(e.latlng), e.originalEvent.altKey)
    showSnap(s.at ? s.point : null, s.at)
  }
  const onOut = (): void => { if (!dragging) showSnap(null); if (hoverRow.cv) { hoverRow.cv = null; if (!tools.active) host.dataset.cursor = '' } }
  const onZoom = (): void => { syncSelection(); syncPulse() }
  lf.on('zoomend', onZoom) // 点的选中画法跟缩放档（低缩放时点会缩小）
  lf.on('click', onClick).on('dblclick', onDbl).on('mousemove', onMove).on('mouseout', onOut)

  scope.run(() => {
    watchEffect(() => { host.classList.toggle('is-placing', tools.placing && !map.pickRequest) ; host.classList.toggle('is-placing-pick', tools.placing && !!map.pickRequest) })
    watch([() => map.partyMarker, () => map.selected, () => tools.active, () => map.readOnly, () => tools.placing, () => map.current?._id, () => map.level?._id], syncPin, { immediate: true, flush: 'post' })
    watch([() => map.partyMarker, () => tools.active, () => map.radius, () => map.adjusting, () => map.fadeRing, () => map.cellPx, () => map.current?._id], syncRing, { immediate: true, flush: 'post' })
    watch([() => map.selected, () => map.featureItems, () => map.hiddenKeys, () => tools.active, () => tools.dMode, () => map.sceneLayers], syncSelection, { immediate: true, flush: 'post' })
    watch(() => [hoverRow.key, hoverRow.cv, hoverRow.snap, map.featureItems], syncPulse, { immediate: true, flush: 'post' })
    // 切图 / 选中别的对象：参考圈收掉（设计：一直留到选中他物或切图）
    watch(() => map.current?._id, () => { map.adjusting = false; map.fadeRing = false; map.radiusPreview = null })
    watch(() => map.selected, (s) => { if (s && s.kind !== 'party') map.fadeRing = false })
  })

  return {
    destroy() {
      scope.stop()
      lf.off('click', onClick).off('dblclick', onDbl).off('mousemove', onMove).off('mouseout', onOut).off('zoomend', onZoom)
      window.removeEventListener('keydown', onAlt); window.removeEventListener('keyup', onAlt); host.removeEventListener('pointermove', onPointer, true)
      pin?.remove(); pin = null; hoverRow.snap = null; hoverRow.cv = null
      host.classList.remove('is-placing', 'is-placing-pick')
    },
  }
}
