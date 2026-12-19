// 文件内容认法（设计 §9.3.2「格式按文件内容识别，与扩展名不符时以内容为准」）。
//   一行一种文件头；加一种格式 = 加一行。认不出内容时才退到扩展名，并标明「只是按扩展名猜的」（trusted: 'extension'）。
//   单色 SVG（给地图图标「跟随配色」用）也在这里判：只用一种颜色（或 currentColor）；判不了就当不是单色（设计 §10.14 缺口 3）。
import { extensionOfMime, formatByExtension, type FormatId } from './formats'

export interface Sniffed {
  format: FormatId
  mime: string
  /** 存进图片表时用的扩展名。 */
  ext: string
  /** content = 文件头认出来的；extension = 只是按扩展名猜的；none = 都认不出。 */
  trusted: 'content' | 'extension' | 'none'
  /** 内容和扩展名 / 声明的类型对不上（以内容为准）。 */
  mismatch: boolean
  /** 只有 SVG 有：只用一种颜色（含 currentColor）。其他格式没有这一项。 */
  monochrome?: boolean
}

const ascii = (b: Uint8Array, from: number, to: number): string => String.fromCharCode(...b.subarray(from, Math.min(to, b.length)))
const at = (b: Uint8Array, i: number): number => b[i] ?? -1

interface Signature { mime: string; test: (b: Uint8Array) => boolean; format?: (b: Uint8Array) => FormatId }
/** 文件头登记（顺序有意义：先具体后宽松）。 */
const SIGNATURES: readonly Signature[] = [
  { mime: 'image/png', test: (b) => at(b, 0) === 0x89 && ascii(b, 1, 4) === 'PNG', format: (b) => (hasChunk(b, 'acTL') ? 'animated' : 'image') },
  { mime: 'image/jpeg', test: (b) => at(b, 0) === 0xff && at(b, 1) === 0xd8 && at(b, 2) === 0xff },
  { mime: 'image/gif', test: (b) => /^GIF8[79]a$/.test(ascii(b, 0, 6)), format: (b) => (gifFrames(b) > 1 ? 'animated' : 'image') },
  { mime: 'image/webp', test: (b) => ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 12) === 'WEBP', format: (b) => (ascii(b, 12, 16) === 'VP8X' && (at(b, 20) & 0x02) !== 0 ? 'animated' : 'image') },
  { mime: 'image/avif', test: (b) => ascii(b, 4, 8) === 'ftyp' && /^avi[fs]/.test(ascii(b, 8, 12)) },
  { mime: 'image/bmp', test: (b) => ascii(b, 0, 2) === 'BM' && b.length > 14 },
  { mime: 'image/tiff', test: (b) => ['II*\0', 'MM\0*'].includes(ascii(b, 0, 4)) },
  { mime: 'video/mp4', test: (b) => ascii(b, 4, 8) === 'ftyp' && !/^avi[fs]/.test(ascii(b, 8, 12)) },
  { mime: 'video/webm', test: (b) => at(b, 0) === 0x1a && at(b, 1) === 0x45 && at(b, 2) === 0xdf && at(b, 3) === 0xa3 },
  { mime: 'audio/ogg', test: (b) => ascii(b, 0, 4) === 'OggS' },
  { mime: 'audio/flac', test: (b) => ascii(b, 0, 4) === 'fLaC' },
  { mime: 'audio/wav', test: (b) => ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 12) === 'WAVE' },
  { mime: 'audio/mpeg', test: (b) => ascii(b, 0, 3) === 'ID3' || (at(b, 0) === 0xff && (at(b, 1) & 0xe0) === 0xe0) },
  { mime: 'application/pdf', test: (b) => ascii(b, 0, 5) === '%PDF-' },
  { mime: 'model/gltf-binary', test: (b) => ascii(b, 0, 4) === 'glTF' },
]
const FORMAT_OF_MIME = (mime: string): FormatId => (mime.startsWith('image/') ? 'image' : mime.startsWith('video/') ? 'video' : mime.startsWith('audio/') ? 'audio' : mime === 'application/pdf' ? 'document' : mime.startsWith('model/') ? 'model3d' : 'unknown')

