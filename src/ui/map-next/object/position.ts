// 【详情】的位置、大小那几格：校准过网格写格，经纬度的层写经纬度，别的写像素。点 = 它自己，线、面 = 整体中心，改它就是整体平移。
import { computed } from 'vue'
import { readXY } from '../../../core/map/object-rows'
import { useMapStore } from '../../../stores/map'
import { useToastStore } from '../../../stores/toast'
import { pxShape, shifted } from '../tool-select'
import { useMapTools } from '../tools'

type XY = { x: number; y: number }
/** 眼前这张图上的长度、位置怎么写、怎么认。 */
export function useUnits() {
  const map = useMapStore(), k = computed(() => map.cellPx ?? 1), unit = computed(() => (map.cellPx ? '格' : '像素'))
  const fmt = (v: number): string => String(Math.round((v / k.value) * 100) / 100)
  const xy = (p: XY): string => `${fmt(p.x)}, ${fmt(p.y)}`
  /** 不能跑到地图外面去；可它本来就在外面（图例放在图边上）时不拦，免得永远挪不回来。 */
  function inside(was: XY, to: XY): string | undefined {
    const w = map.current?.width ?? 0, h = map.current?.height ?? 0, ok = (p: XY): boolean => p.x >= 0 && p.y >= 0 && p.x <= w && p.y <= h
    return w && h && ok(was) && !ok(to) ? `超出这张图了（0 到 ${fmt(w)}，0 到 ${fmt(h)} ${unit.value}）` : undefined
  }
  /** 填的字 → 场景像素里的位置；填不对交回一句话。 */
  function place(s: string, was: XY): XY | string { const at = readXY(s); if (!at) return '写两个数，中间用逗号隔开'; const to = { x: at[0] * k.value, y: at[1] * k.value }; return inside(was, to) ?? to }
  return { k, unit, fmt, xy, inside, place }
}
export const samePlace = (a: XY, b: XY): boolean => Math.abs(a.x - b.x) < 1e-6 && Math.abs(a.y - b.y) < 1e-6

export function usePosition(key: string) {
  const map = useMapStore(), tools = useMapTools(), toast = useToastStore(), u = useUnits()
  const frame = computed(() => tools.selFrame(key))
  const centre = computed(() => {
    const f = frame.value, live = tools.dragging?.key === key ? tools.dragging.geometry : null // 正拖着：数字跟着变
    const pts = f ? pxShape(live ?? f.geometry, f.toPx).parts.flat() : []
    if (!pts.length) return null
    const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y)
    return { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 }
  })
  const geo = computed(() => map.featureAt(key)?.layer.space === 'lnglat')
  const text = computed(() => {
    const c = centre.value, f = frame.value
    if (!c || !f) return ''
    if (geo.value && f.fromPx) { const [lng, lat] = f.fromPx(c.x, c.y); return `${Math.round(lng * 1e6) / 1e6}, ${Math.round(lat * 1e6) / 1e6}` }
    return u.xy(c)
  })
  const unit = computed(() => (geo.value ? '经纬度' : u.unit.value))
  const locked = computed(() => (!frame.value ? '它没有位置' : !frame.value.fromPx ? '坐标对不回原图，暂时不能移动' : ''))
  function target(s: string, f: NonNullable<typeof frame.value>, c: XY): XY | string {
    if (!geo.value) return u.place(s, c)
    const at = readXY(s)
    if (!at) return '写两个数，中间用逗号隔开'
    if (Math.abs(at[0]) > 180 || Math.abs(at[1]) > 90) return '经度要在 -180 到 180，纬度要在 -90 到 90'
    const [x, y] = f.toPx(at[0], at[1])
    return !Number.isFinite(x) || !Number.isFinite(y) ? '这个经纬度换算不到这张图上' : u.inside(c, { x, y }) ? '这个经纬度在这张图外面' : { x, y }
  }
  /** 交回一句话 = 没存上的原因。 */
  function save(s: string): string | undefined {
    const f = frame.value, c = centre.value
    if (!f?.fromPx || !c) return locked.value || '它没有位置'
    const to = target(s, f, c)
    if (typeof to === 'string') return to
    if (!samePlace(to, c)) for (const n of map.reshapeFeature(key, shifted(f.geometry, to.x - c.x, to.y - c.y, f.toPx, f.fromPx)).notes) toast.push('info', n)
    return undefined
  }
  return { text, unit, locked, save }
}
