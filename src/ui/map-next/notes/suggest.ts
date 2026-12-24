// 打 / 和 @ 出单子（稿 §5.4.4）：什么时候算「在叫单子」、打了哪几个字。单子长什么样、选了做什么在 EditTools.vue。
//   用官方 @tiptap/suggestion 管状态（输入法组词、Esc 之后不再跳出来、撤销），只换掉「认不认」这一条。
import { Extension } from '@tiptap/core'
import Suggestion from '@tiptap/suggestion'
import { PluginKey } from '@tiptap/pm/state'
import type { ResolvedPos } from '@tiptap/pm/model'

export interface Ask { char: '/' | '@'; query: string; range: { from: number; to: number }; at: () => DOMRect | null }
export interface AskHooks { show: (a: Ask | null) => void; /** 单子要不要收这个键（↑ ↓ 回车 Esc）。 */ key: (e: KeyboardEvent) => boolean }

/** 前面挨着字或数字的不出单子（12/18、白天/夜晚、5尺/格）；/ 紧跟在 : 或 / 后面是网址。@ 前面是字母数字的多半是邮箱。 */
export function askAt(char: '/' | '@', $p: ResolvedPos): { range: { from: number; to: number }; query: string; text: string } | null {
  const text = $p.nodeBefore?.isText ? $p.nodeBefore.text! : ''
  if (!text || $p.parent.type.spec.code) return null
  const m = char === '/' ? /(^|.)([/、])([^\s/、@]{0,12})$/su.exec(text) : /(^|.)(@)([^\s@/]{0,24})$/su.exec(text)
  if (!m) return null
  const [, before = '', sign, query = ''] = m, lead = text.length - query.length - 1 === 0
  if (char === '@') { if (/[A-Za-z0-9]/.test(before)) return null }
  // 中文输入法打出来的「、」只在行首算
  else if (sign === '、') { if (!lead || $p.parentOffset !== text.length) return null }
  else if (/[\p{L}\p{N}:/]/u.test(before)) return null
  return { range: { from: $p.pos - query.length - 1, to: $p.pos }, query, text: sign + query }
}

const one = (char: '/' | '@', h: AskHooks, editor: import('@tiptap/core').Editor) => {
  const set = (p: { query: string; range: { from: number; to: number }; clientRect?: (() => DOMRect | null) | null }): void => h.show({ char, query: p.query, range: p.range, at: () => p.clientRect?.() ?? null })
  return Suggestion({
    editor, char, pluginKey: new PluginKey(char === '/' ? 'noteSlash' : 'noteAt'), decorationClass: 'nw-ask', dismissOnOutsideClick: true,
    findSuggestionMatch: ({ $position }) => askAt(char, $position), items: () => [],
    render: () => ({ onStart: set, onUpdate: set, onExit: () => h.show(null), onKeyDown: ({ event }) => !event.isComposing && event.keyCode !== 229 && h.key(event) }),
  })
}
export const NoteAsk = (h: AskHooks) => Extension.create({ name: 'noteAsk', priority: 1300, addProseMirrorPlugins() { return [one('/', h, this.editor), one('@', h, this.editor)] } })
