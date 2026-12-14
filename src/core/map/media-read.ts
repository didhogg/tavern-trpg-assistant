// 底图补齐（P8-F B5）：PDF 地图页（pdfjs-dist，Apache-2.0，legacy 版照顾 WebKit）、视频地图（atlas-vtt 做法：视频原件按字节存，只量尺寸）。
//   PDF：每页画成一张 PNG（按 pdf.js 阅读器 200% 的清晰度，最长边不超过浏览器画布上限），之后和普通图片一样（多页 = 一组图片，按名字拼楼层）。
//   pdf.js 的后台线程文件构建时拷到 dist（vite.config.ts pdf-worker），按地址加载，不往宿主页面挂全局。
//   视频：WebM / MP4 / M4V（atlas videoMapFiles 同一组），尺寸用 <video> 读元数据。

/** atlas-vtt videoMapFiles.ts VIDEO_MAP_EXTENSIONS 原样。 */
export const VIDEO_EXTENSIONS = ['webm', 'mp4', 'm4v'] as const
/** atlas-vtt videoMimeType 原样。 */
export const videoMimeType = (name: string): string => (/\.webm$/i.test(name) ? 'video/webm' : 'video/mp4')
export const isVideoName = (name: string): boolean => (VIDEO_EXTENSIONS as readonly string[]).includes(name.split('.').pop()?.toLowerCase() ?? '')

/** 视频的宽高（读元数据，不播放）。 */
export function videoSize(file: Blob): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const v = document.createElement('video')
    v.muted = true
    v.preload = 'metadata'
    const done = () => { URL.revokeObjectURL(url); v.removeAttribute('src'); v.load() }
    v.onloadedmetadata = () => { const s = { width: v.videoWidth, height: v.videoHeight }; done(); if (s.width && s.height) resolve(s); else reject(new Error('视频没有画面尺寸')) }
    v.onerror = () => { done(); reject(new Error('这个视频在这里放不了（要 WebM VP8/VP9 或 MP4 H.264）')) }
    v.src = url
  })
}

/** 浏览器画布单边上限（WebKit 最严）。 */
const CANVAS_MAX = 16384
/** pdf.js 阅读器 200% = CSS 像素（96/72）× 2。 */
const PDF_SCALE = (96 / 72) * 2

/** pdf.js 后台线程文件（构建时拷到 dist，和本段代码同一个文件夹）。 */
const PDF_WORKER = './pdf.worker.min.mjs'

/** PDF 每页 → 一张 PNG 文件（文件名 = 原名，多页加「_p页码」）。 */
export async function pdfPages(file: File): Promise<File[]> {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs')
  // 地址写成变量：字面量的 new URL(…, import.meta.url) 会被 vite 当成源码旁的文件去打包
  if (!pdfjs.GlobalWorkerOptions.workerSrc) pdfjs.GlobalWorkerOptions.workerSrc = new URL(PDF_WORKER, import.meta.url).href
  const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) })
  const doc = await task.promise
  const stem = file.name.replace(/\.pdf$/i, '')
  const out: File[] = []
  try {
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i)
      const base = page.getViewport({ scale: 1 })
      const scale = Math.min(PDF_SCALE, CANVAS_MAX / Math.max(base.width, base.height))
      const viewport = page.getViewport({ scale })
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(viewport.width)
      canvas.height = Math.round(viewport.height)
      await page.render({ canvas, viewport }).promise
      const blob = await new Promise<Blob>((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error(`第 ${i} 页画不出来`))), 'image/png'))
      out.push(new File([blob], `${stem}${doc.numPages > 1 ? `_p${i}` : ''}.png`, { type: 'image/png' }))
      page.cleanup()
    }
  } finally { await task.destroy() }
  return out
}
