// 随机表在编辑器里的几件事（稿 §5.4.7）：左上角的 [掷]、漏了哪几号、掷中的那行亮起来、号自己编。能不能掷在 core/rolltable.ts。
import { Extension } from '@tiptap/core'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import { Decoration, DecorationSet } from '@tiptap/pm/view'
import type { Node as PMNode } from '@tiptap/pm/model'
import { iconSvg } from '../../../kit/icon-svg'
import { hasHead, renumber, tableInfo } from './ops'

export const hitKey = new PluginKey<ReadonlyMap<number, number>>('noteTableHit')
/** 掷中了哪张表（位置）的第几行（不算表头）；row = null 收掉。 */
export interface HitMeta { pos: number; row: number | null }
const chip = (roll: (table: HTMLElement) => void) => (): HTMLElement => {
  const b = document.createElement('button')
  b.type = 'button'; b.className = 'nw-roll'; b.contentEditable = 'false'; b.dataset.testid = 'note-table-roll'; b.title = '掷这张表'; b.innerHTML = `${iconSvg('dice-five', 13)}<span>掷</span>`
  b.addEventListener('mousedown', (e) => e.preventDefault())
  b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); const t = b.closest<HTMLElement>('.nw-table'); if (t) roll(t) })
  return b
}
const warn = (gaps: string) => (): HTMLElement => { const s = document.createElement('span'); s.className = 'nw-roll__gap'; s.contentEditable = 'false'; s.textContent = `没写到 ${gaps}`; return s }

/** whole：盖着的换回来以后的那张表（能不能掷、漏了哪几号按它算，不按盖着的样子）。 */
export const NoteTableRoll = (h: { roll: (table: HTMLElement) => void; whole: (t: PMNode) => PMNode }) => Extension.create({
  name: 'noteTableRoll',
  addProseMirrorPlugins: () => [new Plugin<ReadonlyMap<number, number>>({
    key: hitKey,
    state: {
      init: () => new Map(),
      apply(tr, s) {
        const m = tr.getMeta(hitKey) as HitMeta | undefined
        if (!m && !tr.docChanged) return s
        const next = new Map<number, number>()
        // 表改过了，亮着的那行就不作数了
        for (const [pos, row] of s) { const at = tr.mapping.mapResult(pos); if (!at.deleted && (!tr.docChanged || tr.doc.nodeAt(at.pos) === tr.before.nodeAt(pos))) next.set(at.pos, row) }
        if (m) { if (m.row === null) next.delete(m.pos); else next.set(m.pos, m.row) }
        return next
      },
    },
    appendTransaction(trs, before, after) {
      if (!trs.some((t) => t.docChanged) || trs.some((t) => t.getMeta('history$') || t.getMeta('cover'))) return null
      return renumber(before, after)
    },
    props: {
      decorations(state) {
        const out: Decoration[] = [], hits = hitKey.getState(state)!
        state.doc.descendants((n: PMNode, pos) => {
          if (n.type.name !== 'table') return n.isBlock && !n.isTextblock
          const { roll } = tableInfo(h.whole(n))
          if (!roll) return false
          const end = pos + 2 + n.firstChild!.firstChild!.nodeSize - 2
          out.push(Decoration.widget(end, chip(h.roll), { side: 1, key: 'roll', ignoreSelection: true }))
          if (roll.gaps) out.push(Decoration.widget(end, warn(roll.gaps), { side: 2, key: `gap:${roll.gaps}`, ignoreSelection: true }))
          const row = hits.get(pos)
          if (row !== undefined) { const top = hasHead(n) ? 1 : 0; let at = pos + 1; for (let i = 0; i < row + top; i++) at += n.child(i).nodeSize; out.push(Decoration.node(at, at + n.child(row + top).nodeSize, { class: 'is-hit' })) }
          return false
        })
        return out.length ? DecorationSet.create(state.doc, out) : null
      },
    },
  })],
})
