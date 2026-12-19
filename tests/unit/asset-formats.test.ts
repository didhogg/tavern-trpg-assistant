// 格式登记与内容认法（P8-ASSET-1 步骤 3）：登记表读官方 Foundry；内容为主、扩展名为辅；单色 SVG 判不了就当不是。
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
// @ts-expect-error 生成脚本是 .mjs，没有类型声明
import { extractFileFormats, renderFileFormats } from '../../tools/lib/foundry-file-formats.mjs'
import { extensionOfMime, formatByExtension } from '../../src/core/assets/registry/formats'
import { sniffFile, svgMonochrome } from '../../src/core/assets/registry/sniff'

const bytes = (...parts: Array<string | number[]>): Uint8Array => new Uint8Array(parts.flatMap((p) => (typeof p === 'string' ? [...p].map((c) => c.charCodeAt(0)) : p)))
const text = (s: string): Uint8Array => new TextEncoder().encode(s)

describe('登记表读官方，不手抄', () => {
  it('生成的文件和现在的 foundry.mjs 一致（官方升级后没重新生成会在这里报错）', () => {
    const source = readFileSync('vendor/foundry/scripts/foundry.mjs', 'utf8')
    const generated = readFileSync('src/core/assets/registry/foundry-file-formats.ts', 'utf8')
    expect(renderFileFormats(extractFileFormats(source))).toBe(generated)
  })
  it('扩展名 → 格式；mime → 扩展名（图片表地址用）', () => {
    expect(formatByExtension('.SVG')).toMatchObject({ format: 'image', mime: 'image/svg+xml' })
    expect(formatByExtension('mp3')).toMatchObject({ format: 'audio' })
    expect(formatByExtension('pdf')).toMatchObject({ format: 'document' })
    expect(formatByExtension('glb')).toMatchObject({ format: 'model3d' })
    expect(formatByExtension('zzz')).toBeNull()
    expect(extensionOfMime('image/jpeg')).toBe('jpg')
    expect(extensionOfMime('audio/mpeg')).toBe('mp3')
  })
})

describe('按内容认', () => {
  it('图片：png / jpeg / gif / webp / avif / bmp；动图：多帧 gif、APNG、动态 WebP', () => {
    expect(sniffFile(bytes([0x89], 'PNG\r\n', [0x1a, 0x0a], [0, 0, 0, 13], 'IHDR', new Array(13).fill(0), [0, 0, 0, 0], 'IEND'))).toMatchObject({ format: 'image', mime: 'image/png', ext: 'png', trusted: 'content' })
    const apng = bytes([0x89], 'PNG\r\n', [0x1a, 0x0a], [0, 0, 0, 13], 'IHDR', new Array(13).fill(0), [0, 0, 0, 0], [0, 0, 0, 8], 'acTL', new Array(8).fill(0), [0, 0, 0, 0], 'IDAT')
    expect(sniffFile(apng).format).toBe('animated')
    expect(sniffFile(bytes([0xff, 0xd8, 0xff, 0xe0, 0, 0]))).toMatchObject({ format: 'image', mime: 'image/jpeg', ext: 'jpg' })
    expect(sniffFile(bytes('GIF89a', new Array(7).fill(0), [0x21, 0xf9, 4, 0, 0, 0, 0, 0, 0x2c])).format).toBe('image')
    expect(sniffFile(bytes('GIF89a', new Array(7).fill(0), [0x21, 0xf9, 4, 0, 0, 0, 0, 0, 0x2c, 0x21, 0xf9, 4, 0, 0, 0, 0, 0, 0x2c])).format).toBe('animated')
    expect(sniffFile(bytes('RIFF', [0, 0, 0, 0], 'WEBPVP8X', [0, 0, 0, 0, 0x02, 0, 0, 0])).format).toBe('animated')
    expect(sniffFile(bytes('RIFF', [0, 0, 0, 0], 'WEBPVP8 ', [0, 0, 0, 0, 0, 0, 0, 0])).format).toBe('image')
    expect(sniffFile(bytes([0, 0, 0, 0x1c], 'ftypavif', [0, 0, 0, 0])).mime).toBe('image/avif')
    expect(sniffFile(bytes('BM', new Array(20).fill(0))).mime).toBe('image/bmp')
  })
  it('视频、音频、文档、3D；webm 声明是音频就按音频', () => {
    expect(sniffFile(bytes([0, 0, 0, 0x18], 'ftypmp42', [0, 0, 0, 0]))).toMatchObject({ format: 'video', mime: 'video/mp4' })
    expect(sniffFile(bytes([0x1a, 0x45, 0xdf, 0xa3, 0, 0]))).toMatchObject({ format: 'video', mime: 'video/webm' })
    expect(sniffFile(bytes([0x1a, 0x45, 0xdf, 0xa3, 0, 0]), { mime: 'audio/webm' }).format).toBe('audio')
    expect(sniffFile(bytes('ID3', [3, 0, 0, 0])).format).toBe('audio')
    expect(sniffFile(bytes('%PDF-1.7\n')).format).toBe('document')
    expect(sniffFile(bytes('glTF', [2, 0, 0, 0])).format).toBe('model3d')
  })
  it('内容和扩展名对不上时以内容为准并标明；认不出内容才退到扩展名（标明只是猜的）；都认不出 = 不认', () => {
    const wrong = sniffFile(bytes([0xff, 0xd8, 0xff, 0xe0, 0, 0]), { name: 'a.png' })
    expect(wrong).toMatchObject({ mime: 'image/jpeg', mismatch: true, trusted: 'content' })
    expect(sniffFile(text('# 笔记\n正文'), { name: '说明.md' })).toMatchObject({ format: 'document', trusted: 'extension', mime: 'text/markdown', ext: 'md' })
    expect(sniffFile(bytes([1, 2, 3]), { name: 'x.xyz' })).toMatchObject({ format: 'unknown', trusted: 'none' })
  })
})

