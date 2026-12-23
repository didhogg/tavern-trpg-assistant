// SVG 底图里的可识别实体（P8-5B2，设计 §5.1「SVG 对象」）：画布上 SVG 底图是一张图（<img>，脚本和外部资源进不来），点选要靠另外一份「只用来量」的内嵌副本——
//   原 SVG 文本先过 DOMPurify（成熟的 HTML / SVG 净化库，脚本、事件属性、外部引用、foreignObject 全部去掉），再放进屏幕外的隐藏容器，用浏览器自己的几何接口量：
//   getBBox / getCTM（每个实体的外框，换算到场景像素）、isPointInFill / isPointInStroke（点是不是真的落在形状里，不是只在外框里）。不自己解析 path。
//   「实体」= 有身份的图形元素：有 id，并且作者给了「这是什么」的线索（title / aria-label / name / data-name / 任何 data-* 属性）；或者有文字内容的文字元素。
//   写了名字（title / data-name / aria-label / inkscape:label）的没有 id 也算，给它一个次序编号；只写了实体编号（data-id）的也算，编号就用「上级:data-id」。
//   作者的图层（Inkscape 给图层写的 inkscape:groupmode="layer"）不算：它的名字只当里面那些东西的分组名。
//   只有 id 没有任何线索的（装饰路径、纯分层用的 <g>）不算——它们只是画图用的，不是地图对象。defs、clipPath、mask、filter 里的也不算（不显示的东西）。
//   有身份的 <g>（分组）也算，但点选时最后才轮到它（先选里面画出来的东西）。没有任何实体 = 空（这类 SVG 只当底图，如实说）。原 SVG 字节一个字不改。
import type { Geometry, Position } from 'geojson'
import DOMPurify from 'dompurify'

export interface SvgEntity {
  /** 元素的 id；文字没有 id 的用「#text-序号」。 */
  id: string
  tag: string
  /** 画布和详情里的名字：文字内容 → title / data-name / name → id。 */
  label: string
  /** 文字内容（文字元素才有）。 */
  text?: string
  /** 外层分组 id 路径（从外到里）。 */
  group: string[]
  /** 外框，场景像素。 */
  box: { x: number; y: number; w: number; h: number }
  /** class 和 data-* 属性（原值）。 */
  attrs: Record<string, string>
  /** 算不算一个地点（写了名字、文字标签或实体编号；只标分层的组、比例尺上的字不算）。没有 = 只能点，不进左栏。 */
  place?: SvgPlace
}
/** 作者在图里标出来的一个东西。 */
export interface SvgPlace {
  /** 作者写的名字（title 第一行、data-name、aria-label、inkscape:label、name，或文字内容）；没写 = 空。 */
  name: string
  /** title 其余几行和 desc。 */
  description: string
  /** 作者写的实体编号（data-id）；没写 = 空。 */
  number: string
  /** 直接上级（同一个上级里的算一批）。 */
  batch: number
  /** 作者的分组名，从外到里。 */
  path: string[]
  /** 它自己就是一段画出来的文字。 */
  drawnText: boolean
  /** 形状（和 box 同一种坐标）。 */
  geometry: Geometry
}
export interface SvgIndex {
  entities: SvgEntity[]
  /** ok = 只在这些里面找（左栏没勾的点不到）。场景像素 (x, y) 命中的实体，最上面（文档里靠后）的小实体优先；分组最后。 */
  hit(x: number, y: number, ok?: (e: SvgEntity) => boolean): SvgEntity | null
  dispose(): void
}

const DRAWABLE = new Set(['path', 'use', 'circle', 'rect', 'polygon', 'polyline', 'line', 'ellipse', 'image', 'text', 'g'])
/** 这些容器里的东西不直接画出来：不算实体。 */
const NOT_RENDERED = new Set(['defs', 'clippath', 'mask', 'filter', 'symbol', 'marker', 'pattern', 'lineargradient', 'radialgradient', 'metadata', 'style', 'title', 'desc'])
const GEOM = ['path', 'circle', 'rect', 'polygon', 'polyline', 'line', 'ellipse']

