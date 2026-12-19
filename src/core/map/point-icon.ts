// 地图点对象的自定义图标（P8-ASSET-1，驾驶员批：存进点自己的 _style.icon）。
//   手画点：写进要素自己的 properties._style；导入点：写进来源记录 edits 里这个点的 properties._style（原件和读取缓存不动）。
//   两种都走统一的要素编辑（stores/map.ts editFeatureProps），所以撤销、复制到别的战役、存回地图库、导出地图包都沿用现有路径。
//   文件引用：本机文件 / 离线副本一律写成 trpg-asset/<哈希>.<扩展名>，引用收集（files/assets.ts）整行遍历认得，文件才不会被当成没人用。
//   读的时候严格校验：作者原数据里恰好带 _style / icon 同名字段也只会被当成「不认识」忽略，不会误当成图标。
export interface IconView { x: number; y: number; scale: number }
export interface IconOrigin {
  kind: 'local' | 'online' | 'library' | 'builtin'
  /** 来自哪张素材卡（存过卡才有；卡被删了不影响已用处）。 */
  card?: string
  /** 给人看的出处文字（条目名 · 图题 / 内置图标名 / 文件名）。 */
  label?: string
  /** 资料库：来源身份，用来「在阅读器打开来源」。 */
  set?: string
  prop?: string
  entry?: string
  /** 内置：包名与图标编号。 */
  pack?: string
  id?: string
  /** 资料库：作者给的图片写法 + 角色 + 保存当时的公开候选地址（以后「存到我的素材」「重新取」要用；不含凭据）。 */
  href?: string | { type?: string; path?: string; url?: string }
  role?: string
  candidates?: string[]
}
export interface PointIcon {
  /** 本机文件（trpg-asset/<哈希>.<扩展名>）或公开网址。 */
  src: string
  /** 网址图标的离线副本（trpg-asset 地址）。 */
  copy?: string
  origin?: IconOrigin
  /** 显示哪一块、多大：scale 1 = 整张放进方框；x、y = 中心偏移（半个图宽 / 半个图高为 1）。不重新生成图片。 */
  view?: IconView
  /** 跟随配色：染成这个点自己的颜色（只有单色 SVG 有效）。 */
  tint?: boolean
}

/** 屏幕边长（像素）：画布上图标大小固定、不随地图缩放，跟点原来的大小档位走（设计 §10.10.3 / §10.14 缺口 3）。 */
export const ICON_PX = { sm: 16, md: 20, lg: 28 } as const
/** 图标在屏幕上的边长（像素）：跟点的大小档位走；没写档位按最小一档（和圆点的默认一致）。 */
export const iconPx = (style: { pointSize?: keyof typeof ICON_PX } | undefined): number => ICON_PX[style?.pointSize ?? 'sm']

/** 这个点的图标屏幕边长：地图自带的图标没写大小档位时默认「中」20px（驾驶员 12-20 裁决，不改原件样式），别的级别按原规则（没写 = 小）。 */
export const iconPxOf = (style: { pointSize?: keyof typeof ICON_PX } | undefined, level?: string): number => ICON_PX[style?.pointSize ?? (level === 'origin' ? 'md' : 'sm')]
/** 图标的点击范围半径（屏幕像素）：和实际画出来的图标边长同一个数，不另给一个大小（B7）。 */
export const iconHitRadius = (px: number): number => px / 2

/** 取景缩放范围：下限 = 整张放进方框，上限先按 400%（设计 §10.5）。 */
export const ICON_SCALE = { min: 1, max: 4 } as const

const ASSET = /^trpg-asset\/[0-9a-f]{64}\.[a-z0-9]+$/
const URL_OK = /^https?:\/\/[^\s]+$/i
const KINDS = ['local', 'online', 'library', 'builtin'] as const
const str = (v: unknown, max = 300): string | undefined => (typeof v === 'string' && v.length <= max ? v : undefined)
const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)

/** 读 _style.icon：不合格就是没有（不报错、不猜）。网址里带凭据（user:pass@）的不认。 */
export function readPointIcon(v: unknown): PointIcon | undefined {
  if (!isObject(v)) return undefined
  const src = str(v.src, 2000)
  if (!src || !(ASSET.test(src) || (URL_OK.test(src) && !/^https?:\/\/[^/]*@/i.test(src)))) return undefined
  const out: PointIcon = { src }
  if (typeof v.copy === 'string' && ASSET.test(v.copy)) out.copy = v.copy
  if (isObject(v.origin) && (KINDS as readonly unknown[]).includes(v.origin.kind)) {
    const o = v.origin
    out.origin = { kind: o.kind as IconOrigin['kind'], ...pick(o, ['card', 'label', 'set', 'prop', 'entry', 'pack', 'id', 'role']) }
    if (typeof o.href === 'string') out.origin.href = str(o.href, 600) ?? ''
    else if (isObject(o.href)) out.origin.href = pick(o.href, ['type', 'path', 'url'])
    if (Array.isArray(o.candidates)) out.origin.candidates = o.candidates.filter((u): u is string => typeof u === 'string' && URL_OK.test(u) && !/^https?:\/\/[^/]*@/i.test(u)).slice(0, 8)
  }
  if (isObject(v.view) && [v.view.x, v.view.y, v.view.scale].every((n) => typeof n === 'number' && Number.isFinite(n))) {
    const w = v.view as unknown as IconView
    out.view = { x: clamp(w.x, -1, 1), y: clamp(w.y, -1, 1), scale: clamp(w.scale, ICON_SCALE.min, ICON_SCALE.max) }
  }
  if (typeof v.tint === 'boolean') out.tint = v.tint
  return out
}
const clamp = (n: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, n))
function pick(o: Record<string, unknown>, keys: string[]): Record<string, string> {
  const r: Record<string, string> = {}
  for (const k of keys) { const s = str(o[k]); if (s) r[k] = s }
  return r
}

/** 这个图标要用到的本机文件（引用保护 / 导出用；整行遍历也能认，这里给显式版本方便测试）。 */
export const iconFiles = (icon: PointIcon): string[] => [icon.src, icon.copy].filter((s): s is string => !!s && ASSET.test(s))
