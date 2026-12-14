// KML / KMZ（P8-F F2，驾驶员 12-14 批：KML 与 KMZ 同一个读取核心）：
//   要素 = @tmcw/togeojson（KML 的 Placemark → 要素，含 ExtendedData、样式），后台线程里用 @xmldom/xmldom 当 XML DOM；只当可用要素和绘制缓存。
//   原始结构另存：整份 KML 的 XML 树原样（Folder、Style、ExtendedData、引用、未解释的内容都在），文件夹树（togeojson kmlWithFolders），
//   KMZ 的包内目录（每个文件的名字和大小）、KML 里的全部 href 引用及是否在包内。不访问外部资源。
import { DOMParser } from '@xmldom/xmldom'
import { kml, kmlWithFolders } from '@tmcw/togeojson'
import { unzipSync } from 'fflate'
import { bytesOf, putObjects, type Builder } from '../build-core'
import { parseXml } from '../readers/xml'

/** KMZ 规范：包里第一个 .kml（通常是根目录的 doc.kml）是主文档。 */
export function kmzMain(files: Record<string, Uint8Array>): string | null {
  const names = Object.keys(files).filter((n) => /\.kml$/i.test(n))
  return names.find((n) => !n.includes('/')) ?? names[0] ?? null
}

export const buildKml: Builder = async (ctx, key, src) => {
  const bytes = await bytesOf(ctx, src.entry)
  const problems: string[] = []
  let text: string
  let pack: Array<{ name: string; size: number }> | null = null
  let inPack = (_: string): boolean => false
  if (/\.kmz$/i.test(src.entry)) {
    const z = unzipSync(bytes)
    pack = Object.entries(z).map(([name, b]) => ({ name, size: b.length }))
    const main = kmzMain(z)
    if (!main) throw new Error('KMZ 里没有 .kml 文档')
    text = new TextDecoder().decode(z[main])
    const dir = main.split('/').slice(0, -1).join('/')
    inPack = (href) => !!z[[dir, href].filter(Boolean).join('/')] || !!z[href]
  } else text = new TextDecoder().decode(bytes)
  await putObjects(ctx, key, '#xml', [{ id: 'root', value: parseXml(text) }])
  const doc = new DOMParser().parseFromString(text, 'text/xml')
  const fc = kml(doc as never)
  const ids = fc.features.map((f) => f.id)
  const own = ids.every((id) => typeof id === 'string' || typeof id === 'number') && new Set(ids.map(String)).size === ids.length
  await putObjects(ctx, key, 'placemarks', fc.features.map((f, i) => ({ id: own ? f.id : `#${i}`, value: f })))
  const refs = [...text.matchAll(/<href>\s*([^<]*?)\s*<\/href>/g)].map((m) => ({ href: m[1]!, inPack: inPack(m[1]!), external: /^[a-z]+:\/\//i.test(m[1]!) }))
  const missing = refs.filter((r) => !r.external && pack && !r.inPack)
  if (missing.length) problems.push(`KMZ 里缺引用的文件：${missing.map((r) => r.href).slice(0, 5).join('、')}`)
  return {
    items: [{ key: 'placemarks', name: 'placemarks', kind: 'KML Placemark', family: 'data', count: fc.features.length, detail: { idSource: own ? 'id' : 'index', naming: { field: 'name', by: 'format' } } }],
    problems,
    root: { folders: kmlWithFolders(doc as never), pack, refs },
  }
}
