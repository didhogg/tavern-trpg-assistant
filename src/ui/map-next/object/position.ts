// 【详情】的位置那一格：点 = 它自己，线、面 = 整体中心，改它就是整体平移。校准过网格写格，经纬度的层写经纬度，别的写像素。
import { computed } from 'vue'
import { readXY } from '../../../core/map/object-rows'
import { useMapStore } from '../../../stores/map'
import { useToastStore } from '../../../stores/toast'
import { pxShape, shifted } from '../tool-select'
import { useMapTools } from '../tools'

export function usePosition(key: string) {
  const map = useMapStore(), tools = useMapTools(), toast = useToastStore()
  const frame = computed(() => tools.selFrame(key))
  const centre = computed(() => {
    const f = frame.value, live = tools.dragging?.key === key ? tools.dragging.geometry : null // 正拖着：数字跟着变
    const pts = f ? pxShape(live ?? f.geometry, f.toPx).parts.flat() : []
    if (!pts.length) return null
    const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y)
    return { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 }
  })
  const geo = computed(() => map.featureAt(key)?.layer.space === 'lnglat'), cell = computed(() => (geo.value ? null : map.cellPx)), k = computed(() => cell.value ?? 1)
  const fmt = (v: number): string => String(Math.round((v / k.value) * 100) / 100)
  const text = computed(() => {
    const c = centre.value, f = frame.value
    if (!c || !f) return ''
    if (geo.value && f.fromPx) { const [lng, lat] = f.fromPx(c.x, c.y); return `${Math.round(lng * 1e6) / 1e6}, ${Math.round(lat * 1e6) / 1e6}` }
    return `${fmt(c.x)}, ${fmt(c.y)}`
  })
  const unit = computed(() => (geo.value ? '经纬度' : cell.value ? '格' : '像素'))
  const locked = computed(() => (!frame.value ? '它没有位置' : !frame.value.fromPx ? '坐标对不回原图，暂时不能移动' : ''))
  /** 交回一句话 = 没存上的原因。 */
  function save(s: string): string | undefined {
    const f = frame.value, c = centre.value, at = readXY(s)
    if (!f?.fromPx || !c) return locked.value || '它没有位置'
    if (!at) return '写两个数，中间用逗号隔开'
    const [nx, ny] = at, w = map.current?.width ?? 0, h = map.current?.height ?? 0
    if (geo.value && (nx < -180 || nx > 180 || ny < -90 || ny > 90)) return '经度要在 -180 到 180，纬度要在 -90 到 90'
    const [px, py] = geo.value ? f.toPx(nx, ny) : [nx * k.value, ny * k.value]
    if (!Number.isFinite(px) || !Number.isFinite(py)) return '这个经纬度换算不到这张图上'
    // 不能跑到地图外面去；可它本来就在外面（图例放在图边上）时不拦，免得永远挪不回来
    const inside = (a: number, b: number): boolean => a >= 0 && b >= 0 && a <= w && b <= h
    if (w && h && inside(c.x, c.y) && !inside(px, py)) return geo.value ? '这个经纬度在这张图外面' : `超出这张图了（0 到 ${fmt(w)}，0 到 ${fmt(h)} ${unit.value}）`
    if (Math.abs(px - c.x) < 1e-6 && Math.abs(py - c.y) < 1e-6) return undefined
    for (const n of map.reshapeFeature(key, shifted(f.geometry, px - c.x, py - c.y, f.toPx, f.fromPx)).notes) toast.push('info', n)
    return undefined
  }
  return { text, unit, locked, save }
}
