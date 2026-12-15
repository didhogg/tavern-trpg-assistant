// 在线取文件（P8-2 第二步）：用浏览器自己的 fetch（插件已有的联网方式，和资料库下载、关联网页正文同一条路），不改宿主代理、不另起下载器。
//   拿到的字节交回 LocationAccess.fetchFile 的调用方，之后和本机文件走同一套认格式 / 读取器 / 原件入库。
//   规矩：
//     不带浏览器 cookie（credentials: 'omit'）：插件不替用户带着别站的登录状态去取东西；
//     带本机凭据时不跟随跳转（redirect: 'error'）：凭据只发给用户填的那个地址，不转给跳转到的别的网站；
//     报错写原因（HTTP 状态、限流、跨域 / 断网、拿到的是网页），只写 shownUrl，不写完整地址（地址参数里可能有没登记的密钥）。
import { shownUrl } from '../sources/records'
import type { LocationAccess } from './locations'

/** 本机凭据：按编号取，请求时加到请求头或地址参数上；凭据本身从不进存档。 */
export interface Credential { headers?: Record<string, string>; query?: Record<string, string> }
export type CredentialLookup = (ref: string) => Promise<Credential | undefined>

export interface NetOptions {
  fetch?: typeof fetch
  credential?: CredentialLookup
  /** 这台设备现在有没有网（测试注入；默认 navigator.onLine）。 */
  online?: () => boolean
}

const looksHtml = (type: string): boolean => /^text\/html|^application\/xhtml\+xml/i.test(type)
const wantsHtml = (url: string): boolean => { try { return /\.x?html?$/i.test(new URL(url).pathname) } catch { return false } }

/** 带上本机凭据后的请求（地址参数 + 请求头）。没有这份凭据 = 访问失败（要凭据）。 */
export async function withCredential(url: string, auth: { ref: string } | undefined, lookup: CredentialLookup | undefined): Promise<{ url: string; headers: Record<string, string> }> {
  if (!auth) return { url, headers: {} }
  const c = lookup ? await lookup(auth.ref) : undefined
  if (!c) throw new Error(`需要本机凭据「${auth.ref}」，这台设备上没有`)
  const u = new URL(url)
  for (const [k, v] of Object.entries(c.query ?? {})) u.searchParams.set(k, v)
  return { url: u.toString(), headers: { ...(c.headers ?? {}) } }
}

/** 按地址取一份字节，失败写清是哪一种。 */
export async function fetchBytes(url: string, opts: { auth?: { ref: string }; signal?: AbortSignal; accept?: 'file' | 'any' } & NetOptions = {}): Promise<Blob> {
  const f = opts.fetch ?? globalThis.fetch.bind(globalThis)
  const online = opts.online ?? (() => typeof navigator === 'undefined' || navigator.onLine !== false)
  const req = await withCredential(url, opts.auth, opts.credential)
  let res: Response
  try {
    res = await f(req.url, { mode: 'cors', credentials: 'omit', redirect: opts.auth ? 'error' : 'follow', headers: req.headers, ...(opts.signal ? { signal: opts.signal } : {}) })
  } catch (error) {
    if (opts.signal?.aborted) throw error
    const said = error instanceof Error ? error.message : String(error)
    if (!online()) throw new Error(`这台设备现在没联网（浏览器原话：${said}）`, { cause: error })
    throw new Error(`连不上「${shownUrl(url)}」，或对方不允许插件跨站读取${opts.auth ? '，或它要跳转到别的地址（带凭据时不跟随跳转）' : ''}（浏览器原话：${said}）`, { cause: error })
  }
  if (res.status === 429) { const after = res.headers.get('retry-after'); throw new Error(`对方限流（HTTP 429）${after ? `，要求 ${after} 之后再试` : ''}`) }
  if (!res.ok) throw new Error(`HTTP ${res.status}${res.statusText ? ` ${res.statusText}` : ''}`)
  const blob = await res.blob()
  // 要的是文件却拿到网页：多半是登录页 / 错误页（HTTP 200 的伪成功），不当原件
  if ((opts.accept ?? 'file') === 'file' && looksHtml(blob.type) && !wantsHtml(url)) throw new Error(`拿到的是网页（${blob.type.split(';')[0]}），不是要的文件：可能要登录，或地址已失效${res.redirected ? '（中途被跳转过）' : ''}`)
  return blob
}

/** 浏览器联网的 LocationAccess（资料库那一半由调用方另外给）。 */
export const browserNet = (opts: NetOptions = {}): Pick<LocationAccess, 'fetchFile'> => ({
  fetchFile: (url, o) => fetchBytes(url, { ...opts, ...(o.auth ? { auth: o.auth } : {}), ...(o.signal ? { signal: o.signal } : {}) }),
})