describe('单色 SVG（跟随配色用）：判不了就当不是', () => {
  const wrap = (inner: string, attrs = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"${attrs}>${inner}</svg>`
  it('Phosphor 式（根上 fill=currentColor）、描边图标（fill=none stroke=currentColor）、单一颜色都算', () => {
    expect(svgMonochrome(wrap('<path d="M0 0h8v8z"/>', ' fill="currentColor"'))).toBe(true)
    expect(svgMonochrome(wrap('<path d="M0 0h8" fill="none" stroke="currentColor" stroke-width="2"/>'))).toBe(true)
    expect(svgMonochrome(wrap('<path d="M0 0"/><circle cx="1" cy="1" r="1"/>'))).toBe(true) // 都没写 fill = 都是默认黑
    expect(svgMonochrome(wrap('<path d="M0 0" fill="#112233"/><rect width="2" height="2" style="fill:#112233"/>'))).toBe(true)
  })
  it('两种颜色、渐变、嵌图、样式表、没有形状、默认黑混着别的颜色，都不算', () => {
    expect(svgMonochrome(wrap('<path d="M0 0" fill="#f00"/><path d="M1 1" fill="#00f"/>'))).toBe(false)
    expect(svgMonochrome(wrap('<path d="M0 0" fill="#f00"/><path d="M1 1"/>'))).toBe(false)
    expect(svgMonochrome(wrap('<defs><linearGradient id="g"/></defs><path d="M0 0" fill="url(#g)"/>'))).toBe(false)
    expect(svgMonochrome(wrap('<image href="data:image/png;base64,AAAA"/>'))).toBe(false)
    expect(svgMonochrome(wrap('<style>.a{fill:red}</style><path class="a" d="M0 0"/>'))).toBe(false)
    expect(svgMonochrome(wrap(''))).toBe(false)
  })
  it('SVG 按内容认（没扩展名也行），带 monochrome 结论；别的格式没有这一项', () => {
    const s = sniffFile(text(wrap('<path d="M0 0" fill="currentColor"/>')), { name: 'x' })
    expect(s).toMatchObject({ mime: 'image/svg+xml', format: 'image', ext: 'svg', trusted: 'content', monochrome: true })
    expect(sniffFile(bytes([0xff, 0xd8, 0xff, 0xe0, 0, 0])).monochrome).toBeUndefined()
  })
})

describe('导入存档 / 地图包时的内容检查认素材库的格式', () => {
  it('SVG、AVIF、视频能过（以前只认 png / jpeg / webp / gif，导出带 SVG 图标的地图包会导不进来）；认不出的、过大的不收', async () => {
    const { assertImage, blobMimeOf, MAX_IMAGE_BYTES } = await import('../../src/core/files/images')
    expect(assertImage('a', text('<svg xmlns="http://www.w3.org/2000/svg"><path d="M0 0"/></svg>'))).toBe('image/svg+xml')
    expect(assertImage('b', bytes([0, 0, 0, 0x1c], 'ftypavif', [0, 0, 0, 0]))).toBe('image/avif')
    expect(assertImage('c', bytes([0, 0, 0, 0x18], 'ftypmp42', [0, 0, 0, 0]))).toBe('video/mp4')
    expect(assertImage('d', bytes([0x89], 'PNG\r\n', [0x1a, 0x0a, 0, 0]))).toBe('image/png')
    expect(() => assertImage('e', bytes([1, 2, 3, 4, 5, 6]))).toThrow(/不合法/)
    expect(() => assertImage('f', new Uint8Array(MAX_IMAGE_BYTES + 1).fill(1).map((_, i) => (i < 4 ? [0xff, 0xd8, 0xff, 0xe0][i]! : 0)))).toThrow(/过大/)
    expect(blobMimeOf(text('<svg xmlns="http://www.w3.org/2000/svg"><path d="M0 0"/></svg>'))).toBe('image/svg+xml')
    expect(blobMimeOf(bytes([1, 2, 3]))).toBe('application/octet-stream')
  })
})
