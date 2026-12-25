// 正文里一张图的地址：网址和 data: 原样；存档图片库的换成本地地址；资料里写的相对路径走库里登记的图片根（和资料阅读器同一个函数），按序试，第一个通的用。
import { officialSourceOf } from '../../../library/sources'
import type { useAppStore } from '../../../stores/app'
import type { useLibViewStore } from '../../../stores/libview'

const ABSOLUTE = /^(https?:|data:image\/|blob:|trpg-asset\/)/
function candidates(app: ReturnType<typeof useAppStore>, lib: ReturnType<typeof useLibViewStore>, src: string): string[] {
  return app.svc().backend.library.images.urls(officialSourceOf(lib.campaignLib?.codeSet ?? 'en').id, { type: 'internal', path: src } as never)
}
/** 不试连通的那一个地址（看大图、存到我的素材用）。 */
export const fullImageSrc = (app: ReturnType<typeof useAppStore>, lib: ReturnType<typeof useLibViewStore>, src: string): string => (ABSOLUTE.test(src) || !src ? src : candidates(app, lib, src)[0] ?? src)
const probe = (url: string): Promise<boolean> => new Promise((resolve) => { const img = new Image(); img.onload = () => resolve(true); img.onerror = () => resolve(false); img.src = url })
export async function noteImageSrc(app: ReturnType<typeof useAppStore>, lib: ReturnType<typeof useLibViewStore>, src: string): Promise<string | null> {
  if (/^(https?:|data:image\/|blob:)/.test(src)) return src
  if (src.startsWith('trpg-asset/')) return app.svc().assets.url(src).catch((e: unknown) => { console.warn('图片读不出来', e); return null })
  for (const u of candidates(app, lib, src)) if (await probe(u)) return u
  return null
}
