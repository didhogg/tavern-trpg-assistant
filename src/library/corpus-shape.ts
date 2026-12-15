// 书 / 冒险正文的外形（主线程和作者小窗共用，不依赖作者程序）。
/* eslint-disable @typescript-eslint/no-explicit-any -- 作者数据没有类型 */
/** 安装时存下的正文（作者 DataLoader.pCacheAndGet 的返回 { adventure: 书目, adventureData: { data: [章节…] } }，书同理；也接受 { data } / 章节数组）→ 章节数组。 */
export const chaptersOf = (body: any): any[] | null => {
  if (Array.isArray(body)) return body
  if (Array.isArray(body?.data)) return body.data
  for (const k of ['adventureData', 'bookData']) { const v = body?.[k]; const d = Array.isArray(v) ? v[0]?.data : v?.data; if (Array.isArray(d)) return d }
  return null
}
/** 同一份里作者的书目（{ adventure / book: 书目 }）；没有 = null。 */
export const headOf = (body: any): Record<string, any> | null => {
  for (const k of ['adventure', 'book']) { const v = body?.[k]; const h = Array.isArray(v) ? v[0] : v; if (h && typeof h === 'object' && typeof h.id === 'string') return h }
  return null
}
