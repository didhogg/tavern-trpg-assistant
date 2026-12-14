// 通用 XML 读取（fast-xml-parser 5.12，MIT）：保序、留全部属性 / 注释 / CDATA / 文本空白，整棵树原样给出。
//   QGIS 工程、SVG、KML 等本身是 XML 的格式共用这一份读法（底层能力共用，格式含义各读各的）。
import { XMLParser } from 'fast-xml-parser'

export type XmlNode = Record<string, unknown>
const ATTR = ':@'

const parser = new XMLParser({
  preserveOrder: true, ignoreAttributes: false, attributeNamePrefix: '', allowBooleanAttributes: true,
  parseTagValue: false, parseAttributeValue: false, trimValues: false, processEntities: true, htmlEntities: true,
  commentPropName: '#comment', cdataPropName: '#cdata',
})

export const parseXml = (text: string): XmlNode[] => parser.parse(text) as XmlNode[]
export const tagOf = (n: XmlNode): string => Object.keys(n).find((k) => k !== ATTR) ?? ''
export const attrsOf = (n: XmlNode): Record<string, string> => (n[ATTR] as Record<string, string> | undefined) ?? {}
export const kidsOf = (n: XmlNode): XmlNode[] => (Array.isArray(n[tagOf(n)]) ? n[tagOf(n)] as XmlNode[] : [])
export const child = (n: XmlNode, tag: string): XmlNode | undefined => kidsOf(n).find((k) => tagOf(k) === tag)
export const textOf = (n: XmlNode | undefined): string => (n ? kidsOf(n).map((k) => (typeof k['#text'] === 'string' ? k['#text'] : '')).join('') : '')
/** 根元素（跳过 <?xml?> 声明、注释）。 */
export const rootOf = (tree: XmlNode[]): XmlNode | undefined => tree.find((n) => { const t = tagOf(n); return t !== '' && !t.startsWith('?') && t !== '#comment' && t !== '#text' })
