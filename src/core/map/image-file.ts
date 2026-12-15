// 一张图片当底图（P8-F3 数据地基修复：原 import-registry 只剩这一段还有用，其余多格式读取已由 sources/registry 统一登记）。
//   ImageImport = 落地时交给场景写入口的底图（导入放置算出来的，或测试 / 空白图直接放一张图片）。src = 资产库地址；georef = 文件自带的地理配准（SVG 根节点经纬范围）。
import { isImageFile, imageExtension, readImageInfo } from './image-read'
import { svgGeoref, type Georef } from './georef'

export interface ImageImport { kind: 'image'; name: string; width: number; height: number; src: string; bytes: number; type: string; georef?: Georef }

const baseName = (name: string): string => name.replace(/\.[^.]+$/, '') || name

/** 读一张图片（尺寸、SVG 自带配准）并存进资产库；不是图片 = 报错。 */
export async function readImageFile(file: Blob & { name: string }, storeBytes: (bytes: Uint8Array, mime: string) => Promise<string | null>): Promise<ImageImport> {
  if (!isImageFile(file.name, file.type)) throw new Error(`不是图片：${file.name}`)
  const info = await readImageInfo(file, file.name)
  const georef = imageExtension(file.name) === 'svg' || file.type === 'image/svg+xml' ? svgGeoref(await file.slice(0, 8192).text(), info.width, info.height) ?? undefined : undefined
  const src = await storeBytes(new Uint8Array(await file.arrayBuffer()), info.type)
  if (!src) throw new Error(`这个图片类型还不能存：${info.type || file.name}`)
  return { kind: 'image', name: baseName(file.name), width: info.width, height: info.height, src, bytes: info.bytes, type: info.type, ...(georef ? { georef } : {}) }
}
