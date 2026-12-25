// 数据位置 → 统一读取（P8-1 架构 §3 第 5、8 条）：不论数据在哪，拿到以后交同一套认格式和读取器；位置不决定读取器、也不决定用途。
//   本机文件 / 资产库：已有原件按哈希复用，不重复保存（ingest 同内容只存一份）。
//   在线文件、资料库引用：先拿到字节，再走和本机文件完全一样的导入分析；来源记录记下它从哪来。
//   在线服务：不下载成文件，按协议找登记了能读这种服务的读取器（registry serves）；没有 = 「没有读取器」，和「访问失败」分开写。
//   怎么联网、怎么从资料库取由调用方注入（LocationAccess）：P8-1 只用模拟来源验证接口，真联网和 5etools 资料库取图在 P8-2 接。
import type { BookImport } from '../book-cut'
import { docId } from '../ids'
import { checkAddress, checkLocation, secretsIn, shownLocation, shownUrl } from '../sources/records'
import { READERS } from '../sources/registry'
import type { SourceDoc } from '../sources/records'
import type { SourceLocation } from '../sources/types'
import { factOf } from './facts'
import { analyzeImport, NO_READER, type ImportAnalysis, type ImportInput, type LibraryUnder } from './import'
import { relationsOf } from './relate'
import type { MapContentService } from './service'

type ServiceLocation = Extract<SourceLocation, { kind: 'service' }>

export interface LocationAccess {
  /** 在线文件：按地址取字节（凭据只给本机凭据编号，由注入方自己去取）。 */
  fetchFile?: (url: string, opts: { auth?: { ref: string }; signal?: AbortSignal }) => Promise<Blob | ArrayBuffer>
  /** 资料库引用：取已安装资料里这一项的文件（相对路径 + 字节）；取的过程中作者那边报的问题可以一起交回（进分析结果的 problems，不造文件）。 */
  library?: (pack: string, ref: string, signal?: AbortSignal) => Promise<ImportInput[] | { inputs: ImportInput[]; problems: string[]; under?: LibraryUnder[]; book?: BookImport }>
}

/** 访问失败（拿不到数据）：和「格式不支持」分开。location 里的地址已换成显示用的（不带参数），可以放心写进日志。 */
export class AccessError extends Error {
  readonly location: SourceLocation
  constructor(message: string, location: SourceLocation, options?: { cause?: unknown }) {
    super(message, options)
    this.location = location.kind === 'url' || location.kind === 'service' ? { ...location, url: shownUrl(location.url) } : location
  }
}

const fileNameOf = (url: string): string => { try { const n = decodeURIComponent(new URL(url).pathname.split('/').pop() ?? ''); return n || 'download' } catch { return 'download' } }
const said = (error: unknown): string => error instanceof Error ? error.message : String(error)

