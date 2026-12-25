// 点线面（规划 §4.9）：数据是 map.featureItems（场景像素），画图归 OpenLayers 的矢量图层；外观 = 用户改过的，没改过用 vector.ts 的现有默认。
//   点多时聚合（supercluster，cluster.ts）：挨得近的合成一个数字圆，点一下放大拆开；只改显示，不改对象。
import Feature from 'ol/Feature.js'
import { LineString, MultiPolygon, Point } from 'ol/geom.js'
import VectorLayer from 'ol/layer/Vector.js'
import VectorSource from 'ol/source/Vector.js'
import { Circle, Fill, Icon, Stroke, Style, Text } from 'ol/style.js'
import { asArray } from 'ol/color.js'
import { buildClusterIndex, type ClusterIndex } from '../../../core/map/cluster'
import type { Pt } from '../../../core/map/grid'
import type { DrawItems } from '../../../core/map/layer-draw'
import { iconPxOf } from '../../../core/map/point-icon'
import { areaLook, lineLook, pointLook, pointScale, ringsOf, TINY, type PathLook } from '../vector'
import type { IconImages } from './icon-images'
import { hitFeature } from '../tool-select'
import { toMap, Z, type Stage } from './stage'

type Marker = DrawItems['markers'][number]
/** 点多到这个数就聚合显示；再少的原样画。 */
const CLUSTER_MIN = 30
const HOVER_EXTRA = 1.5
/** 写着字的图钉的半径（屏幕像素）。 */
const SYMBOL_PX = 8
const FALLBACK = '#8A3529'
const fade = (color: string, a: number): string => { const [r, g, b, own] = asArray(color); return `rgba(${r}, ${g}, ${b}, ${(own ?? 1) * a})` }

export interface FeatureLayer {
  /** 数据、颜色或图标变了：重画。 */
  /** quiet = 下面有底图、线和面只轻轻描一下的图层（作者 / 用户写了外观的对象照写的画）。 */
  draw(items: DrawItems, colors: ReadonlyMap<string, string>, scene: { w: number; h: number }, quiet?: ReadonlySet<string>): void
  /** 单独画出来的点（聚合进圆圈的不在里面）。 */
  points(): readonly Marker[]
  /** 聚合圆（场景像素 + 屏幕直径）：标签要绕开。 */
  bubbles(): ReadonlyArray<{ x: number; y: number; d: number }>
  /** 这个屏幕位置上画着什么（悬停用）：要素的名字，或者一个聚合圆。 */
  at(px: Pt): { feature: Feature; name: string; cluster?: number } | null
  /** 鼠标指着的线 / 面描粗一点；null = 还原。 */
  emphasize(f: Feature | null): void
  /** 放大到这个聚合圆拆开。 */
  expand(key: number, at: Pt): void
  destroy(): void
}

