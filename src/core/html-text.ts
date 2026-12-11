/**
 * 人物身上存的说明（官方 system.description.value，HTML）→ 纯文字。物品卡「说明」页（ItemDescription.vue）与
 * AI 存档池的自建块（src/ai/pool.ts）共用这一份，两边看到的字一样。
 */
export const htmlToText = (html: string): string => html.replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li|h\d)>/gi, '\n\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\n{3,}/g, '\n\n').trim()
