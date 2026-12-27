// 读一个合集（单元 3 · A，开发指令 §3）：旧库 = 一个 .db 文本文件（NeDB），新库 = 一个目录（LevelDB）。两种都交同一样东西：原键 + 原文。
//   认库只看包里真有什么文件，不看清单写的兼容版本。新库的解码器从外面给（LevelReader）：没给就如实写没读，不拿旧库或散件顶替。
import { COLLECTION_TYPE_MAP, TYPE_COLLECTION_MAP } from '../../vendor/foundry-cli/hierarchy'
import { treatRawData } from '../../vendor/nedb/recover'
import { insidePath, type FoundryIssue, type PackageRoot, type PackDecl } from './foundry-root'

type Doc = Record<string, unknown>
/** 一条有效记录。key = 库里的原键（旧库没有键，按同一种写法补：!集合!编号）；line = 旧库的行号。 */
export interface PackRecord { key: string; value: Doc; line?: number }
export interface PackContent { decl: PackDecl; kind: 'level' | 'nedb' | 'none'; /** 读的是包里哪个文件或目录。 */ path: string; records: PackRecord[]; /** 有没读全的地方。 */ partial: boolean; /** 内容已经逐条交出来的数据库文件（包内路径）；没读全就是空的，那些文件自己要留着。 */ read: string[]; issues: FoundryIssue[] }
/** 新库解码：文件名 → 字节（只读副本）；交回有效的键和值，读完或中断都自己收尾。读得下去、但有一段坏了 = warn。正式的在 ../foundry-db/client.ts。 */
export type LevelReader = (files: ReadonlyMap<string, Blob>, signal?: AbortSignal, warn?: (reason: string) => void) => AsyncIterable<readonly [key: string, value: string]>
export interface ReadPackOptions { level?: LevelReader; signal?: AbortSignal }

const said = (e: unknown): string => (e instanceof Error ? e.message : String(e))
const under = async (files: PackageRoot['files'], dir: string): Promise<Map<string, Blob>> => {
  const out = new Map<string, Blob>()
  for (const [p, f] of files) if (p.startsWith(`${dir}/`) && !p.slice(dir.length + 1).includes('/')) out.set(p.slice(dir.length + 1), await f.blob())
  return out
}

export async function readPack(root: PackageRoot, decl: PackDecl, opts: ReadPackOptions = {}): Promise<PackContent> {
  const issues: FoundryIssue[] = [], at = { root: root.path, pack: decl.name }
  const out = (kind: PackContent['kind'], path: string, records: PackRecord[], partial = false, read: string[] = []): PackContent => ({ decl, kind, path, records, partial, read: partial ? [] : read, issues })
  const no = (code: string, reason: string, path = ''): PackContent => { issues.push({ ...at, code, reason, ...(path ? { path } : {}) }); return out('none', path, [], true) }
  const said1 = decl.path ? insidePath(root, decl.path) : `packs/${decl.name}`
  if (said1 === null) return no('unsafe-path', '合集的路径指到模组外面，没有读', decl.path)
  // 清单写的位置优先；那里没有，再看 packs/<合集名>
  const spots = [...new Set([said1, `packs/${decl.name}`].map((p) => p.replace(/\/+$/, '').replace(/\.db$/i, '')))].map((p) => ({ dir: p, db: root.files.get(`${p}.db`) ? `${p}.db` : root.files.get(p) ? p : '', level: root.files.has(`${p}/CURRENT`) }))
  const spot = spots.find((s) => s.level || s.db)
  if (!spot) return no('no-db', '清单写了这个合集，但没找到它的数据文件', said1)
  const oldFile = spot.db ? await root.files.get(spot.db)!.blob() : null
  if (!spot.level) return old(spot.db, oldFile!)

  const files = await under(root.files, spot.dir), manifest = (await files.get('CURRENT')!.text()).trim()
  if (!/^MANIFEST-\d+$/.test(manifest) || !files.has(manifest)) return no('broken-db', '新格式数据库缺文件，读不了（没有改用旁边的旧文件）', spot.dir)
  if (!opts.level) return no('no-reader', '新格式数据库（LevelDB）还没有接上读取，这个合集没有读', spot.dir)
  const records: PackRecord[] = []
  let partial = false
  try {
    for await (const [key, text] of opts.level(files, opts.signal, (reason) => { partial = true; issues.push({ ...at, code: 'damaged-db', path: spot.dir, reason: `数据库有一段坏了，读到的可能不全：${reason}` }) })) {
      opts.signal?.throwIfAborted()
      try { records.push({ key, value: JSON.parse(text) as Doc }) } catch (e) { partial = true; issues.push({ ...at, code: 'bad-record', key, path: spot.dir, reason: `这条记录读不出来：${said(e)}` }) }
    }
  } catch (e) {
    opts.signal?.throwIfAborted()
    return no('broken-db', `新格式数据库读到一半失败：${said(e)}`, spot.dir)
  }
  // 旁边还有一份非空的旧库：主记录编号一样 = 升级时留下的旧副本，只用新的；不一样就把差在哪写明
  if (oldFile?.size) {
    const ids = (r: readonly PackRecord[]): Set<string> => new Set(r.filter((x) => !x.key.split('!')[1]!.includes('.') && !x.key.startsWith('!folders!')).map((x) => x.key))
    const now = ids(records), was = ids((await old(spot.db, oldFile)).records), lost = [...was].filter((k) => !now.has(k)), more = [...now].filter((k) => !was.has(k))
    if (lost.length || more.length) issues.push({ ...at, code: 'two-dbs', path: spot.db, reason: `同一个合集有新旧两份数据库，内容不一样，用的是新的。只在旧的里：${lost.join('、') || '没有'}；只在新的里：${more.join('、') || '没有'}` })
  }
  return out('level', spot.dir, records, partial, [...files.keys()].map((f) => `${spot.dir}/${f}`))

  async function old(path: string, blob: Blob): Promise<PackContent> {
    const collection = TYPE_COLLECTION_MAP[decl.type]
    if (!collection || !COLLECTION_TYPE_MAP[collection]) return no('unknown-type', `不认识的合集类型「${decl.type}」，没有读`, path)
    let text: string
    try { text = new TextDecoder('utf-8', { fatal: true }).decode(await blob.arrayBuffer()) } catch { return no('broken-db', '旧格式数据库不是完整的文字，读不了', path) }
    const got = treatRawData(text)
    for (const b of got.bad) issues.push({ ...at, code: 'bad-record', path, key: `第 ${b.line} 行`, reason: `这一行读不出来：${b.reason}` })
    for (const u of got.unnamed) issues.push({ ...at, code: 'no-id', path, key: `第 ${u.line} 行`, reason: '这条记录没有编号，原文留着，别处没法指到它' })
    return out('nedb', path, [...got.docs, ...got.unnamed].map((x) => ({ key: `!${collection}!${String(x.doc._id ?? '')}`, value: x.doc, line: x.line })), got.bad.length > 0, [path])
  }
}