/** onPoints：停手后重新聚合了一次（标签要跟着重排）。 */
/** pickable：勾了只看的画着，但指着它没反应。 */
export function featureLayer(stage: Stage, icons: IconImages, onPoints: () => void, pickable: (key: string) => boolean = () => true): FeatureLayer {
  const shapes = new VectorSource(), dots = new VectorSource()
  const cache = new Map<string, Style | Style[]>()
  const memo = <T extends Style | Style[]>(key: string, make: () => T): T => { let s = cache.get(key) as T | undefined; if (!s) { s = make(); cache.set(key, s) } return s }
  const pathStyle = (l: PathLook, extra = 0): Style => memo(`p|${JSON.stringify(l)}|${extra}`, () => new Style({
    ...(l.stroke === false ? {} : { stroke: new Stroke({ color: fade(l.color, l.opacity), width: l.weight + extra, lineCap: 'round', lineJoin: 'round', ...(l.dashArray ? { lineDash: l.dashArray.split(' ').map(Number) } : {}) }) }),
    ...(l.fillColor ? { fill: new Fill({ color: fade(l.fillColor, l.fillOpacity ?? 0) }) } : {}),
  }))
  /** 圆点：底下一片往下偏 1.5 像素的深色圆当投影；缩得很小时跟着变小。 */
  const dotStyle = (m: Marker, color: string, k: number): Style[] => {
    const look = pointLook(color, m.style, m.opacity), s = Math.round(pointScale(k) * 20) / 20
    if (m.icon) {
      const px = iconPxOf(m.style, m.iconLevel), own = m.style?.color ?? color, img = icons.canvas(m.icon, px, own)
      if (img) return memo(`i|${m.icon.copy ?? ''}|${m.icon.src}|${JSON.stringify(m.icon.view ?? null)}|${!!m.icon.tint}|${px}|${own}|${look.opacity}|${!!m.plate}`, () => [...(m.plate ? [new Style({ image: new Circle({ radius: px / 2 + 3, fill: new Fill({ color: fade(own, look.opacity) }), stroke: new Stroke({ color: fade(look.color, look.opacity), width: 1.5 }) }) })] : []), new Style({ image: new Icon({ img, scale: (px + 4) / img.width, opacity: look.opacity }) })])
    }
    // 作者在图钉上写了一个字：圆大一点，字写在里面；没写字的颜色就按底色深浅取黑或白
    if (m.symbol) {
      const [r, g, b] = asArray(look.fillColor), ink = m.symbol.color || (r! * 0.299 + g! * 0.587 + b! * 0.114 > 150 ? '#1f1a17' : '#ffffff'), size = SYMBOL_PX * s
      return memo(`s|${look.fillColor}|${m.symbol.text}|${ink}|${look.opacity}|${s}`, () => [new Style({
        image: new Circle({ radius: size, fill: new Fill({ color: fade(look.fillColor, look.opacity) }), stroke: new Stroke({ color: fade(look.color, look.opacity), width: look.weight }) }),
        text: new Text({ text: m.symbol!.text, offsetY: 0.5, font: `600 ${Math.round(size * 1.25)}px -apple-system, "PingFang SC", system-ui, sans-serif`, fill: new Fill({ color: ink }) }),
      })])
    }
    return memo(`d|${look.fillColor}|${look.radius}|${look.opacity}|${s}`, () => [
      new Style({ image: new Circle({ radius: look.radius * s + 0.5, displacement: [0, -1.5], fill: new Fill({ color: `rgba(0, 0, 0, ${0.34 * look.opacity})` }) }) }),
      new Style({ image: new Circle({ radius: look.radius * s, fill: new Fill({ color: fade(look.fillColor, look.fillOpacity) }), stroke: new Stroke({ color: fade(look.color, look.opacity), width: look.weight }) }) }),
    ])
  }
  /** 每个圆各占一个次序：圆和里面的数字一起盖住后面的，不会把被挡住的数字透出来。 */
  const bubbleStyle = (n: number, d: number, order: number): Style => new Style({
    zIndex: order + 1,
    image: new Circle({ radius: d / 2 - 1, fill: new Fill({ color: getComputedStyle(stage.host).getPropertyValue('--trpg-accent').trim() || FALLBACK }), stroke: new Stroke({ color: 'rgba(255, 250, 240, 0.9)', width: 2 }) }),
    text: new Text({ text: String(n), font: '600 12px -apple-system, "PingFang SC", system-ui, sans-serif', fill: new Fill({ color: '#fff' }) }),
  })
  /** 指着哪条线、哪个面：和点下去会选中的是同一个（先用 OpenLayers 的空间索引挑出附近的，再按点选的次序排）。 */
  function shapeAt(p: Pt): Feature | undefined {
    const k = 2 ** stage.zoom(), r = 8 / k, [x, y] = toMap(p) as [number, number], by = new Map<string, Feature>(), near: DrawItems = { regions: [], streets: [], markers: [] }
    for (const f of shapes.getFeaturesInExtent([x - r, y - r, x + r, y + r])) { const i = f.get('item') as { region?: DrawItems['regions'][number]; street?: DrawItems['streets'][number] }; if (!pickable((i.region ?? i.street)?.key ?? '')) continue; if (i.region) near.regions.push(i.region); else if (i.street) near.streets.push(i.street); by.set((i.region ?? i.street)!.key, f) }
    const key = hitFeature(near, p, k)
    return key ? by.get(key) : undefined
  }
  let bold: Feature | null = null
  const rooms = new Map<string, Feature>() // 图钉带着的区块：指到图钉也整块亮
  const shapeLayer = new VectorLayer({ source: shapes, zIndex: Z.features, renderBuffer: 60, style: (f, res) => {
    const span = f.get('span') as number | undefined
    if (f.get('own') && f !== bold) return undefined
    return span !== undefined && span / res < TINY && f !== bold ? undefined : pathStyle(f.get('look') as PathLook, f === bold ? HOVER_EXTRA : 0)
  } })
  const dotLayer = new VectorLayer({ source: dots, zIndex: Z.features + 1, renderBuffer: 60, style: (f, res) => dotStyle(f.get('marker') as Marker, f.get('color') as string, 1 / res) })
  stage.map.addLayer(shapeLayer); stage.map.addLayer(dotLayer)

  let items: DrawItems = { regions: [], streets: [], markers: [] }, colors: ReadonlyMap<string, string> = new Map()
  let index: ClusterIndex | null = null, single: readonly Marker[] = [], groups: Array<{ x: number; y: number; d: number }> = []
  function drawPoints(): void {
    dots.clear(true)
    const out: Feature[] = [], alone: Marker[] = []
    groups = []
    if (index) for (const g of index.at({ minX: -Infinity, minY: -Infinity, maxX: Infinity, maxY: Infinity }, stage.zoom())) {
      if (g.kind === 'point') { alone.push(items.markers[Number(g.id)]!); continue }
      const d = Math.min(44, 22 + Math.log10(g.count) * 10), f = new Feature(new Point(toMap(g)))
      f.set('cluster', { count: g.count, d, key: g.key, rep: items.markers[Number(g.rep)]?.name ?? '' }, true)
      f.setStyle(bubbleStyle(g.count, d, groups.length))
      groups.push({ x: g.x, y: g.y, d }); out.push(f)
    }
    const ghosts = items.markers.filter((m) => m.ghost)
    single = [...(index ? alone : items.markers.filter((m) => !m.ghost)), ...ghosts] // 标签要认全部的点；底图上已经画着的不再画点
    for (const m of single) { if (m.ghost) continue; const f = new Feature(new Point(toMap(m))); f.set('marker', m, true); f.set('color', colors.get(m.layerId) ?? FALLBACK, true); f.set('name', m.name, true); out.push(f) }
    dots.addFeatures(out)
  }
  let drawnAt = 0
  const offRest = stage.onRest(() => { if (index && Math.abs(stage.zoom() - drawnAt) > 1e-6) { drawnAt = stage.zoom(); drawPoints(); onPoints() } })
  const emphasize = (f: Feature | null): void => {
    const next = f?.get('look') ? f : (f && rooms.get((f.get('marker') as Marker | undefined)?.key ?? '')) || null, was = bold
    if (next === was) return
    bold = next
    was?.changed(); next?.changed()
  }
  return {
    draw(next, palette, scene, quiet) {
      items = next; colors = palette; bold = null; rooms.clear()
      const out: Feature[] = []
      const add = (geometry: MultiPolygon | LineString, look: PathLook, name: string, calm: boolean, item: { region: DrawItems['regions'][number] } | { street: DrawItems['streets'][number] }): void => {
        const f = new Feature(geometry); f.set('look', look, true); f.set('name', name, true); f.set('item', item, true)
        if (calm) { const [a, b, c, d] = geometry.getExtent() as [number, number, number, number]; f.set('span', Math.max(c - a, d - b), true) }
        out.push(f)
      }
      for (const r of next.regions) { if (r.ghost) continue; const polys = ringsOf(r.geometry); if (polys.length) add(new MultiPolygon(polys.map((rings) => rings.map((ring) => ring.map(([x, y]) => [x, -y])))), areaLook(colors.get(r.layerId) ?? FALLBACK, r.style, quiet?.has(r.layerId)), r.name, !r.own && !!quiet?.has(r.layerId) && r.style?.fillOpacity === undefined, { region: r }); if (r.own && polys.length) { out.at(-1)!.set('own', true, true); rooms.set(r.key, out.at(-1)!) } }
      for (const s of next.streets) if (!s.ghost) add(new LineString(s.points.map(([x, y]) => [x, -y])), lineLook(colors.get(s.layerId) ?? FALLBACK, s.style, s.opacity, quiet?.has(s.layerId)), s.name, !!quiet?.has(s.layerId) && !s.style?.strokeWidth, { street: s })
      shapes.clear(true); shapes.addFeatures(out)
      const solid = next.markers.flatMap((m, i) => (m.ghost ? [] : [{ id: String(i), x: m.x, y: m.y, rank: m.icon ? 0 : 1 }]))
      index = solid.length >= CLUSTER_MIN ? buildClusterIndex(solid, { width: scene.w, height: scene.h }) : null
      stage.reach(index ? index.separationZoom() + 0.5 : -20)
      drawnAt = stage.zoom()
      drawPoints()
    },
    points: () => single,
    bubbles: () => groups,
    at(px) {
      const dot = stage.map.forEachFeatureAtPixel([px.x, px.y], (f) => { const m = (f as Feature).get('marker') as Marker | undefined; return !m || pickable(m.key) ? f as Feature : undefined }, { hitTolerance: 6, layerFilter: (l) => l === dotLayer })
      const got = dot ?? shapeAt(stage.fromScreen(px))
      if (!got) return null
      const c = got.get('cluster') as { count: number; key: number; rep: string } | undefined
      return c ? { feature: got, name: c.rep ? `${c.count} 个地点（含「${c.rep}」），点一下放大` : `${c.count} 个地点，点一下放大`, cluster: c.key } : { feature: got, name: String(got.get('name') ?? '') }
    },
    emphasize,
    expand(key, at) { if (index) stage.moveTo({ center: at, zoom: index.expansionZoom(key) + 0.25 }) },
    destroy() { offRest(); stage.map.removeLayer(shapeLayer); stage.map.removeLayer(dotLayer) },
  }
}
