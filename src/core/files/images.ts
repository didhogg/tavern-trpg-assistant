import { TrpgError } from '../errors'
import { sniffFile } from '../assets/registry/sniff'

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024
/** 素材库收的别的格式（SVG、动图、视频……，P8-ASSET-1）单个文件上限；png / jpeg / webp / gif 照旧 10MB。 */
export const MAX_ASSET_BYTES = 64 * 1024 * 1024

const SIGNATURES: Array<{ mime: string; test: (b: Uint8Array) => boolean }> = [
  { mime: 'image/png', test: (b) => b.length >= 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 },
  { mime: 'image/jpeg', test: (b) => b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { mime: 'image/gif', test: (b) => b.length >= 6 && String.fromCharCode(...b.slice(0, 6)).match(/^GIF8[79]a$/) !== null },
  { mime: 'image/webp', test: (b) => b.length >= 12 && String.fromCharCode(...b.slice(0, 4)) === 'RIFF' && String.fromCharCode(...b.slice(8, 12)) === 'WEBP' },
]

/** 按文件头判定图片类型；不是 png / jpeg / webp / gif 时返回 undefined。 */
export function sniffImageMime(bytes: Uint8Array): string | undefined {
  return SIGNATURES.find((s) => s.test(bytes))?.mime
}

/**
 * 导入存档 / 地图包时检查文件内容：认得的格式才收（按内容认，不看扩展名）。
 * 老的四种图片格式照旧 10MB 上限；素材库另外收的格式（SVG、AVIF、视频、音频、PDF、3D……，registry/sniff.ts）上限见 MAX_ASSET_BYTES。
 * 交回内容认出的 mime。
 */
export function assertImage(name: string, bytes: Uint8Array): string {
  const legacy = sniffImageMime(bytes)
  if (legacy) {
    if (bytes.length > MAX_IMAGE_BYTES) throw new TrpgError('E_BAD_CONTENT', `文件内容损坏：图片「${name}」过大`)
    return legacy
  }
  const s = sniffFile(bytes)
  if (s.trusted !== 'content') throw new TrpgError('E_BAD_CONTENT', `文件内容损坏：图片「${name}」不合法`)
  if (bytes.length > MAX_ASSET_BYTES) throw new TrpgError('E_BAD_CONTENT', `文件内容损坏：素材「${name}」过大`)
  return s.mime
}

/** 放进图片表时记的 mime：按内容认（素材库的格式都认），认不出 = 通用二进制（地图原件等）。 */
export function blobMimeOf(bytes: Uint8Array): string {
  const s = sniffFile(bytes)
  return s.trusted === 'content' ? s.mime : 'application/octet-stream'
}
