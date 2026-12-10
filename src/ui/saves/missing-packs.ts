// 缺包清单的共用部分（P7-7 ⑤）：读档确认页、存档页「⚠ 缺 N 个包」、人物列表 / 人物详情的补包窗都用这一份。
// 只拼名字和调下载入口；缺什么由后端（读档前检查 / suggestDownloads）给。
import type { KernelLoadPlan } from '../../core/saves/kernel'
import type { Services } from '../../core/services'
import { getSource } from '../../library/sources'
import { downloadOfficialBook, installBrewSources, reportLibError } from '../libview/deps-flow'

export type PackItem = KernelLoadPlan['download'][number]
type Toast = { success: (m: string) => void; error: (m: string) => void }

/** 一项的身份（勾选记录用）。 */
export const packKey = (d: PackItem): string => `${d.set}|${d.book?.id ?? ''}|${(d.sources ?? []).join(',')}|${d.via ?? ''}`
/** 能不能下：自制查不出来源的只提示。 */
export const packDownloadable = (d: PackItem): boolean => d.kind === 'official' || !!d.sources?.length

/** 按书、按包补装（P5 T6）：官方给出书就只下这本；自制按缺的来源补装（作者自动带依赖）。 */
export function packLabel(d: PackItem): string {
  if (d.kind === 'official') return d.book ? `《${d.book.name}》${d.book.kind === 'adventure' ? '（冒险）' : ''}` : `${getSource(d.set).codeSet === 'en' ? '英文' : '中文'}官方资料（查不出在哪本书，只能整套下载）`
  if (d.via) return `依赖包 ${(d.sources ?? []).join('、')}（「${d.via.replace(/\.json$/, '')}」缺了它读不出）`
  return d.sources?.length ? `自制包（来源 ${d.sources.join('、')}）` : '自制包（查不出来源）'
}

/** 开始下载选中的包：都在后台，进度在【库】标志；开始就失败（没网等）出横幅带【重试】。 */
export function downloadPacks(s: Services, items: PackItem[], toast: Toast): void {
  for (const d of items.filter(packDownloadable)) {
    if (d.kind === 'official') {
      if (d.book) void downloadOfficialBook(s, { set: d.set, id: d.book.id, name: d.book.name, kind: d.book.kind })
      else {
        const all = (): void => { void s.backend.library.downloads.official(d.set, { books: null }).catch((e: unknown) => reportLibError(s, e, '下载整套官方资料', toast, all)) }
        all()
      }
    } else void installBrewSources(s, d.set, d.sources ?? [], packLabel(d), toast)
  }
}
