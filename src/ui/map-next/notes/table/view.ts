// 表格在正文里怎么画：外面一层（上沿放表名和掷骰结果），里面自己左右滑；列宽照每列的作者写法（col-3-5 = 十二分之三点五）。抓手、加号条是盖在上面的一层（TableTools.vue），不在这里。
import type { Editor } from '@tiptap/core'
import type { Node as PMNode } from '@tiptap/pm/model'
import type { NodeView } from '@tiptap/pm/view'
import { stylesOf, tableInfo, widthOf } from './ops'

const where = new WeakMap<HTMLElement, () => number | undefined>()
/** 屏幕上这张表在正文里的位置。 */
export const posOfTable = (el: HTMLElement): number | null => where.get(el)?.() ?? null
export interface TableHooks { /** 上沿留给掷骰结果的地方。 */ table: (slot: HTMLElement, dom: HTMLElement) => () => void; /** 右栏里：表名右边的 [掷 d6] 和 [放大]。 */ rollTable: (dom: HTMLElement) => void; bigTable: (pos: number) => void }

export const tableView = (h: TableHooks) => ({ node, editor, getPos }: { node: PMNode; editor: Editor; getPos: () => number | undefined }): NodeView => {
  let cur = node
  const mk = (tag: string, cls: string): HTMLElement => { const e = document.createElement(tag); if (cls) e.className = cls; return e }
  const dom = mk('div', 'nw-table'), scroll = mk('div', 'nw-table__scroll'), table = mk('table', ''), cols = mk('colgroup', ''), body = mk('tbody', ''), top = mk('div', 'nw-table__top'), slot = mk('div', 'nw-table__slot')
  const side = mk('span', 'nw-table__side'), dice = mk('button', 'nw-table__roll') as HTMLButtonElement, big = mk('button', 'nw-table__big') as HTMLButtonElement
  for (const b of [dice, big]) b.type = 'button'
  big.textContent = '放大'; big.title = '打开笔记窗口看这张表'; big.dataset.testid = 'note-table-big'; dice.dataset.testid = 'note-table-roll'; side.append(dice, big)
  dice.addEventListener('click', () => h.rollTable(dom)); big.addEventListener('click', () => { const at = getPos(); if (at !== undefined) h.bigTable(at) })
  const cap = mk('input', 'nw-table__cap') as HTMLInputElement, name = mk('span', 'nw-table__name')
  cap.type = 'text'; cap.placeholder = '表名'; cap.maxLength = 200; cap.setAttribute('aria-label', '表名'); cap.dataset.testid = 'note-table-caption'
  top.contentEditable = 'false'; top.append(slot, cap, name, side); table.append(cols, body); scroll.append(table)
  dom.append(scroll, top) // 正文排前、上沿排后（样式让它显示在上面），理由同提示框
  where.set(dom, getPos)
  /** 列宽按作者写的几分之几；放得下 64 才不挤。随机表的号那一列还要放下骰式和 [掷]，窄的地方保住 84。 */
  const fit = (widths = stylesOf(cur).map(widthOf)): void => {
    const slim = !!dom.closest('.nw-inline'), roll = !!tableInfo(cur).roll && !slim, all = scroll.clientWidth, least = widths.length * 64 + (roll ? 20 : 0), room = Math.max(all, least), share = widths[0] === null || widths[0] === undefined ? 1 / widths.length : widths[0] / 12
    widths.forEach((w, i) => { const s = !i && slim && w === null && tableInfo(cur).roll ? '52px' : !i && roll && all && share * room < 84 ? '84px' : w === null ? '' : `${(w / 12) * 100}%`, c = cols.children[i] as HTMLElement | undefined; if (c && c.style.width !== s) c.style.width = s })
    table.style.minWidth = `${least}px`
    dom.dataset.wide = String(!!all && least > all + 1)
  }
  const ro = new ResizeObserver(() => requestAnimationFrame(() => { if (dom.isConnected) fit() })) // 等这一帧排完再改，不然浏览器报「没排完」
  const paint = (): void => {
    const widths = stylesOf(cur).map(widthOf), c = typeof cur.attrs.caption === 'string' ? cur.attrs.caption : null
    while (cols.childElementCount > widths.length) cols.lastElementChild!.remove()
    while (cols.childElementCount < widths.length) cols.append(document.createElement('col'))
    fit(widths)
    if (cap.value !== (c ?? '')) cap.value = c ?? ''
    name.textContent = c ?? ''; dom.dataset.named = c === null ? 'false' : c ? 'true' : 'blank'; const r = tableInfo(cur).roll; dom.dataset.roll = String(!!r); dice.hidden = !r; dice.textContent = r ? `掷 ${r.formula}` : ''
  }
  const save = (): void => { const at = getPos(); if (at !== undefined && (cur.attrs.caption ?? '') !== cap.value) editor.view.dispatch(editor.state.tr.setNodeAttribute(at, 'caption', cap.value)) }
  cap.addEventListener('input', (e) => { if (!(e as InputEvent).isComposing) save() }); cap.addEventListener('compositionend', save)
  cap.addEventListener('blur', () => { const at = getPos(); if (at !== undefined && !cap.value.trim() && cur.attrs.caption !== null) editor.view.dispatch(editor.state.tr.setNodeAttribute(at, 'caption', null)) })
  cap.addEventListener('keydown', (e) => { if (e.isComposing || (e.key !== 'Enter' && e.key !== 'ArrowDown')) return; e.preventDefault(); const at = getPos(); if (at !== undefined) editor.chain().focus(at + 4).run() })
  paint(); ro.observe(scroll)
  const off = h.table(slot, dom)
  return {
    dom, contentDOM: body,
    update(n) { if (n.type !== cur.type) return false; cur = n; paint(); return true },
    stopEvent: (e) => top.contains(e.target as Node) || !!(e.target as HTMLElement).closest?.('.nw-roll'),
    ignoreMutation: (m) => m.type !== 'selection' && !body.contains(m.target), destroy: () => { ro.disconnect(); off() },
  }
}