/** 有 id 又有「这是什么」的线索（title 子元素 / aria-label / name / data-*）才算有身份；光有 id 是画图用的装饰。纯判断，不碰 DOM。 */
export function hasIdentityOf(id: string | null, title: string | null | undefined, attrNames: readonly string[]): boolean {
  if (!id) return false
  if (title?.trim()) return true
  return attrNames.some((n) => n === 'aria-label' || n === 'name' || n.startsWith('data-'))
}
const hasIdentity = (el: Element): boolean => hasIdentityOf(el.getAttribute('id'), el.querySelector(':scope > title')?.textContent, Array.from(el.attributes).map((a) => a.name))
/** 作者明确写的名字（没有 id 也算有身份）。name 属性在滤镜、旧写法里另有用处，要连着 id 才算。 */
const NAME_ATTRS = ['data-name', 'aria-label', 'inkscape:label'] as const
const LAYER_ONLY = new Set(['data-layer', 'data-group', 'data-icon'])
/** 作者的图层，不是图上的东西：Inkscape 的图层就是标了 groupmode="layer" 的分组（子图层也一样）。纯判断。 */
export const isLayerGroup = (tag: string, attr: (k: string) => string | null): boolean => tag.toLowerCase() === 'g' && attr('inkscape:groupmode') === 'layer'
/** 名字和说明：title 有好几行时第一行当名字，其余当说明，原文不丢。纯判断。 */
export function namesOf(title: string | null | undefined, desc: string | null | undefined, attr: (k: string) => string | null, id: string | null): { name: string; description: string } {
  const lines = (title ?? '').split(/\r?\n/).map((x) => x.trim()).filter(Boolean)
  const name = lines[0] ?? NAME_ATTRS.map((k) => attr(k)?.trim()).find(Boolean) ?? (id ? attr('name')?.trim() : '') ?? ''
  return { name: name || '', description: [...lines.slice(1), ...(desc?.trim() ? [desc.trim()] : [])].join('\n') }
}
/**
 * 没有 id、但写了名字或实体编号的图形：给一个编号（记在 data-trpg-id 上，只写在内存里的副本）。量形状的和画画面的两份用同一套，对得上。
 *   写了名字的按文档次序；只写了 data-id 的用「上级:data-id」，不占次序，不影响写了名字的那些原来的编号。
 */
export const MARK = 'data-trpg-id'
export function markNamed(root: Element): void {
  let n = 0
  const used = new Set<string>()
  const walk = (el: Element): void => {
    const tag = el.tagName.toLowerCase()
    if (NOT_RENDERED.has(tag)) return
    const id = el.getAttribute('id')
    if (!id && el !== root && DRAWABLE.has(tag) && namesOf(Array.from(el.children).find((c) => c.tagName.toLowerCase() === 'title')?.textContent, null, (k) => el.getAttribute(k), null).name) el.setAttribute(MARK, `#${tag}-${n++}`)
    else if (!id && el !== root && DRAWABLE.has(tag) && el.getAttribute('data-id')?.trim()) {
      const up = el.parentElement, base = `#${up?.getAttribute('id') || up?.getAttribute('data-group') || up?.getAttribute('data-layer') || tag}:${el.getAttribute('data-id')!.trim()}`
      let key = base; for (let k = 2; used.has(key); k++) key = `${base}~${k}`
      used.add(key); el.setAttribute(MARK, key)
    }
    for (const c of Array.from(el.children)) walk(c)
  }
  walk(root)
}
/** 藏掉几个图形以后的 SVG 原文（原件不动，只换画面用的那一份）。 */
export function svgWithout(text: string, hidden: readonly string[]): string {
  const doc = new DOMParser().parseFromString(text, 'image/svg+xml'), root = doc.documentElement
  markNamed(root)
  const want = new Set(hidden)
  for (const el of Array.from(root.querySelectorAll(`[id], [${MARK}]`))) if (want.has(el.getAttribute('id') || el.getAttribute(MARK) || '')) el.setAttribute('style', `${el.getAttribute('style') ?? ''};display:none`)
  for (const el of Array.from(root.querySelectorAll(`[${MARK}]`))) el.removeAttribute(MARK)
  return new XMLSerializer().serializeToString(doc)
}
export const isEntityTag = (tag: string): boolean => DRAWABLE.has(tag.toLowerCase())
export const insideNotRendered = (tags: readonly string[]): boolean => tags.some((t) => NOT_RENDERED.has(t.toLowerCase()))
export function labelOf(id: string, text: string | undefined, attrs: Record<string, string | null | undefined>): string {
  const t = text?.replace(/\s+/g, ' ').trim()
  return t || attrs['data-name']?.trim() || attrs.name?.trim() || id
}

