// 读图片尺寸（P8-1 导入底图）。整段搬自驾驶员自己的项目 tavern-map `src/layer-image.ts`（readLayerImage / probeWithImageElement / imageExtension / isPlaceholderName），
// 改了两处：① 多认 SVG（P8-1 范围：SVG 只当图片显示）；② 文件没带类型时按扩展名补类型（原写法拼 image/<扩展名>，jpg、svg 会拼错）。
// 没搬的（tavern-map 包类型专用）：normalizeImageName、makeLayerThumbnail、imageRectFor、imageFitLabel、imageSourceLabel、imageAspectNote、
// imageResolutionNote、formatBytes、formatCount、sanitizeRect、validRect。
const IMAGE_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'webp', 'avif', 'gif', 'svg'])
const IMAGE_MIME = /^image\/(png|jpe?g|webp|avif|gif|svg\+xml)$/i
const PLACEHOLDER_PATTERN = /(placeholder|blank|dummy|template|sample|占位)/i

export type ImageInfo = { width: number; height: number; bytes: number; type: string; placeholder: boolean }

export function imageExtension(name: string): string {
  return name.split('.').pop()?.toLowerCase() ?? ''
}

export function isPlaceholderName(name: string): boolean {
  return PLACEHOLDER_PATTERN.test(name)
}

/** 文件名或类型像不像能当底图的图片。 */
export function isImageFile(name: string, type: string): boolean {
  return IMAGE_EXTENSIONS.has(imageExtension(name)) || IMAGE_MIME.test(type)
}

function probeWithImageElement(blob: Blob): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob)
    const image = new Image()
    image.onload = () => {
      const result = { width: image.naturalWidth, height: image.naturalHeight }
      URL.revokeObjectURL(url)
      if (!result.width || !result.height) reject(new Error('图片尺寸为 0'))
      else resolve(result)
    }
    image.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('图片无法解码，可能已损坏或格式不受支持'))
    }
    image.src = url
  })
}

const MIME_OF: Record<string, string> = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', avif: 'image/avif', gif: 'image/gif', svg: 'image/svg+xml' }

export async function readImageInfo(blob: Blob, name: string): Promise<ImageInfo> {
  const extension = imageExtension(name)
  if (!isImageFile(name, blob.type)) throw new Error('请选择 PNG / JPG / WebP / AVIF / GIF / SVG 图片')
  let size: { width: number; height: number }
  if (typeof createImageBitmap === 'function') {
    const bitmap = await createImageBitmap(blob, { imageOrientation: 'from-image' }).catch(() => undefined)
    if (bitmap) {
      size = { width: bitmap.width, height: bitmap.height }
      bitmap.close()
    } else {
      size = await probeWithImageElement(blob)
    }
  } else {
    size = await probeWithImageElement(blob)
  }
  return {
    width: size.width,
    height: size.height,
    bytes: blob.size,
    type: blob.type || MIME_OF[extension] || '',
    placeholder: isPlaceholderName(name),
  }
}
