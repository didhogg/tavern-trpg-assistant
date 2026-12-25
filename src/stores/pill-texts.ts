// 药丸显示什么字：问作者的取字函数（资料库那一套），一批一批地问，问到的记在内存里。换了语言清掉重问；资料库没装 = 照插件自己的简单取法。
import { defineStore } from 'pinia'
import { ref } from 'vue'
import { forgetTexts } from '../core/map/journal'
import { clearSiteTexts, setSiteTexts, siteKeysOf } from '../core/map/note-pill'
import { useAppStore } from './app'
import { useLibViewStore } from './libview'

/** 正文里的标签（最里面那层；格式标签套着的也取得到）。 */
const TAG = /\{@\w+(?: [^{}]*)?\}/g

export const usePillTextStore = defineStore('pill-texts', () => {
  /** 算好一批加一：画药丸、搜索的地方读它，跟着重算。 */
  const version = ref(0)
  let set = '', queue = new Set<string>(), running = false
  const asked = new Set<string>()
  async function flush(): Promise<void> {
    if (running) return
    running = true
    try {
      while (queue.size) {
        const keys = [...queue]; queue = new Set()
        const codeSet = set, got = await (await useAppStore().svc().backend.library.service.frameOf(codeSet)).call('tagLabels', keys)
        if (codeSet !== set) continue
        setSiteTexts(keys.map((k, i) => [k, got[i] ?? ''] as const)); forgetTexts(); version.value++
      }
    } catch (error) { console.warn('[trpg-assistant] 标签的显示字这次没取到，先按简单写法显示', error); asked.clear() } finally { running = false }
  }
  /** 这段文字（或整份数据转成的字）里的标签，没算过的排上。 */
  function want(text: string): void {
    const codeSet = useLibViewStore().campaignLib?.codeSet
    if (!codeSet) return
    if (codeSet !== set) { set = codeSet; asked.clear(); clearSiteTexts(); forgetTexts() }
    for (const raw of text.match(TAG) ?? []) for (const key of siteKeysOf(raw)) if (!asked.has(key)) { asked.add(key); queue.add(key) }
    if (queue.size) queueMicrotask(() => void flush())
  }
  return { version, want }
})
