// 人物页读数缓存接线（P7-6，从 person.ts 拆出守 400 行）：打开时指纹对得上先显示上次读数，同时照常现读核对替换；
// 现读成功（且读的过程中这人没变、没在问答导入中）就存一份。缓存的判断全在后端 view-cache.ts，这里只接 store。
import type { KernelViews } from '../rules/kernel/view-cache'
import type { SheetRequest } from '../rules/kernel/person-views'

export function personCache(deps: { views: () => KernelViews; ownerKey: () => string | null }) {
  /** 最近一次现读前的指纹（同一个人、读完到存之间没变才存）。 */
  let last: { who: string; print: string | null } | null = null
  const warn = (what: string) => (error: unknown) => { console.warn(`[trpg-assistant] 人物页缓存${what}没成功（不影响现读）`, error); return null }
  return {
    /** 指纹对得上的上次读数（parts = 当时读了哪些分页）；没有 = null。 */
    cached(who: string): Promise<{ parts: string[]; result: unknown } | null> {
      const key = deps.ownerKey()
      return key ? deps.views().cachedSheet(key, who).catch(warn('读取')) : Promise.resolve(null)
    },
    /** 照常现读（people.sheet），记下读之前的指纹。 */
    async read(key: string, who: string, request: SheetRequest, ready?: Promise<void>) {
      const out = await deps.views().sheet(key, who, request, ready)
      last = { who, print: out.print }
      return out
    },
    /** 存这一份读数（后端再核对一次指纹）。 */
    remember(who: string, parts: Iterable<string>, result: unknown): void {
      const key = deps.ownerKey()
      if (key && last?.who === who) void deps.views().remember(key, who, last.print, [...parts], result).catch(warn('保存'))
    },
    /** 问答导入进行中：这个人在小窗里有没确认的改动，期间不存。 */
    hold(who: string, on: boolean): void {
      const key = deps.ownerKey()
      if (key) deps.views().hold(key, who, on)
    },
  }
}
