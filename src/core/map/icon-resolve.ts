// 统一「这个点画哪个图标」（P8-5A B2，设计 §2 唯一口径）。画布、左栏、右栏、附近、搜索、导出 / 复制 / 存回的引用收集都只问这里：
//   ① 单点自己选的（_style.icon）；单点「明确不用」（_style.icon = { none: true }，B8）→ 只画圆点，不再往下找
//   ② 所在文件夹的（layer.style.categoryIcons[文件夹编号]，B3；里面那层没定就看外面一层）
//   ③ 导入地图自带的（B1：KML 样式 / 用户指定的图标列 / 读取器写明的图标路径）
//   ④ 图层默认（layer.style.defaultIcon，B3，只补空）
//   ⑤ 没有 = 圆点
// 只作用于点几何（Point、MultiPoint）。②④ 只记一条规则，不摊写进每个点。原件一个字节不改，这里只读。
import { readFeatureStyle, FEATURE_STYLE_KEY } from './layer-draw'
import { folderLabel, folderOf } from './folders'
import type { IconSourceInfo, MapFeature, MapLayer } from './layers'
import { packSrc, parsePackSrc } from '../files/asset-ref'
import { readPointIcon, type PointIcon } from './point-icon'

export type IconLevel = 'point' | 'category' | 'origin' | 'layer'
export interface EffectiveIcon {
  icon: PointIcon
  level: IconLevel
  /** 来自哪个分类（level = category）。 */
  category?: string
}

/** 点几何才有图标；多点是一条记录，每个部件画同一个图标。 */
export const hasPointGeometry = (f: Pick<MapFeature, 'geometry'>): boolean => f.geometry?.type === 'Point' || f.geometry?.type === 'MultiPoint'

export { packSrc, parsePackSrc }

const baseName = (p: string): string => decodeSafe(p.split(/[\\/]/).pop() ?? p)
function decodeSafe(s: string): string { try { return decodeURIComponent(s) } catch { return s } }
const norm = (dir: string, rel: string): string => [...(dir ? dir.split('/') : []), ...rel.split('/')].reduce<string[]>((a, x) => (x === '..' ? a.slice(0, -1) : x === '.' || x === '' ? a : [...a, x]), []).join('/')

export type OriginIcon = { ok: true; icon: PointIcon; scale?: number } | { ok: false; href: string }
/**
 * 一条图标写法（相对路径 / 网址）→ 能画的图标；找不到 = { ok: false }（画圆点，图层 [!] 计数）。
 *   网址：不带凭据才认；相对路径：先找这份来源的原件（GeoJSON 依赖、FVTT 同批文件），再找 KMZ 包里（pack 给定路径，或按主文档目录推）。
 */
