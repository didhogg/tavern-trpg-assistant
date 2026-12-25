// 随机表在编辑器里的几件事（稿 §5.4.7、§5.4.15）：左上角的掷钮、漏了哪几号、掷中和抽过的行、号自己编、两张表的设置编号不重。能不能掷在 core/rolltable.ts。
import { Extension } from '@tiptap/core'
import { Fragment, Slice, type Node as PMNode } from '@tiptap/pm/model'
import { Plugin, PluginKey, type Transaction } from '@tiptap/pm/state'
import { Decoration, DecorationSet } from '@tiptap/pm/view'
import { uuid } from '../../../../core/ids'
import { formulaLabel } from '../../../../core/table-draw'
import { iconSvg } from '../../../kit/icon-svg'
import { hasHead, renumber, tableInfo } from './ops'

export const rollKey = new PluginKey('noteTableRoll')
/** 一张表现在的样子：掷中哪几行、抽过哪几行（都不算表头）、掷钮点不点得动。 */
export interface TableLook { hits: readonly number[]; drawn: readonly number[]; off: boolean }
type Meta = Record<string, unknown>
const rollOfNode = (n: PMNode): Meta | null => ((n.attrs.meta as Meta | null)?.trpgRoll as Meta | undefined) ?? null
export const newRollId = (): string => uuid().replace(/-/g, '').slice(0, 12)
/** 设置留着，换新编号：抽过的从头算。 */
export const withNewId = (meta: Meta): Meta => ({ ...meta, trpgRoll: { ...(meta.trpgRoll as Meta), id: newRollId() } })
const renewed = (f: Fragment): Fragment => Fragment.from(f.content.map((n) => {
  const inner = n.isText ? n : n.copy(renewed(n.content))
  return n.type.name === 'table' && rollOfNode(n) ? n.type.create({ ...n.attrs, meta: withNewId(n.attrs.meta as Meta) }, inner.content, n.marks) : inner
}))
/** 粘进来的表。 */
export const renewRolls = (slice: Slice): Slice => new Slice(renewed(slice.content), slice.openStart, slice.openEnd)
/** 同一篇里两张表同一个编号（复制整张表）：后面那张换新的。 */
function unique(tr: Transaction): Transaction {
  const seen = new Set<unknown>(), again: Array<{ pos: number; meta: Meta }> = []
  tr.doc.descendants((n, pos) => {
    if (n.type.name !== 'table') return n.isBlock && !n.isTextblock
    const roll = rollOfNode(n)
    if (roll) { if (seen.has(roll.id)) again.push({ pos, meta: n.attrs.meta as Meta }); else seen.add(roll.id) }
    return false
  })
  for (const x of again) tr.setNodeAttribute(x.pos, 'meta', withNewId(x.meta))
  return tr
}

const chip = (formula: string, off: boolean, roll: (table: HTMLElement) => void) => (): HTMLElement => {
  const b = document.createElement('button')
  b.type = 'button'; b.className = 'trt-roll nw-roll'; b.contentEditable = 'false'; b.dataset.testid = 'note-table-roll'; b.title = '掷这张表'; b.disabled = off
  b.setAttribute('aria-label', `掷这张表 ${formula}`)
  b.innerHTML = `${iconSvg('dice-five', 13)}<span><span class="trt-roll__say">掷 </span></span>`
  b.lastElementChild!.append(formula)
  b.addEventListener('mousedown', (e) => e.preventDefault())
  b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); const t = b.closest<HTMLElement>('.nw-table'); if (t) roll(t) })
  return b
}
const warn = (gaps: string) => (): HTMLElement => { const s = document.createElement('span'); s.className = 'nw-roll__gap'; s.contentEditable = 'false'; s.textContent = `没写到 ${gaps}`; return s }

export interface RollHooks {
  roll: (table: HTMLElement) => void
  /** 盖着的换回来以后的那张表（能不能掷、漏了哪几号按它算，不按盖着的样子）。 */
  whole: (t: PMNode) => PMNode
  editing: () => boolean
  look: (pos: number) => TableLook | null
}
export const NoteTableRoll = (h: RollHooks) => Extension.create({
  name: 'noteTableRoll',
  addProseMirrorPlugins: () => [new Plugin({
    key: rollKey,
    appendTransaction(trs, before, after) {
      if (!trs.some((t) => t.docChanged) || trs.some((t) => t.getMeta('history$') || t.getMeta('cover'))) return null
      const tr = unique(renumber(before, after) ?? after.tr)
      return tr.docChanged ? tr : null
    },
    props: {
      decorations(state) {
        const out: Decoration[] = [], editing = h.editing()
        state.doc.descendants((n: PMNode, pos) => {
          if (n.type.name !== 'table') return n.isBlock && !n.isTextblock
          const whole = h.whole(n), { roll, table } = tableInfo(whole)
          if (!roll) return false
          // 左上角那一格：从 cell 到 cell + size；里面那一段字从 cell + 1 到 cell + size - 1
          const cell = pos + 2, size = n.firstChild!.firstChild!.nodeSize
          if (roll.gaps) out.push(Decoration.widget(cell + size - (editing ? 2 : 1), warn(roll.gaps), { side: 2, key: `gap:${roll.gaps}:${editing}`, ignoreSelection: true }))
          if (editing) return false // 编辑时只改骰式和字：不掷、不划线
          // 左上角的骰式就是按钮
          const formula = formulaLabel((table.colLabels as unknown[] | undefined)?.[0]), look = h.look(pos), off = !!look?.off
          out.push(Decoration.node(cell, cell + size, { class: 'nw-th--roll' }))
          out.push(Decoration.widget(cell + 1, chip(formula, off, h.roll), { side: -1, key: `roll:${formula}:${off}`, ignoreSelection: true }))
          if (!look) return false
          const top = hasHead(n) ? 1 : 0
          let at = pos + 1
          for (let i = 0; i < n.childCount; i++) {
            const size = n.child(i).nodeSize, row = i - top, cls = [look.hits.includes(row) ? 'is-hit' : '', look.drawn.includes(row) ? 'is-drawn' : ''].filter(Boolean).join(' ')
            if (row >= 0 && cls) out.push(Decoration.node(at, at + size, { class: cls }))
            at += size
          }
          return false
        })
        return out.length ? DecorationSet.create(state.doc, out) : null
      },
    },
  })],
})
