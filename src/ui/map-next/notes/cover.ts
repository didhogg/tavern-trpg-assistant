// 限知下盖着的秘密在编辑器里的几件事（稿 §5.4.6）：点一下露出来、再点一下盖回去；没露出来的整块不动，打不进字、删不掉，选中一大段一起删时它留下。换占位和换回来在 core/map/note-cover.ts。
import { Extension } from '@tiptap/core'
import type { Node as PMNode } from '@tiptap/pm/model'
import { Plugin, type EditorState, type Transaction } from '@tiptap/pm/state'
import { Mapping, insertPoint } from '@tiptap/pm/transform'
import { hasSecret, textHole, type Unit } from '../../../core/map/note-cover'
import type { DocNode } from '../../../core/map/note-doc'

const HOLE: ReadonlySet<string> = new Set(['hiddenText', 'hiddenBlock'])
const quiet = (tr: Transaction): Transaction => tr.setMeta('cover', true).setMeta('addToHistory', false)
interface Hole { n: number; pos: number; node: PMNode }
export function holesIn(doc: PMNode): Hole[] { const l: Hole[] = []; doc.descendants((node, pos) => { if (HOLE.has(node.type.name)) l.push({ n: Number(node.attrs.n), pos, node }); return !node.isAtom }); return l }
/** 现在露着哪几块。 */
export function openIn(doc: PMNode): Set<number> { const s = new Set<number>(); doc.descendants((x) => { const c = x.marks.find((m) => m.type.name === 'secret')?.attrs.cover ?? x.attrs.cover; if (typeof c === 'number') s.add(c) }); return s }

/** 露出第 n 块。记着是第几块，好再盖回去。 */
export function reveal(state: EditorState, n: number, unit: Unit): Transaction | null {
  const h = holesIn(state.doc).find((x) => x.n === n)
  if (!h) return null
  const tag = (x: DocNode): DocNode => (hasSecret(x) ? { ...x, marks: x.marks!.map((m) => (m.type === 'secret' ? { ...m, attrs: { cover: n } } : m)) } : { ...x, attrs: { ...x.attrs, cover: n } })
  return quiet(state.tr.replaceWith(h.pos, h.pos + h.node.nodeSize, unit.map((x) => state.schema.nodeFromJSON(tag(x)))))
}
/** 把露着的第 n 块盖回去；交回它现在的样子（露着的时候可能改过）。中间断开了（分了段、插进公开的字）就一段一块，多出来的从 free 往后编号。 */
export function hide(state: EditorState, n: number, free: number): { tr: Transaction; units: Array<{ n: number; unit: Unit }> } | null {
  const runs: Array<{ from: number; to: number; nodes: PMNode[] }> = []
  state.doc.descendants((x, pos) => {
    if ((x.marks.find((m) => m.type.name === 'secret')?.attrs.cover ?? x.attrs.cover) !== n) return true
    const l = runs.at(-1)
    if (l && x.isInline && l.to === pos) { l.to = pos + x.nodeSize; l.nodes.push(x) } else runs.push({ from: pos, to: pos + x.nodeSize, nodes: [x] })
    return false
  })
  if (!runs.length) return null
  const tr = quiet(state.tr), units = runs.map((r, i) => {
    const unit = r.nodes.map((x) => { const j = x.toJSON() as DocNode; return hasSecret(j) ? { ...j, marks: j.marks!.map((m) => (m.type === 'secret' ? { type: 'secret' } : m)) } : { ...j, attrs: { ...j.attrs, cover: null } } })
    return { n: i ? free + i - 1 : n, unit }
  })
  for (let i = runs.length - 1; i >= 0; i--) { const { n: k, unit } = units[i]!; tr.replaceWith(runs[i]!.from, runs[i]!.to, state.schema.nodeFromJSON(hasSecret(unit[0]!) ? textHole(k, unit) : { type: 'hiddenBlock', attrs: { n: k } })) }
  return { tr, units }
}

/** 盖着的一块也不许少：删掉了就按原来的位置补回来；复制出第二份的去掉。 */
export const NoteHoles = Extension.create({
  name: 'noteHoles',
  addProseMirrorPlugins: () => [new Plugin({
    appendTransaction(trs, before, after) {
      if (!trs.some((t) => t.docChanged) || trs.some((t) => t.getMeta('cover'))) return null
      const was = holesIn(before.doc), now = holesIn(after.doc)
      if (!was.length && !now.length) return null
      const seen = new Set<number>(), tr = after.tr, map = new Mapping(trs.flatMap((t) => t.mapping.maps)), P = after.schema.nodes.paragraph!
      const open = openIn(after.doc)
      for (const h of now) { if (seen.has(h.n) || open.has(h.n)) { const p = tr.mapping.map(h.pos); tr.delete(p, p + h.node.nodeSize) } seen.add(h.n) }
      for (const h of was) {
        if (seen.has(h.n) || open.has(h.n)) continue
        const at = tr.mapping.map(map.map(h.pos, -1), 1), $p = tr.doc.resolve(Math.min(at, tr.doc.content.size))
        if (h.node.isInline && $p.parent.inlineContent) { tr.insert($p.pos, h.node); continue }
        const node = h.node.isInline ? P.create(null, h.node) : h.node, spot = insertPoint(tr.doc, $p.pos, node.type)
        tr.insert(spot ?? tr.doc.content.size, node)
      }
      return tr.docChanged ? tr : null
    },
  })],
})
