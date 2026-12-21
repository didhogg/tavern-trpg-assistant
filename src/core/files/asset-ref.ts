// 存档里的图片引用（P7-6）：人物头像等图片本身放用户库的图片表（blobs，按 sha256 存一份），数据里只留一行地址
//   trpg-asset/<sha256>.<扩展名>
// 为什么是这种地址：人物数据会交给结算小窗里的 Foundry，它的图片字段（FilePathField）只认「以图片扩展名结尾」的字符串；
// 导出存档时按这行地址把图片一起打包（assets.ts collectAssetHashes），界面显示时按它从图片表取出（asset-urls.ts）。
// 以前头像整张以 data:image 文字塞进人物数据（头像 / 代币图 / 原图三份，每步撤销再复制一份），存档动辄几十 MB。
import { sha256 } from '@noble/hashes/sha2.js'
import { bytesToHex } from '@noble/hashes/utils.js'
import type { BlobRecord } from '../db'

export const ASSET_PREFIX = 'trpg-asset/'
const PATH = /^trpg-asset\/([0-9a-f]{64})\.[a-z0-9]+$/
const DATA = /^data:(image\/[a-z0-9.+-]+);base64,/i
/** 图片类型 → 扩展名（Foundry 的图片扩展名表里都有）；没登记的类型不换出，原样留着。 */
const EXTENSIONS: Record<string, string> = {
  'image/webp': 'webp', 'image/png': 'png', 'image/jpeg': 'jpg', 'image/gif': 'gif', 'image/avif': 'avif', 'image/bmp': 'bmp', 'image/svg+xml': 'svg',
  // 地图原件（P8-F 执行文档 §3：作者组织文件 / 视频地图存原件）：视频走 Foundry 的视频扩展名；QGIS 工程用 QGIS 自己的扩展名
  'video/webm': 'webm', 'video/mp4': 'mp4', 'application/x-qgis-project': 'qgs', 'application/x-qgis-project-zip': 'qgz',
}

/**
 * 一段较长的文字里写着的图片表地址（笔记正文里的 {@link 地契.pdf|trpg:file/<哈希>.pdf} 这类行内标签：地址不是整串）。
 * 认两种写法：trpg-asset/<哈希>.<扩展名>（含被编码成 trpg-asset%2F… 的）、trpg:file/<哈希>.<扩展名>。交回哈希（可能多个）。
 */
export function assetHashesInText(text: string): string[] {
  if (!text.includes('trpg-asset') && !text.includes('trpg:file/')) return []
  const out: string[] = []
  for (const m of text.matchAll(/(?:trpg-asset(?:\/|%2F)|trpg:file\/)([0-9a-f]{64})\.[a-z0-9]+/gi)) out.push(m[1]!.toLowerCase())
  return out
}

/** 这行字是图片表地址就交回图片编号（sha256），否则 null。 */
export function assetHashOf(value: unknown): string | null {
  return typeof value === 'string' ? PATH.exec(value)?.[1] ?? null : null
}

// ───────── 包内文件的运行时地址（P8-5A）：KMZ 等原件包里的某个文件。只在画图 / 缩略图时用，不存档；
//   用户把它用到自己的点上时，提取这个文件的原始字节存成上面的 trpg-asset 哈希文件（不转码，同内容只存一份）。
const PACK_MARK = '#pack:'
export const packSrc = (asset: string, path: string): string => `${asset}${PACK_MARK}${path}`
export function parsePackSrc(src: unknown): { asset: string; path: string } | null {
  if (typeof src !== 'string') return null
  const i = src.indexOf(PACK_MARK)
  return i > 0 && PATH.test(src.slice(0, i)) ? { asset: src.slice(0, i), path: src.slice(i + PACK_MARK.length) } : null
}

export const isDataImage = (value: unknown): value is string => typeof value === 'string' && value.length > 32 && value.startsWith('data:image/')

/** data:image 文字 → 图片表的一行 + 地址；不是 base64 图片或类型没登记 = null。 */
export function assetFromDataUrl(url: string, now: number): { path: string; record: BlobRecord } | null {
  const head = DATA.exec(url)
  if (!head) return null
  const mime = head[1].toLowerCase()
  if (!EXTENSIONS[mime]) return null
  let bytes: Uint8Array
  try {
    const raw = atob(url.slice(head[0].length))
    bytes = new Uint8Array(raw.length)
    for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i)
  } catch { return null }
  return assetFromBytes(bytes, mime, now)
}

/** 图片字节 → 图片表的一行 + 地址（P8-1 导入底图：文件直接按字节存，不先转 data:image）；类型没登记 = null。 */
export function assetFromBytes(bytes: Uint8Array, mime: string, now: number): { path: string; record: BlobRecord } | null {
  const type = mime.toLowerCase()
  const ext = EXTENSIONS[type]
  if (!ext) return null
  const hash = bytesToHex(sha256(bytes))
  return { path: `${ASSET_PREFIX}${hash}.${ext}`, record: { hash, bytes, mime: type, size: bytes.length, createdAt: now } }
}

/** 原件（P8-F F1）：任何文件都按哈希原样收；地址的扩展名照原文件名（认不出 = bin），类型照登记表，认不出 = 通用二进制。 */
export function originalAssetPath(hash: string, name: string): string {
  const ext = /\.([a-z0-9]+)$/i.exec(name)?.[1]?.toLowerCase() ?? 'bin'
  return `${ASSET_PREFIX}${hash}.${ext}`
}
export function originalMime(name: string, given?: string): string {
  if (given && given !== 'application/octet-stream') return given.toLowerCase()
  const ext = /\.([a-z0-9]+)$/i.exec(name)?.[1]?.toLowerCase()
  return Object.entries(EXTENSIONS).find(([, e]) => e === ext)?.[0] ?? 'application/octet-stream'
}

/**
 * 把一份数据里所有 data:image 文字换成图片表地址（同步，可在 IndexedDB 事务里用）。没变的部分原样交回（不复制）；
 * 同一张图出现多次只解码一次。records = 要写进图片表的行（按编号去重）。
 */
export function externalizeImages<T>(value: T, now: number): { value: T; changed: boolean; records: BlobRecord[] } {
  const seen = new Map<string, string | null>()
  const records = new Map<string, BlobRecord>()
  const swap = (s: string): string => {
    let path = seen.get(s)
    if (path === undefined) {
      const got = assetFromDataUrl(s, now)
      path = got?.path ?? null
      if (got) records.set(got.record.hash, got.record)
      seen.set(s, path)
    }
    return path ?? s
  }
  const walk = (node: unknown): unknown => {
    if (isDataImage(node)) return swap(node)
    if (Array.isArray(node)) {
      let out: unknown[] | null = null
      for (let i = 0; i < node.length; i++) {
        const next = walk(node[i])
        if (next !== node[i]) { out ??= node.slice(); out[i] = next }
      }
      return out ?? node
    }
    if (node && typeof node === 'object') {
      let out: Record<string, unknown> | null = null
      for (const [key, item] of Object.entries(node)) {
        const next = walk(item)
        if (next !== item) { out ??= { ...(node as Record<string, unknown>) }; out[key] = next }
      }
      return out ?? node
    }
    return node
  }
  const next = walk(value) as T
  return { value: next, changed: next !== value, records: [...records.values()] }
}