/** 瓦片地址的名字：结尾是 {y}.png 这种占位的没有意义，用网站名。 */
export function serviceName(url: string): string {
  const file = fileNameOf(url)
  if (!/[{}]|%7B/i.test(file)) return file
  return url.replace(/^[a-z]+:\/\//i, '').split('/')[0]!.replace(/^(\{[^}]*\}|www)\./, '') || file
}
/** 文件型位置 → 导入输入（拿不到 = AccessError，写明是哪个位置、原因原话）。在线文件这里只取入口一份，依赖由 analyzeLocation 按入口写明的引用再取。 */
export async function reachFiles(loc: Exclude<SourceLocation, ServiceLocation>, access: LocationAccess, signal?: AbortSignal): Promise<ImportInput[]> {
  return (await reach(loc, access, signal)).inputs
}
async function reach(loc: Exclude<SourceLocation, ServiceLocation>, access: LocationAccess, signal?: AbortSignal): Promise<{ inputs: ImportInput[]; problems: string[]; under?: LibraryUnder[]; book?: BookImport }> {
  if (loc.kind === 'asset') throw new Error('本机资产库里的原始文件已在来源记录的原始文件表里，直接读，不用再取')
  const where = shownLocation(loc)
  const fail = (error: unknown): never => { throw new AccessError(`${where}没取到：${said(error)}`, loc, { cause: error }) }
  if (loc.kind === 'url') {
    checkAddress(loc.url)
    if (!access.fetchFile) throw new AccessError(`${where}：这里还接不了网络`, loc)
    try { return { inputs: [{ path: fileNameOf(loc.url), file: await access.fetchFile(loc.url, { ...(loc.auth ? { auth: loc.auth } : {}), ...(signal ? { signal } : {}) }) }], problems: [] } } catch (error) { if (signal?.aborted) throw error; return fail(error) }
  }
  if (!access.library) throw new AccessError(`${where}：这里还接不了资料库`, loc)
  let got: ImportInput[] | { inputs: ImportInput[]; problems: string[]; under?: LibraryUnder[]; book?: BookImport }
  try { got = await access.library(loc.pack, loc.ref, signal) } catch (error) { if (signal?.aborted) throw error; return fail(error) }
  const out = Array.isArray(got) ? { inputs: got, problems: [] } : got
  if (!out.inputs.length) throw new AccessError(`${where}里没有文件`, loc)
  return out
}

/** 在线文件按入口写明的相对引用补取依赖（claim 的 wanted）：只取同一网站下的相对路径，最多追三层（工程 → 数据 → 数据的附件）。 */
async function fetchDeps(svc: MapContentService, loc: Extract<SourceLocation, { kind: 'url' }>, inputs: ImportInput[], access: LocationAccess, signal?: AbortSignal): Promise<{ inputs: ImportInput[]; added: string[]; problems: string[] }> {
  const problems: string[] = []
  const added: string[] = []
  const tried = new Set(inputs.map((x) => x.path))
  const origin = new URL(loc.url).origin
  for (let round = 0; round < 3; round++) {
    const got = await svc.reader().ingest(inputs.map((x) => ({ path: x.path, file: x.file })))
    added.push(...got.added)
    const claim = await svc.reader().claim(got.files)
    signal?.throwIfAborted()
    const want = [...new Set(Object.values(claim.wanted ?? {}).flat())].filter((p) => !tried.has(p))
    if (!want.length) break
    for (const p of want) {
      tried.add(p)
      if (/^[a-z][a-z0-9+.-]*:|^\/\//i.test(p)) { problems.push(`依赖「${p}」在别的网站，没有去取`); continue }
      let url: URL
      try { url = new URL(p.split('/').map(encodeURIComponent).join('/'), loc.url) } catch { problems.push(`依赖「${p}」不是能取的相对地址`); continue }
      if (url.origin !== origin) { problems.push(`依赖「${p}」在别的网站，没有去取`); continue }
      try { inputs = [...inputs, { path: p, file: await access.fetchFile!(url.toString(), { ...(loc.auth ? { auth: loc.auth } : {}), ...(signal ? { signal } : {}) }) }] } catch (error) {
        if (signal?.aborted) throw error
        problems.push(`依赖「${p}」没取到（${shownUrl(url.toString())}）：${said(error)}`)
      }
    }
  }
  return { inputs, added, problems }
}

/** 在线服务按协议找读取器；没有登记 = NO_READER。 */
export const serviceReader = (protocol: string): string => READERS.find((r) => r.serves?.includes(protocol))?.id ?? NO_READER

/**
 * 从一个位置导入：文件型位置拿到字节后走同一个导入分析（同一套认格式、读取器、原件入库），来源记录带上位置；
 * 在线服务建一条按需读的来源（没有原件表），状态如实写。
 * 地址里带临时授权 / 密钥（secretsIn）：在线文件照样取一次，但来源不记这个地址（只留原件），problems 写明；在线服务没有原件可留 = 拒收，要改用本机凭据。
 */
export async function analyzeLocation(svc: MapContentService, loc: SourceLocation, access: LocationAccess, onStep?: (step: string, done: number, total: number) => void, signal?: AbortSignal, onFail?: (added: string[]) => Promise<void>): Promise<ImportAnalysis> {
  if (loc.kind === 'service') {
    checkLocation(loc)
    const reader = serviceReader(loc.protocol)
    const batch = docId()
    let doc: SourceDoc = { id: crypto.randomUUID(), location: loc, reader, entry: loc.url, deps: [], open: {}, uses: [], view: {}, name: serviceName(loc.url), batch, files: [] }
    let fresh: string[] = []
    // 服务自己的描述文档（TileJSON）：导入时取一次、按原件保存，之后从原件读，重开不联网
    if (reader !== NO_READER && loc.protocol === 'tilejson') {
      const [input] = await reachFiles({ kind: 'url', url: loc.url, ...(loc.auth ? { auth: loc.auth } : {}) }, access, signal)
      const got = await svc.reader().ingest([{ path: input!.path, file: input!.file }])
      fresh = got.added
      doc = { ...doc, entry: input!.path, files: got.files }
    }
    const state = reader === NO_READER
      ? { id: doc.id, name: doc.name, reader, saved: { ok: true, missing: [] }, read: { ok: false as const, reason: `还没有能读「${loc.protocol}」在线服务的读取器（位置已记下）` }, items: [], problems: [] }
      : await svc.state(doc, [doc], { build: true, ...(signal ? { signal } : {}) })
    const loaded = state.read.ok ? { [doc.id]: await svc.open(doc, [doc]) } : {}
    // 预览 / 落地要的事实（缩放范围、范围框）：在线服务也要有，场景大小和配准靠它定
    const facts = { [doc.id]: await factOf(svc, state, loaded[doc.id]) }
    const a: ImportAnalysis = { batch, files: doc.files, docs: [doc], states: [state], loaded, vtt: {}, facts, fresh, problems: [] }
    return { ...a, relations: await relationsOf(a) }
  }
  const reached = await reach(loc, access, signal)
  let inputs = reached.inputs
  const early: string[] = []
  const extra: string[] = [...reached.problems]
  if (loc.kind === 'url') {
    onStep?.('取依赖', 0, 1)
    const d = await fetchDeps(svc, loc, inputs, access, signal)
    inputs = d.inputs; early.push(...d.added); extra.push(...d.problems)
  }
  const url = loc.kind === 'url' ? loc.url : ''
  const secrets = url ? secretsIn(url) : []
  const keep: SourceLocation | null = secrets.length ? null : loc
  // 来源都来自这个位置（在线文件 = 入口和它的依赖；资料库一项 = 这一批）
  const a = await analyzeImport(svc, inputs, onStep, signal, onFail, { ...(keep ? { location: keep } : {}), ...(reached.under ? { under: reached.under } : {}), ...(reached.book ? { book: reached.book } : {}) })
  if (secrets.length) extra.unshift(`在线文件「${shownUrl(url)}」的地址带了临时授权或密钥（${secrets.map((x) => x.param).join('、')}），没有记下这个地址，只保存了原件；要能重新下载请改用本机凭据`)
  return {
    ...a,
    fresh: [...new Set([...early, ...a.fresh])],
    problems: [...extra, ...a.problems],
  }
}
