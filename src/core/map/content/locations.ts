// 数据位置 → 统一读取（P8-1 架构 §3 第 5、8 条）：不论数据在哪，拿到以后交同一套认格式和读取器；位置不决定读取器、也不决定用途。
//   本机文件 / 资产库：已有原件按哈希复用，不重复保存（ingest 同内容只存一份）。
//   在线文件、资料库引用：先拿到字节，再走和本机文件完全一样的导入分析；来源记录记下它从哪来。
//   在线服务：不下载成文件，按协议找登记了能读这种服务的读取器（registry serves）；没有 = 「没有读取器」，和「访问失败」分开写。
//   怎么联网、怎么从资料库取由调用方注入（LocationAccess）：P8-1 只用模拟来源验证接口，真联网和 5etools 资料库取图在 P8-2 接。
import { docId } from '../ids'
import { checkLocation } from '../sources/records'
import { READERS } from '../sources/registry'
import type { SourceDoc } from '../sources/records'
import type { SourceLocation } from '../sources/types'
import { analyzeImport, NO_READER, type ImportAnalysis, type ImportInput } from './import'
import type { MapContentService } from './service'

type ServiceLocation = Extract<SourceLocation, { kind: 'service' }>

export interface LocationAccess {
  /** 在线文件：按地址取字节（凭据只给本机凭据编号，由注入方自己去取）。 */
  fetchFile?: (url: string, opts: { auth?: { ref: string }; signal?: AbortSignal }) => Promise<Blob | ArrayBuffer>
  /** 资料库引用：取已安装资料里这一项的文件（相对路径 + 字节）。 */
  library?: (pack: string, ref: string, signal?: AbortSignal) => Promise<ImportInput[]>
}

/** 访问失败（拿不到数据）：和「格式不支持」分开。 */
export class AccessError extends Error {
  constructor(message: string, readonly location: SourceLocation, options?: { cause?: unknown }) { super(message, options) }
}

const fileNameOf = (url: string): string => { try { const n = decodeURIComponent(new URL(url).pathname.split('/').pop() ?? ''); return n || 'download' } catch { return 'download' } }

/** 文件型位置 → 导入输入（拿不到 = AccessError，写明是哪个位置、原因原话）。 */
export async function reachFiles(loc: Exclude<SourceLocation, ServiceLocation>, access: LocationAccess, signal?: AbortSignal): Promise<ImportInput[]> {
  checkLocation(loc)
  if (loc.kind === 'asset') throw new Error('本机资产库里的原件已在来源记录的原件表里，直接读，不用再取')
  const fail = (what: string, error: unknown): never => { throw new AccessError(`${what}没取到：${error instanceof Error ? error.message : String(error)}`, loc, { cause: error }) }
  if (loc.kind === 'url') {
    if (!access.fetchFile) throw new AccessError(`在线文件「${loc.url}」：这里还接不了网络`, loc)
    try { return [{ path: fileNameOf(loc.url), file: await access.fetchFile(loc.url, { ...(loc.auth ? { auth: loc.auth } : {}), ...(signal ? { signal } : {}) }) }] } catch (error) { if (signal?.aborted) throw error; return fail(`在线文件「${loc.url}」`, error) }
  }
  if (!access.library) throw new AccessError(`资料库「${loc.pack}」的「${loc.ref}」：这里还接不了资料库`, loc)
  let got: ImportInput[]
  try { got = await access.library(loc.pack, loc.ref, signal) } catch (error) { if (signal?.aborted) throw error; return fail(`资料库「${loc.pack}」的「${loc.ref}」`, error) }
  if (!got.length) throw new AccessError(`资料库「${loc.pack}」里没有「${loc.ref}」的文件`, loc)
  return got
}

/** 在线服务按协议找读取器；没有登记 = NO_READER。 */
export const serviceReader = (protocol: string): string => READERS.find((r) => r.serves?.includes(protocol))?.id ?? NO_READER

/**
 * 从一个位置导入：文件型位置拿到字节后走同一个导入分析（同一套认格式、读取器、原件入库），来源记录带上位置；
 * 在线服务建一条按需读的来源（没有原件表），状态如实写。
 */
export async function analyzeLocation(svc: MapContentService, loc: SourceLocation, access: LocationAccess, onStep?: (step: string, done: number, total: number) => void, signal?: AbortSignal): Promise<ImportAnalysis> {
  checkLocation(loc)
  if (loc.kind === 'service') {
    const reader = serviceReader(loc.protocol)
    const batch = docId()
    const doc: SourceDoc = { id: crypto.randomUUID(), location: loc, reader, entry: loc.url, deps: [], open: {}, uses: [], view: {}, name: fileNameOf(loc.url), batch, files: [] }
    const state = reader === NO_READER
      ? { id: doc.id, name: doc.name, reader, saved: { ok: true, missing: [] }, read: { ok: false as const, reason: `还没有能读「${loc.protocol}」在线服务的读取器（位置已记下）` }, items: [], problems: [] }
      : await svc.state(doc, [doc], { build: true, ...(signal ? { signal } : {}) })
    return { batch, files: [], docs: [doc], states: [state], loaded: {}, vtt: {}, fresh: [], problems: [] }
  }
  const inputs = await reachFiles(loc, access, signal)
  const a = await analyzeImport(svc, inputs, onStep, signal)
  // 只有一份文件（在线文件）= 来源都来自这个地址；资料库一项 = 这一批都来自它
  return { ...a, docs: a.docs.map((d) => ({ ...d, location: loc })) }
}
