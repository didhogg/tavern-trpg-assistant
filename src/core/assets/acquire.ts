// 取素材字节（P8-ASSET-1）：网址 / 资料库候选地址 → 字节。复用 P8-2 的 fetchBytes（断网、对方不允许跨站、拿到网页的提示都在里面）。
//   规矩：
//   ① 公开网址才能存：带密钥 / 临时授权的地址、带账号密码的地址不存成在线素材（设计 §10.11），只提示「保存为本地」；凭据从不进卡、进地图、进日志。
//   ② 候选地址按顺序试，第一个读到字节的算；能不能读字节按实际请求结果判断，不写域名特例；
//   ③ 读不到字节但图能显示（对方不允许跨站读取，但允许 <img> 显示）= 「能用、存不了离线副本」，由 probe 判断，如实告诉调用方。
import { secretLinksIn } from '../map/sources/records'
import { fetchBytes, type NetOptions } from '../map/content/net'
import { sniffFile, type Sniffed } from './registry/sniff'

export type PublicUrl = { ok: true; url: string } | { ok: false; why: string }
/** 这个地址能不能当「在线素材」存（只看写法，不联网）。 */
export function checkPublicUrl(raw: string): PublicUrl {
  const url = raw.trim()
  let u: URL
  try { u = new URL(url) } catch { return { ok: false, why: '这不是一个网址' } }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') return { ok: false, why: '只能用 http 或 https 开头的网址' }
  if (u.username || u.password) return { ok: false, why: '网址里带了账号密码，不能存' }
  if (secretLinksIn(url).length) return { ok: false, why: '这是临时链接，不能存成在线素材；可以点「保存为本地」' }
  return { ok: true, url }
}

export interface Acquired { url: string; bytes: Uint8Array; sniffed: Sniffed; name: string }
export type AcquireResult =
  | { ok: true; got: Acquired }
  /** displayable = 字节读不到，但这个地址的图能显示（只能在线看，存不了离线副本）。 */
  | { ok: false; why: string; displayable: string | null; tried: Array<{ url: string; why: string }> }

export interface AcquireOptions extends NetOptions {
  signal?: AbortSignal
  /** 图能不能显示（浏览器里用 <img> 试；测试里注入）。没给 = 不试。 */
  probe?: (url: string) => Promise<boolean>
  maxBytes?: number
}
const MAX = 64 * 1024 * 1024

export async function acquire(urls: readonly string[], opts: AcquireOptions = {}): Promise<AcquireResult> {
  const tried: Array<{ url: string; why: string }> = []
  const fetchOpts: Parameters<typeof fetchBytes>[1] = { ...opts, accept: 'file' }
  for (const raw of urls) {
    const checked = checkPublicUrl(raw)
    if (!checked.ok) { tried.push({ url: raw, why: checked.why }); continue }
    try {
      const blob = await fetchBytes(checked.url, fetchOpts)
      if (blob.size > (opts.maxBytes ?? MAX)) { tried.push({ url: checked.url, why: '文件太大' }); continue }
      const bytes = new Uint8Array(await blob.arrayBuffer())
      const name = decodeURIComponent(new URL(checked.url).pathname.split('/').pop() ?? '')
      const sniffed = sniffFile(bytes, { name, mime: blob.type })
      if (sniffed.trusted === 'none') { tried.push({ url: checked.url, why: '这个文件打不开，可能已经损坏' }); continue }
      return { ok: true, got: { url: checked.url, bytes, sniffed, name } }
    } catch (e) {
      if (opts.signal?.aborted) throw e
      tried.push({ url: checked.url, why: e instanceof Error ? e.message : String(e) })
    }
  }
  let displayable: string | null = null
  if (opts.probe) for (const t of tried) if (checkPublicUrl(t.url).ok && await opts.probe(t.url)) { displayable = t.url; break }
  return { ok: false, why: tried[0]?.why ?? '没有可用的地址', displayable, tried }
}