/** 把 SVG 文本净化后放进隐藏容器，量出所有实体；scene = 底图在场景里的大小（SVG 按这个大小铺满）。解析不了 / 没有根 svg = null。 */
/** 净化器（自己的一份实例，不动全局）：DOMPurify 默认不放行 <use>（它能引用外部内容），但有的世界地图把城镇图标全写成 <use>——放行，同时只留指向本文件内（#…）的引用，外部地址一律去掉。 */
let purifier: ReturnType<typeof DOMPurify> | null = null
function purify(): ReturnType<typeof DOMPurify> {
  if (purifier) return purifier
  purifier = DOMPurify(window)
  purifier.addHook('afterSanitizeAttributes', (node) => {
    if (node.nodeName.toLowerCase() !== 'use') return
    for (const a of ['href', 'xlink:href']) { const v = node.getAttribute(a); if (v !== null && !v.startsWith('#')) node.removeAttribute(a) }
  })
  return purifier
}

/** viewBox → 场景像素的变换（SVG 规范 preserveAspectRatio：默认 xMidYMid meet = 等比缩放放进去、居中留白；slice = 等比铺满裁掉；none = 拉伸）。X = x·sx + tx，Y = y·sy + ty。 */
export function viewTransform(vb: { x: number; y: number; width: number; height: number } | null, par: string | null, scene: { width: number; height: number }): { sx: number; sy: number; tx: number; ty: number } {
  if (!vb || !(vb.width > 0) || !(vb.height > 0)) return { sx: 1, sy: 1, tx: 0, ty: 0 }
  const [align = 'xMidYMid', mode = 'meet'] = (par ?? '').trim().replace(/^defer\s+/, '').split(/\s+/).filter(Boolean)
  const fx = scene.width / vb.width, fy = scene.height / vb.height
  if (align === 'none') return { sx: fx, sy: fy, tx: -vb.x * fx, ty: -vb.y * fy }
  const s = mode === 'slice' ? Math.max(fx, fy) : Math.min(fx, fy)
  const ax = /xMin/.test(align) ? 0 : /xMax/.test(align) ? 1 : 0.5, ay = /YMin/.test(align) ? 0 : /YMax/.test(align) ? 1 : 0.5
  return { sx: s, sy: s, tx: -vb.x * s + (scene.width - vb.width * s) * ax, ty: -vb.y * s + (scene.height - vb.height * s) * ay }
}

/**
 * 一个图形（或一组图形）的形状：用浏览器自己的 getPointAtLength 沿着轮廓取点，相邻两点忽然跳开 = 换了一段。
 *   只用来显示、定位和算「所在」；点没点中仍问浏览器（isPointInFill）。有填充的是面，没有填充的是线；引用（use）、文字、图片用中心点（null）。
 */
function shapeOf(el: SVGGraphicsElement, svg: SVGSVGElement, vt: ReturnType<typeof viewTransform>): Geometry | null {
  if (el.matches('use, text, image')) return null
  const parts = [el, ...Array.from(el.querySelectorAll(GEOM.join(',')))].filter((e): e is SVGGeometryElement => typeof (e as SVGGeometryElement).getTotalLength === 'function' && !(e as Element).closest('defs, clipPath, mask, symbol, marker, pattern'))
  const areas: Position[][][] = [], lines: Position[][] = []
  const inv = svg.getCTM()?.inverse()
  for (const e of parts) {
    const m = e.getCTM(); let len: number
    try { len = e.getTotalLength() } catch { len = 0 } // 空的路径量不出长度：不算进去
    if (!inv || !m || !(len > 0)) continue
    const rel = inv.multiply(m), count = Math.min(720, Math.max(24, Math.ceil(len / 3))), step = len / count
    const rings: Position[][] = []
    let ring: Position[] = [], prev: DOMPoint | null = null
    for (let i = 0; i <= count; i++) {
      const p = e.getPointAtLength(i * step)
      if (prev && Math.hypot(p.x - prev.x, p.y - prev.y) > step * 1.05) { rings.push(ring); ring = [] }
      const q = new DOMPoint(p.x, p.y).matrixTransform(rel)
      ring.push([q.x * vt.sx + vt.tx, q.y * vt.sy + vt.ty]); prev = p
    }
    rings.push(ring)
    const filled = e.tagName.toLowerCase() !== 'line' && getComputedStyle(e).fill !== 'none'
    for (const r of rings) { if (filled && r.length > 2) areas.push([[...r, r[0]!]]); else if (r.length > 1) lines.push(r) }
  }
  if (areas.length) return areas.length === 1 ? { type: 'Polygon', coordinates: areas[0]! } : { type: 'MultiPolygon', coordinates: areas }
  return lines.length ? (lines.length === 1 ? { type: 'LineString', coordinates: lines[0]! } : { type: 'MultiLineString', coordinates: lines }) : null
}