export function resolveHref(info: IconSourceInfo, href: string, packPath?: string): OriginIcon {
  const label = baseName(href)
  const fail: OriginIcon = { ok: false, href }
  if (/^https?:\/\//i.test(href)) { const ic = readPointIcon({ src: href, origin: { kind: 'online', label } }); return ic ? { ok: true, icon: ic } : fail }
  if (/^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith('/')) return fail
  const rel = decodeSafe(href)
  const want = norm(info.dir, rel).toLowerCase()
  const hit = info.files.find((f) => f.path.toLowerCase() === want)
  if (hit) return { ok: true, icon: { src: hit.asset, origin: { kind: 'local', label } } }
  if (info.pack) {
    const path = packPath ?? norm(info.packDir ?? '', rel)
    return { ok: true, icon: { src: packSrc(info.pack, path), origin: { kind: 'local', label } } }
  }
  return fail
}

const at = (v: unknown, path: readonly string[]): unknown => path.reduce<unknown>((o, k) => (o && typeof o === 'object' ? (o as Record<string, unknown>)[k] : undefined), v)

/** 这个点「地图自带」的图标：用户指定的图标列 → KML 作者样式（内联 > 共用样式）→ 读取器写明的图标路径。没有 / 找不到 = null / { ok: false }。 */
export function originIcon(layer: Pick<MapLayer, 'fields' | 'meta'>, f: MapFeature): OriginIcon | null {
  const info = layer.meta?.icons
  if (!info) return null
  const col = layer.fields.icon
  if (col === '') return null // 用户明确选了「不用」：不从列取，也不用作者样式
  if (col) {
    const v = f.properties[col]
    return typeof v === 'string' && v.trim() ? resolveHref(info, v.trim()) : null
  }
  const own = info.inline?.[f.id]
  const su = typeof f.properties.styleUrl === 'string' ? f.properties.styleUrl.replace(/^#/, '') : ''
  const st = own ?? (su ? info.styles?.[su] : undefined)
  if (st) { const r = resolveHref(info, st.href, st.pack); return r.ok ? { ...r, ...(st.scale ? { scale: st.scale } : {}) } : r }
  if (info.path) { const v = at(f.properties, info.path); return typeof v === 'string' && v ? resolveHref(info, v) : null }
  return null
}

/** 所在的各级文件夹定的图标，最里面的在前（读不合格 = 没有）。 */
const categoryIcons = (layer: MapLayer, f: MapFeature): Array<{ icon: PointIcon; category: string }> => {
  const rules = layer.style.categoryIcons, out: Array<{ icon: PointIcon; category: string }> = []
  if (rules) for (let x = folderOf(layer, f); x; x = x.parent) { const ic = readPointIcon(rules[x.id]); if (ic) out.push({ icon: ic, category: folderLabel(x) }) }
  return out
}

/** 这个点现在画哪个图标 + 来自哪一级；null = 画圆点（线、面永远是 null）。 */
export function effectiveIcon(layer: MapLayer, f: MapFeature): EffectiveIcon | null {
  if (!hasPointGeometry(f)) return null
  const st = readFeatureStyle(f.properties[FEATURE_STYLE_KEY])
  if (st?.noIcon) return null
  if (st?.icon) return { icon: st.icon, level: 'point' }
  const cat = categoryIcons(layer, f)[0]
  if (cat) return { icon: cat.icon, level: 'category', category: cat.category }
  const own = originIcon(layer, f)
  if (own?.ok) return { icon: own.icon, level: 'origin' }
  const def = readPointIcon(layer.style.defaultIcon)
  return def ? { icon: def, level: 'layer' } : null
}

/**
 * 这个点持有的全部图标资源（不管现在显示的是哪一级）：复制、导出、存回、回收要保护的是这一整套，不是画面上那一张。
 *   被单点盖掉的分类图标、被分类盖掉的地图自带图标，仍然在这里。
 */
export function iconDependencies(layer: MapLayer, f: MapFeature): PointIcon[] {
  if (!hasPointGeometry(f)) return []
  const out: PointIcon[] = []
  const st = readFeatureStyle(f.properties[FEATURE_STYLE_KEY])
  if (st?.icon) out.push(st.icon)
  out.push(...categoryIcons(layer, f).map((c) => c.icon))
  const own = originIcon(layer, f); if (own?.ok) out.push(own.icon)
  const def = readPointIcon(layer.style.defaultIcon); if (def) out.push(def)
  return out
}
/** 一层持有的规则级图标（分类图标 + 图层默认），不依赖有没有点用上。 */
export function layerRuleIcons(layer: Pick<MapLayer, 'style'>): PointIcon[] {
  const out: PointIcon[] = []
  for (const v of Object.values(layer.style.categoryIcons ?? {})) { const ic = readPointIcon(v); if (ic) out.push(ic) }
  const d = readPointIcon(layer.style.defaultIcon); if (d) out.push(d)
  return out
}

/** 这一层「图标写法对不上文件」的点（图层 [!] 用）：有写法但找不到。 */
export function missingIcons(layer: MapLayer): Array<{ id: string; href: string }> {
  const out: Array<{ id: string; href: string }> = []
  for (const f of layer.features) {
    if (!hasPointGeometry(f)) continue
    const o = originIcon(layer, f)
    if (o && !o.ok) out.push({ id: f.id, href: o.href })
  }
  return out
}

/** 一个相对路径写法（href）在这份来源里的完整路径（来源目录 + 相对路径，处理 ./ ../ 和百分号编码）：图标文件要放在这个路径上才找得到。 */
export const iconPathOf = (dir: string, href: string): string => norm(dir, decodeSafe(href))

/**
 * 把用户挑的文件对到缺口上（补上图标文件）：按「完整路径 → 路径结尾 → 唯一文件名」三级，一级一级放宽；
 * 每一级里，一个缺口只有一个候选、一个候选也只对上一个缺口才算对上（对上不止一个 = 不猜，两边都不收，也不再往下一级放宽）。
 * 上一级已经对上的缺口和文件不参加下一级，所以明确的完整路径不会被弱匹配盖掉；结果和挑文件的先后无关。
 * 交回：候选下标 → 缺口下标。
 */
export function matchAttachments(gaps: readonly string[], picked: readonly string[]): Map<number, number> {
  const low = (p: string): string => p.replace(/\\/g, '/').toLowerCase()
  const name = (p: string): string => p.split('/').pop()!
  const g = gaps.map(low), c = picked.map(low)
  const tiers: Array<(gap: string, cand: string) => boolean> = [
    (gap, cand) => gap === cand,
    (gap, cand) => gap.endsWith(`/${cand}`) || cand.endsWith(`/${gap}`),
    (gap, cand) => name(gap) === name(cand),
  ]
  const out = new Map<number, number>()
  const doneGap = new Set<number>(), doneCand = new Set<number>()
  for (const fits of tiers) {
    const pairs: Array<[number, number]> = []
    c.forEach((cand, ci) => { if (!doneCand.has(ci)) g.forEach((gap, gi) => { if (!doneGap.has(gi) && fits(gap, cand)) pairs.push([ci, gi]) }) })
    const candCount = new Map<number, number>(), gapCount = new Map<number, number>()
    for (const [ci, gi] of pairs) { candCount.set(ci, (candCount.get(ci) ?? 0) + 1); gapCount.set(gi, (gapCount.get(gi) ?? 0) + 1) }
    for (const [ci, gi] of pairs) if (candCount.get(ci) === 1 && gapCount.get(gi) === 1) out.set(ci, gi)
    for (const ci of candCount.keys()) doneCand.add(ci)
    for (const gi of gapCount.keys()) doneGap.add(gi)
  }
  return out
}

/** 画图标的屏幕边长：地图自带的图标默认「中」20px（驾驶员 12-20 裁决，本插件显示规则，不改原件样式 scale），其余沿用点的大小档位。 */
export const ORIGIN_DEFAULT_SIZE = 'md' as const

const IMAGE = /\.(png|jpe?g|webp|gif|svg|avif|bmp)$/i
export interface OwnIcon { key: string; name: string; icon: PointIcon; /** 来自哪个来源文件（选图标页「本图自带」按它分组）。 */ source: string }
/**
 * 「本图自带」清单（B9）：当前这批图层所属来源带的全部图片（不只是被用到的；KMZ 包里的、GeoJSON 的同批图标文件），
 *   按来源文件分组、同一张只列一次。不用先存成素材卡就能选；选用时才提取原始字节存成哈希文件（驾驶员 12-20 裁决）。
 */
export function ownIcons(layers: readonly MapLayer[]): OwnIcon[] {
  const out: OwnIcon[] = []
  const seen = new Set<string>()
  const done = new Set<string>()
  for (const l of layers) {
    const info = l.meta?.icons
    if (!info) continue
    const sid = l.origin?.source ?? l.id
    if (done.has(sid)) continue
    done.add(sid)
    const source = l.source?.label ?? l.name
    const add = (src: string, path: string): void => {
      if (seen.has(src)) return
      seen.add(src)
      const base = decodeSafe(path.split('/').pop() ?? path)
      out.push({ key: src, name: base.replace(/\.[^.]+$/, ''), source, icon: { src, origin: { kind: 'local', label: base } } })
    }
    for (const f of info.files) if (IMAGE.test(f.path)) add(f.asset, f.path)
    if (info.pack) for (const n of info.packNames ?? []) add(packSrc(info.pack, n), n)
  }
  return out
}
