// 挑笔记时，正文里每个标题前面的框（稿 §5.5.7）：只画在屏幕上，不进正文。平时不给 heads，什么都不多。
import { Extension } from '@tiptap/core'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import { Decoration, DecorationSet } from '@tiptap/pm/view'

export interface Heads { /** 勾了哪些；一变就重画。 */ n: unknown; on: (name: string) => boolean; flip: (name: string) => void }
export const headsKey = new PluginKey('noteHeads')
export const NoteHeads = (get: () => Heads | undefined) => Extension.create({
  name: 'noteHeads',
  addProseMirrorPlugins: () => [new Plugin({
    key: headsKey,
    props: { decorations(s) {
      const h = get()
      if (!h) return null
      const out: Decoration[] = []
      s.doc.descendants((n, pos) => {
        if (n.type.name !== 'heading') return !n.isTextblock
        const name = n.textContent.trim(), on = h.on(name)
        if (name) out.push(Decoration.widget(pos + 1, () => {
          const b = document.createElement('button')
          b.type = 'button'; b.className = 'pk-head'; b.contentEditable = 'false'; b.setAttribute('role', 'checkbox'); b.setAttribute('aria-checked', String(on)); b.setAttribute('aria-label', `勾 ${name}`)
          b.addEventListener('mousedown', (e) => { e.preventDefault(); e.stopPropagation() }); b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); get()?.flip(name) })
          return b
        }, { side: -1, key: `${name}:${on}`, ignoreSelection: true }))
        return false
      })
      return DecorationSet.create(s.doc, out)
    } },
  })],
})
