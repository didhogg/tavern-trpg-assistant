// 格式登记表（设计 §9.3.2，P8-ASSET-1）：素材是什么文件。加一行 = 多认一种格式，界面不改。
//   扩展名和 mime 不手抄：读 foundry-file-formats.ts（由官方 foundry.mjs 生成，见 tools/build-file-formats.mjs）。
//   「动图」是图片的一种内容情况（GIF 多帧、APNG、动态 WebP），只有看内容才知道，所以它的 foundry 类别为空，由 sniff 判定。
//   「自动预览上限」写在这里（字节）：超过的不自动加载预览，显示「文件较大，点一下才预览」。
import { FOUNDRY_FILE_EXTENSIONS, type FoundryFileCategory } from './foundry-file-formats'

export type FormatId = 'image' | 'animated' | 'video' | 'audio' | 'document' | 'model3d' | 'unknown'
export type PreviewKind = 'image' | 'video' | 'audio' | 'text' | 'icon'

export interface FormatDef {
  id: FormatId
  label: string
  /** 扩展名从 Foundry 的哪几个类别读（空 = 不按扩展名认）。 */
  foundry: readonly FoundryFileCategory[]
  preview: PreviewKind
  /** 自动预览上限（字节）；0 = 不自动预览（点了才加载）。 */
  autoPreviewLimit: number
}

const MB = 1024 * 1024
export const FORMATS: readonly FormatDef[] = [
  { id: 'image', label: '图片', foundry: ['IMAGE'], preview: 'image', autoPreviewLimit: 12 * MB },
  { id: 'animated', label: '动图', foundry: [], preview: 'image', autoPreviewLimit: 6 * MB },
  { id: 'video', label: '视频', foundry: ['VIDEO'], preview: 'video', autoPreviewLimit: 24 * MB },
  { id: 'audio', label: '音频', foundry: ['AUDIO'], preview: 'audio', autoPreviewLimit: 0 },
  { id: 'document', label: '文档', foundry: ['TEXT'], preview: 'text', autoPreviewLimit: 1 * MB },
  { id: 'model3d', label: '3D', foundry: ['GRAPHICS'], preview: 'icon', autoPreviewLimit: 0 },
  { id: 'unknown', label: '未知格式', foundry: [], preview: 'icon', autoPreviewLimit: 0 },
]

export const formatOf = (id: string): FormatDef => FORMATS.find((f) => f.id === id) ?? FORMATS[FORMATS.length - 1]!

/** 扩展名 → 格式（扩展名只是候选，最终以 sniff 看内容为准）。webm 视频和音频同名：先按视频算，内容 / 声明的类型能分出音频。 */
export function formatByExtension(ext: string): { format: FormatId; mime: string } | null {
  const e = ext.toLowerCase().replace(/^\./, '')
  for (const f of FORMATS) for (const cat of f.foundry) {
    const mime = (FOUNDRY_FILE_EXTENSIONS[cat] as Record<string, string>)[e]
    if (mime) return { format: f.id, mime }
  }
  return null
}

/** mime → 常用扩展名（图片表地址用）：优先 Foundry 表里排在前面的，jpeg 用 jpg。 */
export function extensionOfMime(mime: string): string | null {
  const m = mime.toLowerCase()
  const hits: string[] = []
  for (const cat of Object.keys(FOUNDRY_FILE_EXTENSIONS) as FoundryFileCategory[]) for (const [ext, mm] of Object.entries(FOUNDRY_FILE_EXTENSIONS[cat])) if (mm === m && !hits.includes(ext)) hits.push(ext)
  if (!hits.length) return null
  return hits.includes('jpg') ? 'jpg' : hits.find((x) => x !== 'm4v' && x !== 'mid') ?? hits[0]!
}