export function indexSvg(svgText: string, scene: { width: number; height: number }, host: HTMLElement): SvgIndex | null {
  const clean = purify().sanitize(svgText, { USE_PROFILES: { svg: true, svgFilters: true }, ADD_TAGS: ['use'], FORBID_TAGS: ['foreignObject', 'script', 'style'], ADD_ATTR: ['data-name', 'inkscape:label', 'inkscape:groupmode'], RETURN_DOM: true })
  const root = (clean as unknown as Element).querySelector?.('svg') ?? ((clean as Element).tagName?.toLowerCase() === 'svg' ? (clean as Element) : null)
  if (!root) return null
  markNamed(root)
  const box = document.createElement('div')
  box.setAttribute('aria-hidden', 'true')
  box.style.cssText = `position:absolute;left:-200000px;top:0;width:${scene.width}px;height:${scene.height}px;visibility:hidden;pointer-events:none;overflow:hidden`
  root.setAttribute('width', String(scene.width)); root.setAttribute('height', String(scene.height))
  box.appendChild(root); host.appendChild(box)
  const svg = root as unknown as SVGSVGElement
  const vbb = svg.viewBox.baseVal
  const vt = viewTransform(vbb && vbb.width ? { x: vbb.x, y: vbb.y, width: vbb.width, height: vbb.height } : null, root.getAttribute('preserveAspectRatio'), scene)
  const entities: SvgEntity[] = []
  const els = new Map<string, SVGGraphicsElement>()
  let n = 0, inside = 0
  const batches = new Map<Element, number>()
  const batchOf = (el: Element): number => { const up = el.parentElement ?? el; if (!batches.has(up)) batches.set(up, batches.size); return batches.get(up)! }
  /** 作者的分组名：分组写的名字、data-layer / data-group，没有就用 id；同名的上下级只留一个。 */
  const pathOf = (el: Element): string[] => { const out: string[] = []; for (let q = el.parentElement; q && q !== (root as Element); q = q.parentElement) { const t = q.getAttribute('data-group') || q.getAttribute('inkscape:label') || q.getAttribute('data-layer') || q.getAttribute('id') || ''; if (t && out[0] !== t) out.unshift(t) } return out }
  const walk = (el: Element, path: string[], tags: string[]): void => {
    const tag = el.tagName.toLowerCase()
    if (NOT_RENDERED.has(tag)) return
    const own = el.getAttribute('id') ?? ''
    const says = isEntityTag(tag) && tag !== 'svg' && !isLayerGroup(tag, (k) => el.getAttribute(k)) ? namesOf(el.querySelector(':scope > title')?.textContent, el.querySelector(':scope > desc')?.textContent, (k) => el.getAttribute(k), own || null) : null
    let isPlace = false
    if (says && (hasIdentity(el) || says.name || el.hasAttribute(MARK) || (tag === 'text' && (el.textContent ?? '').trim()))) {
      const g = el as unknown as SVGGraphicsElement
      let b: DOMRect | null
      try { b = g.getBBox() } catch { b = null }
      const m = g.getCTM(), rm = svg.getCTM()
      if (b && m && rm && (b.width > 0 || b.height > 0 || tag === 'use')) {
        // 元素局部坐标 → 根 svg 用户坐标 → 场景像素（根 svg 被设成场景大小，CTM 已含 viewBox 缩放；这里取元素相对根的矩阵）
        const rel = rm.inverse().multiply(m)
        const pts = [[b.x, b.y], [b.x + b.width, b.y], [b.x + b.width, b.y + b.height], [b.x, b.y + b.height]].map(([x, y]) => new DOMPoint(x, y).matrixTransform(rel))
        const X = pts.map((p) => p.x * vt.sx + vt.tx), Y = pts.map((p) => p.y * vt.sy + vt.ty)
        const text = tag === 'text' ? (el.textContent ?? '') : undefined
        const id = own || el.getAttribute(MARK) || `#text-${n}`
        n++
        const attrs: Record<string, string> = {}
        for (const a of Array.from(el.attributes)) if ((a.name === 'class' || a.name.startsWith('data-')) && a.name !== MARK) attrs[a.name] = a.value
        const title = el.querySelector(':scope > title')?.textContent ?? undefined
        const number = el.getAttribute('data-id')?.trim() ?? ''
        // 一段文字要有自己的编号或名字才是地点的标签；比例尺、图例上的散字只能点。已经在一个地点里面的不再各算一个
        const words = [...(el.children.length && tag !== 'text' ? Array.from(el.querySelectorAll('text')) : [el])].map((x) => (x.textContent ?? '').replace(/\s+/g, ' ').trim()).filter(Boolean).join(' ')
        const isText = tag === 'text' || (tag === 'g' && !!el.querySelector(':scope text') && !el.querySelector(GEOM.join(',')))
        const layerOnly = !says.name && !number && Array.from(el.attributes).filter((a) => a.name.startsWith('data-')).every((a) => LAYER_ONLY.has(a.name))
        isPlace = !inside && !layerOnly && (!!says.name || !!number || (!isText && hasIdentity(el)))
        const place: SvgPlace | undefined = isPlace ? { name: says.name || (isText ? words : ''), description: says.description, number, batch: batchOf(el), path: pathOf(el), drawnText: isText, geometry: shapeOf(g, svg, vt) ?? { type: 'Point', coordinates: [(Math.min(...X) + Math.max(...X)) / 2, (Math.min(...Y) + Math.max(...Y)) / 2] } } : undefined
        entities.push({ ...(place ? { place } : {}), id, tag, label: labelOf(id, text, { 'data-name': el.getAttribute('data-name'), name: title ?? el.getAttribute('aria-label') ?? el.getAttribute('name') }), ...(text ? { text } : {}), group: path, box: { x: Math.min(...X), y: Math.min(...Y), w: Math.max(...X) - Math.min(...X), h: Math.max(...Y) - Math.min(...Y) }, attrs })
        els.set(id, g)
      }
    }
    const nextPath = own && tag === 'g' ? [...path, own] : path
    if (isPlace) inside++
    for (const c of Array.from(el.children)) walk(c, nextPath, [...tags, tag])
    if (isPlace) inside--
  }
  walk(svg, [], [])
  const rm = svg.getCTM()
  const hit = (x: number, y: number, ok?: (e: SvgEntity) => boolean): SvgEntity | null => {
    // 场景像素 → 根用户坐标
    const ux = (x - vt.tx) / vt.sx, uy = (y - vt.ty) / vt.sy
    /** 点是不是真的落在这个图形里（填充或描边），不是只在外框里。 */
    const inShape = (el: SVGGraphicsElement): boolean => {
      const m = rm ? el.getCTM() : null
      if (!rm || !m) return true
      const p = new DOMPoint(ux, uy).matrixTransform(m.inverse().multiply(rm)), g = el as unknown as SVGGeometryElement
      try { return g.isPointInFill(p) || g.isPointInStroke(p) } catch { return true }
    }
    /** 文字、图标、图片：点在它自己的外框里。 */
    const inBox = (el: SVGGraphicsElement): boolean => {
      const m = rm ? el.getCTM() : null
      if (!rm || !m) return false
      const p = new DOMPoint(ux, uy).matrixTransform(m.inverse().multiply(rm))
      try { const b = el.getBBox(); return p.x >= b.x && p.x <= b.x + b.width && p.y >= b.y && p.y <= b.y + b.height } catch { return false }
    }
    let bestLeaf: { e: SvgEntity; a: number; i: number } | null = null, bestGroup: { e: SvgEntity; a: number } | null = null
    entities.forEach((e, i) => {
      if (x < e.box.x - 1 || x > e.box.x + e.box.w + 1 || y < e.box.y - 1 || y > e.box.y + e.box.h + 1 || (ok && !ok(e))) return
      const el = els.get(e.id)!
      const a = e.box.w * e.box.h
      if (e.tag === 'g') {
        // 分组：要真点在里面的图形、文字、图标上；只落在外框里的不算（外框里大半是空地，还会互相压着）
        if ((!bestGroup || a < bestGroup.a) && (Array.from(el.querySelectorAll<SVGGraphicsElement>(GEOM.join(','))).some(inShape) || Array.from(el.querySelectorAll<SVGGraphicsElement>('text, use, image')).some(inBox))) bestGroup = { e, a }
        return
      }
      if (GEOM.includes(e.tag) && !inShape(el)) return
      if (!bestLeaf || a < bestLeaf.a || (a === bestLeaf.a && i > bestLeaf.i)) bestLeaf = { e, a, i }
    })
    return (bestLeaf as { e: SvgEntity } | null)?.e ?? (bestGroup as { e: SvgEntity } | null)?.e ?? null
  }
  return { entities, hit, dispose: () => box.remove() }
}