/** PNG 里有没有某种块（APNG 动画控制块 acTL）。 */
function hasChunk(b: Uint8Array, type: string): boolean {
  for (let i = 8; i + 8 <= b.length;) {
    const len = ((at(b, i) << 24) | (at(b, i + 1) << 16) | (at(b, i + 2) << 8) | at(b, i + 3)) >>> 0
    const t = ascii(b, i + 4, i + 8)
    if (t === type) return true
    if (t === 'IDAT' || t === 'IEND') return false
    i += 12 + len
  }
  return false
}
/** GIF 帧数：数图像描述符之前的图形控制块（0x21 0xF9）；简化计数，够区分单帧和多帧。 */
function gifFrames(b: Uint8Array): number {
  let n = 0
  for (let i = 13; i + 1 < b.length; i++) if (b[i] === 0x21 && b[i + 1] === 0xf9) { n++; if (n > 1) return n }
  return n
}

const SVG_HEAD = /^\s*(?:<\?xml[^>]*>\s*)?(?:<!--[\s\S]*?-->\s*)*(?:<!DOCTYPE[^>]*>\s*)?<svg[\s>]/i
const textOf = (b: Uint8Array): string => new TextDecoder('utf-8', { fatal: false }).decode(b.subarray(0, Math.min(b.length, 256 * 1024)))

/** SVG 是不是只用一种颜色：按绘制元素逐个看 fill / stroke（属性和 style），currentColor 算一种颜色；有渐变、图片、样式表、脚本一律「不是」。 */
export function svgMonochrome(svg: string): boolean {
  if (/<(?:style|script|image|foreignObject|linearGradient|radialGradient|pattern|filter|mask)\b|url\(/i.test(svg)) return false
  const root = /<svg\b([^>]*)>/i.exec(svg)?.[1] ?? ''
  const prop = (attrs: string, name: string): string | undefined => {
    const direct = new RegExp(`(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i').exec(attrs)
    if (direct) return (direct[1] ?? direct[2] ?? '').trim()
    const style = /(?:^|\s)style\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(attrs)
    const css = style ? (style[1] ?? style[2] ?? '') : ''
    return new RegExp(`(?:^|;)\\s*${name}\\s*:\\s*([^;]+)`, 'i').exec(css)?.[1]?.trim()
  }
  const norm = (v: string): string => v.toLowerCase().replace(/\s+/g, '')
  const rootFill = prop(root, 'fill'), rootStroke = prop(root, 'stroke')
  const colors = new Set<string>()
  const shapes = svg.match(/<(?:path|circle|rect|ellipse|polygon|polyline|line|text|use)\b[^>]*>/gi) ?? []
  if (!shapes.length) return false
  for (const tag of shapes) {
    const attrs = tag.replace(/^<\w+/, '')
    const fill = prop(attrs, 'fill') ?? rootFill ?? 'black' // 没写 fill 的形状按官方默认涂黑
    const stroke = prop(attrs, 'stroke') ?? rootStroke
    if (!/^(none|transparent)$/i.test(fill)) colors.add(norm(fill))
    if (stroke && !/^(none|transparent)$/i.test(stroke)) colors.add(norm(stroke))
  }
  return colors.size === 1
}

/** 认一个文件：内容为主，扩展名 / 声明的类型只作候选和对照。 */
export function sniffFile(bytes: Uint8Array, hint: { name?: string; mime?: string } = {}): Sniffed {
  const extOfName = /\.([a-z0-9]+)$/i.exec(hint.name ?? '')?.[1]?.toLowerCase()
  const byExt = extOfName ? formatByExtension(extOfName) : null
  const sig = SIGNATURES.find((s) => s.test(bytes))
  let mime: string | undefined, format: FormatId | undefined, trusted: Sniffed['trusted'] = 'content'
  if (sig) {
    mime = sig.mime
    // ogg / webm 在视频和音频里同名：声明的类型是音频就按音频
    if (hint.mime?.startsWith('audio/') && (mime === 'video/webm' || mime === 'audio/ogg')) mime = hint.mime
    format = sig.format ? sig.format(bytes) : FORMAT_OF_MIME(mime)
  } else if (SVG_HEAD.test(textOf(bytes))) {
    mime = 'image/svg+xml'; format = 'image'
  } else if (byExt) { mime = byExt.mime; format = byExt.format; trusted = 'extension' }
  else return { format: 'unknown', mime: hint.mime || 'application/octet-stream', ext: extOfName ?? 'bin', trusted: 'none', mismatch: false }
  const ext = extensionOfMime(mime) ?? extOfName ?? 'bin'
  const expected = byExt?.mime
  const mismatch = trusted === 'content' && !!expected && expected !== mime && !(expected === 'video/webm' && mime === 'audio/webm')
  return { format, mime, ext, trusted, mismatch, ...(mime === 'image/svg+xml' ? { monochrome: svgMonochrome(textOf(bytes)) } : {}) }
}
