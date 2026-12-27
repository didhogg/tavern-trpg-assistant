// 合集里的记录 → 一条条完整文档（单元 3 · A，开发指令 §2、§3）。两种库、所有文档类型走同一套，不按类型写专用解析。
//   新库把墙、灯、日志页等分开存，按父键拼回原处；冒险里装着的文档按「冒险 + 集合 + 第几个」各给一个位置，只指过去，不复制。
import { ADVENTURE_DOCS, COLLECTION_TYPE_MAP, unpackDoc } from '../../vendor/foundry-cli/hierarchy'
import type { FoundryIssue } from './foundry-root'
import type { PackContent, PackRecord } from './foundry-db'

type Doc = Record<string, unknown>
const isDoc = (v: unknown): v is Doc => !!v && typeof v === 'object' && !Array.isArray(v)

export interface FoundryRecord {
  /** 包内的位置：合集 + 原键（+ 冒险里的集合和序号）。同一份包每次读都一样。 */
  uid: string
  pack: string; collection: string; type: string; id: string
  /** 原文（拼好子记录的那份）。 */
  value: Doc
  key: string; line?: number
  /** 装着它的冒险，和它在那个集合里排第几。 */
  parent?: string; index?: number
}
export interface Assembled { records: FoundryRecord[]; /** 找不到父记录的子记录：原文留着。 */ orphans: PackRecord[]; issues: FoundryIssue[] }

export function assembleDocuments(pack: PackContent, root = ''): Assembled {
  const issues: FoundryIssue[] = [], records: FoundryRecord[] = [], at = { root, pack: pack.decl.name }
  const subs = new Map<string, PackRecord>(), used = new Set<string>(), levelOf = (r: PackRecord): string => r.key.split('!')[1] ?? ''
  for (const r of pack.records) if (levelOf(r).includes('.')) subs.set(r.key, r)
  for (const r of pack.records) {
    const collection = levelOf(r)
    if (collection.includes('.')) continue
    const type = COLLECTION_TYPE_MAP[collection] ?? '', id = typeof r.value._id === 'string' ? r.value._id : ''
    if (!type) issues.push({ ...at, code: 'unknown-type', key: r.key, reason: `不认识的集合「${collection}」，原文留着` })
    unpackDoc(r.value, collection, (k) => { used.add(k); return subs.get(k)?.value }, (k) => issues.push({ ...at, code: 'missing-child', key: k, reason: '主记录里写着它，库里没有这一条；原编号留着' }))
    const uid = `${pack.decl.name}|${r.key}${id ? '' : `#${r.line ?? records.length}`}`, base = { pack: pack.decl.name, key: r.key, ...(r.line ? { line: r.line } : {}) }
    records.push({ uid, ...base, collection, type, id, value: r.value })
    if (type !== 'Adventure') continue
    for (const c of ADVENTURE_DOCS) for (const [index, v] of (Array.isArray(r.value[c]) ? r.value[c] as unknown[] : []).entries()) {
      const member = typeof v === 'string' ? '只有编号，没有内容' : isDoc(v) ? '' : '不是一条文档'
      if (member) { issues.push({ ...at, code: 'missing-child', key: r.key, field: `${c}[${index}]`, reason: `冒险里的这一项${member}` }); continue }
      const mid = typeof (v as Doc)._id === 'string' ? (v as Doc)._id as string : ''
      if (!mid) issues.push({ ...at, code: 'no-id', key: r.key, field: `${c}[${index}]`, reason: '这一项没有编号，原文留着，别处没法指到它' })
      records.push({ uid: `${uid}/${c}/${index}`, ...base, collection: c, type: COLLECTION_TYPE_MAP[c]!, id: mid, value: v as Doc, parent: uid, index })
    }
  }
  const orphans = [...subs.values()].filter((r) => !used.has(r.key))
  for (const o of orphans) issues.push({ ...at, code: 'orphan', key: o.key, reason: '找不到它的上级记录，没有接到任何文档上；原文留着' })
  return { records, orphans, issues }
}
