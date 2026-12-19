// KML / KMZ（P8-F F2，驾驶员 12-14 批：KML 与 KMZ 同一个读取核心）：
//   要素 = @tmcw/togeojson（KML 的 Placemark → 要素，含 ExtendedData、样式），后台线程里用 @xmldom/xmldom 当 XML DOM；只当可用要素和绘制缓存。
//   原始结构另存：整份 KML 的 XML 树原样（Folder、Style、ExtendedData、引用、未解释的内容都在），文件夹树（togeojson kmlWithFolders），
//   KMZ 的包内目录（每个文件的名字和大小）、KML 里的全部 href 引用及是否在包内。不访问外部资源。
import { DOMParser } from '@xmldom/xmldom'
import { kml, kmlWithFolders } from '@tmcw/togeojson'
import { unzipSync } from 'fflate'
import { bytesOf, putObjects, type Builder } from '../build-core'
import { parseXml } from '../readers/xml'
import { kmzMain } from '../registry'


type IconRef = { href: string; scale?: number; /** KMZ：这个文件在包里的路径（包里有才写）。 */ pack?: string }
const kids = (el: Element, tag: string): Element[] => Array.from(el.childNodes as unknown as ArrayLike<Node>).filter((n): n is Element => n.nodeType === 1 && (n as Element).nodeName === tag)
const textOf = (el: Element | undefined): string => (el?.textContent ?? '').trim()

/** 一个 Style 元素里的图标（IconStyle > Icon > href、IconStyle > scale）；没有图标写法 = null（不猜）。 */
function iconOfStyle(style: Element, inPack: (href: string) => string | undefined): IconRef | null {
  const is = kids(style, 'IconStyle')[0]
  const href = textOf(kids(kids(is ?? style, 'Icon')[0] ?? style, 'href')[0])
  if (!is || !href) return null
  const scale = Number(textOf(kids(is, 'scale')[0]))
  const present = inPack(href)
  return { href, ...(Number.isFinite(scale) && scale > 0 ? { scale } : {}), ...(present !== undefined ? { pack: present } : {}) }
}
/**
 * KML 作者写的图标样式（P8-5A B1，驾驶员 12-20 批：仍走既有 togeojson + XML 读法，不另写解析器）：
 *   共享样式 Style（id）→ 图标；StyleMap 取 normal 那一项（引用的共享样式或内联样式）；Placemark 自己写的内联样式 / StyleMap 单独列。
 *   不用 togeojson 给的 properties.icon：ExtendedData 里也可能有同名普通字段，不能把它认成作者样式。
 */
export function kmlIcons(doc: Document, features: Array<{ id?: string | number | undefined }>, inPack: (href: string) => string | undefined): { styles: Record<string, IconRef>; inline: Record<string, IconRef> } {
  const byId = new Map<string, Element>()
  for (const tag of ['Style', 'StyleMap']) for (const el of Array.from(doc.getElementsByTagName(tag))) { const id = el.getAttribute('id'); if (id) byId.set(id, el) }
  const resolve = (el: Element | undefined, depth = 0): IconRef | null => {
    if (!el || depth > 4) return null
    if (el.nodeName === 'Style') return iconOfStyle(el, inPack)
    if (el.nodeName !== 'StyleMap') return null
    const pair = kids(el, 'Pair').find((p) => textOf(kids(p, 'key')[0]) === 'normal')
    if (!pair) return null
    const inner = kids(pair, 'Style')[0]
    if (inner) return iconOfStyle(inner, inPack)
    const ref = textOf(kids(pair, 'styleUrl')[0])
    return ref.startsWith('#') ? resolve(byId.get(ref.slice(1)), depth + 1) : null
  }
  const styles: Record<string, IconRef> = {}
  for (const [id, el] of byId) { const ic = resolve(el); if (ic) styles[id] = ic }
  const marks = Array.from(doc.getElementsByTagName('Placemark'))
  const inline: Record<string, IconRef> = {}
  marks.forEach((m, i) => {
    const own = kids(m, 'Style')[0] ?? kids(m, 'StyleMap')[0]
    if (!own) return
    const ic = resolve(own)
    const key = m.getAttribute('id') || (marks.length === features.length ? `#${i}` : '')
    if (ic && key) inline[key] = ic
  })
  return { styles, inline }
}

export const buildKml: Builder = async (ctx, key, src) => {
  const bytes = await bytesOf(ctx, src.entry)
  const problems: string[] = []
  let text: string
  let pack: Array<{ name: string; size: number }> | null = null
  let inPack = (_: string): boolean => false
  let packPath = (_: string): string | undefined => undefined
  let packDir = ''
  if (/\.kmz$/i.test(src.entry)) {
    const z = unzipSync(bytes)
    pack = Object.entries(z).map(([name, b]) => ({ name, size: b.length }))
    const main = kmzMain(z)
    if (!main) throw new Error('KMZ 里没有 .kml 文档')
    text = new TextDecoder().decode(z[main])
    const dir = main.split('/').slice(0, -1).join('/')
    inPack = (href) => !!z[[dir, href].filter(Boolean).join('/')] || !!z[href]
    packDir = dir
    packPath = (href) => { const a = [dir, href].filter(Boolean).join('/'); return z[a] ? a : z[href] ? href : undefined }
  } else text = new TextDecoder().decode(bytes)
  await putObjects(ctx, key, '#xml', [{ id: 'root', value: parseXml(text) }])
  const doc = new DOMParser().parseFromString(text, 'text/xml')
  const fc = kml(doc as never)
  const ids = fc.features.map((f) => f.id)
  const own = ids.every((id) => typeof id === 'string' || typeof id === 'number') && new Set(ids.map(String)).size === ids.length
  await putObjects(ctx, key, 'placemarks', fc.features.map((f, i) => ({ id: own ? f.id : `#${i}`, value: f })))
  const refs = [...text.matchAll(/<href>\s*([^<]*?)\s*<\/href>/g)].map((m) => ({ href: m[1]!, inPack: inPack(m[1]!), external: /^[a-z]+:\/\//i.test(m[1]!) }))
  const icons = kmlIcons(doc as unknown as Document, fc.features, (href) => (pack && !/^[a-z]+:\/\//i.test(href) ? packPath(href) : undefined))
  const missing = refs.filter((r) => !r.external && pack && !r.inPack)
  if (missing.length) problems.push(`KMZ 里缺引用的文件：${missing.map((r) => r.href).slice(0, 5).join('、')}`)
  return {
    items: [{ key: 'placemarks', name: 'placemarks', kind: 'KML Placemark', family: 'data', count: fc.features.length, detail: { idSource: own ? 'id' : 'index', naming: { field: 'name', by: 'format' }, ...(Object.keys(icons.styles).length ? { iconStyles: icons.styles } : {}), ...(Object.keys(icons.inline).length ? { iconInline: icons.inline } : {}), ...(pack ? { iconPackDir: packDir } : {}) } }],
    problems,
    root: { folders: kmlWithFolders(doc as never), pack, refs },
  }
}
