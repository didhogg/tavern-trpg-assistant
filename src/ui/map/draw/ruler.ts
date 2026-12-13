// 测距尺（UNIT 4，骨架 §7.5.2；折线路点照 PlanarAlly ruler.ts 的做法）：顶栏 [📏 测距] 开着时，
//   点一下起点 → 移动时实时显示距离 → 单击加折点 → 双击结束（量好的留在图上，下一下重新开始）；退出工具就清掉。
//   距离：有网格 = 格数 × 每格距离（文字照 tavern-map formatCellDistance）；装了体系的测距规则（5e 对角线，结算小窗官方网格类）就用它算的距离；
//   没网格 = 「12.4% 图宽」（同附近半径的单位）。困难地形不在这里（UNIT 8）。
import type L from 'leaflet'
import { effectScope, watch } from 'vue'
import { useMapStore } from '../../../stores/map'
import { formatCellDistance, pathCells, snapToGrid, type Pt } from '../../../core/map/grid'
import type { MapCanvasCtx, MapCanvasHandle } from '../shell'
import { preview } from './objects-layer'

export function mountRuler(ctx: MapCanvasCtx): MapCanvasHandle {
  const { map: lmap, proj } = ctx
  const store = useMapStore()
  const scope = effectScope()
  const on = () => store.ui?.tool === 'ruler'
  let done = true
  let seq = 0
  const sceneW = () => store.current?.width ?? 1
  const at = (p: Pt): Pt => (store.gridOn ? snapToGrid(store.gridOn, p, 'center') : p)
  /** 重算文字；体系规则是异步的（交结算小窗），晚到的旧结果丢掉。 */
  function refresh(): void {
    const pts = preview.ruler
    if (pts.length < 2) { preview.rulerText = ''; return }
    const g = store.gridOn
    if (!g) {
      let px = 0
      for (let i = 1; i < pts.length; i++) px += Math.hypot(pts[i]!.x - pts[i - 1]!.x, pts[i]!.y - pts[i - 1]!.y)
      preview.rulerText = `${((px / sceneW()) * 100).toFixed(1)}% 图宽`
      return
    }
    const cells = pathCells(g, pts)
    preview.rulerText = formatCellDistance(cells, g)
    const rule = store.measureRule
    if (!rule) return
    const n = ++seq
    const snapshot = pts.map((p) => ({ ...p }))
    void rule(g, snapshot).then((d) => { if (n === seq && on()) preview.rulerText = formatCellDistance(cells, g, d) }).catch((e: unknown) => { console.warn('[trpg-assistant] 测距规则没算出来，先显示直线距离', e) })
  }
  function onMove(e: L.LeafletMouseEvent): void {
    if (!on() || done || !preview.ruler.length) return
    const p = at(proj.toPixel(e.latlng))
    preview.ruler = [...preview.ruler.slice(0, -1), p]
    refresh()
  }
  function onDbl(): void {
    if (!on() || done) return
    // 双击 = 两下单击（已各加了一个点）+ 双击：去掉末尾重复的点再收
    const pts = preview.ruler
    while (pts.length > 2 && pts[pts.length - 1]!.x === pts[pts.length - 2]!.x && pts[pts.length - 1]!.y === pts[pts.length - 2]!.y) pts.pop()
    preview.ruler = [...pts]
    done = true
    refresh()
  }
  scope.run(() => {
    watch(on, (v) => { if (v) lmap.doubleClickZoom.disable(); else { preview.ruler = []; preview.rulerText = ''; done = true; lmap.doubleClickZoom.enable() } }, { immediate: true })
    watch(() => [store.gridOn, store.measureRule], () => { if (on()) refresh() })
  })
  lmap.on('mousemove', onMove)
  lmap.on('dblclick', onDbl)
  return {
    hit: (p) => {
      if (!on()) return null
      const q = at(p)
      if (done) { preview.ruler = [q, q]; done = false } else preview.ruler = [...preview.ruler.slice(0, -1), q, q]
      refresh()
      return 'consumed'
    },
    dispose: () => { scope.stop(); lmap.off('mousemove', onMove); lmap.off('dblclick', onDbl); if (on()) { preview.ruler = []; preview.rulerText = '' } },
  }
}
