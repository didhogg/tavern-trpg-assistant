// 在这篇里找（稿 §5.4.2 的 ⋯，Ctrl+F）：查看和编辑都能用；药丸按它显示的字找，中了整颗亮。只加标记，不动正文。
import { Extension } from '@tiptap/core'
import { Plugin, PluginKey, type EditorState } from '@tiptap/pm/state'
import { Decoration, DecorationSet } from '@tiptap/pm/view'
import { pillText } from '../../../core/map/note-pill'

export interface FindState { q: string; at: number; hits: ReadonlyArray<{ from: number; to: number }> }
export const findKey = new PluginKey<FindState>('noteFind')
function search(state: EditorState, q: string): FindState['hits'] {
  const s = q.toLowerCase(), hits: Array<{ from: number; to: number }> = []
  if (!s) return hits
  state.doc.descendants((n, pos) => {
    if (!n.inlineContent) return true
    let text = ''
    const from: number[] = [], to: number[] = []
    n.forEach((c, off) => { const a = pos + 1 + off, w = c.isText ? c.text! : c.type.name === 'pill' ? pillText(String(c.attrs.raw), c.attrs.text as string | null) : '\uFFFC'; for (let i = 0; i < w.length; i++) { from.push(c.isText ? a + i : a); to.push(c.isText ? a + i + 1 : a + c.nodeSize) } text += w })
    const low = text.toLowerCase()
    for (let i = low.indexOf(s); i >= 0; i = low.indexOf(s, i + s.length)) hits.push({ from: from[i]!, to: to[i + s.length - 1]! })
    return false
  })
  return hits
}
export const NoteFind = Extension.create({
  name: 'noteFind',
  addProseMirrorPlugins: () => [new Plugin<FindState>({
    key: findKey,
    state: {
      init: () => ({ q: '', at: 0, hits: [] }),
      apply(tr, s, _old, state) {
        const m = tr.getMeta(findKey) as Partial<Pick<FindState, 'q' | 'at'>> | undefined, q = m?.q ?? s.q
        if (!q) return s.q ? { q: '', at: 0, hits: [] } : s
        const hits = q !== s.q || tr.docChanged ? search(state, q) : s.hits, n = hits.length, at = m?.at ?? (q !== s.q ? 0 : s.at)
        return { q, hits, at: at < 0 && m?.q !== undefined ? -1 : n ? ((at % n) + n) % n : 0 }
      },
    },
    props: {
      decorations(state) {
        const s = findKey.getState(state)
        if (!s?.hits.length) return null
        return DecorationSet.create(state.doc, s.hits.flatMap((h, i) => { const a = { class: i === s.at ? 'nw-hit is-now' : 'nw-hit' }; return h.to - h.from === 1 && state.doc.nodeAt(h.from)?.type.name === 'pill' ? [Decoration.node(h.from, h.to, a)] : [Decoration.inline(h.from, h.to, a)] }))
      },
    },
  })],
})
