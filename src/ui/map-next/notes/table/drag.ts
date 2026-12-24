/*
 * 拖着行、列换位置：鼠标在哪一行（列）上、跟着走的影子、落点线摆在哪。
 * 搬自 Milkdown 7.26.1（提交 8fbd719，MIT，Copyright (c) 2020-present Mirone）packages/components/src/table-block：dnd/calc-drag-over.ts、dnd/preview.ts、dnd/drag-over-handler.ts。
 * 2026-12-24 改动：几个文件合成一个；网页自带的拖放换成指针事件（酒馆外壳里网页拖放会被它自己的拖文件截走）；位置改成相对正文那一块；去掉 CSS 缩放换算（这里没有）和 floating-ui。
 */
export type Axis = 'row' | 'col'
export interface Box { left: number; top: number; width: number; height: number }

function findDragOverElement(elements: readonly Element[], pointer: number, axis: 'x' | 'y'): number {
  const start = axis === 'x' ? 'left' : 'top', end = axis === 'x' ? 'right' : 'bottom', last = elements.length - 1
  return elements.findIndex((el, i) => {
    const r = el.getBoundingClientRect()
    if (r[start] <= pointer && pointer <= r[end]) return true
    if (i === last && pointer > r[end]) return true
    return i === 0 && pointer < r[start]
  })
}
export const overCol = (table: HTMLTableElement, x: number): number => (table.rows[0] ? findDragOverElement([...table.rows[0].cells], x, 'x') : -1)
export const overRow = (table: HTMLTableElement, y: number): number => findDragOverElement([...table.rows], y, 'y')

/** 跟着鼠标走的影子：把这一行（列）的格子照样抄一份。 */
export function renderPreview(preview: HTMLTableElement, table: HTMLTableElement, axis: Axis, index: number): void {
  const body = document.createElement('tbody')
  preview.replaceChildren(body)
  const clone = (cell: Element): Node => { const c = cell.cloneNode(true) as HTMLElement; const r = cell.getBoundingClientRect(); c.style.width = `${r.width}px`; c.style.height = `${r.height}px`; return c }
  if (axis === 'row') { const src = table.rows[index]; if (!src) return; const tr = document.createElement('tr'); tr.append(...[...src.cells].map(clone)); body.append(tr); preview.style.width = `${src.getBoundingClientRect().width}px`; return }
  for (const row of table.rows) { const cell = row.cells[index]; if (!cell) continue; const tr = document.createElement('tr'); tr.append(clone(cell)); body.append(tr); preview.style.width = `${cell.getBoundingClientRect().width}px` }
}
const clamp = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v)
/** 影子和落点线现在摆在哪（相对 origin）；影子最多探出表格 20。 */
export function dragOver(p: { table: HTMLTableElement; axis: Axis; from: number; x: number; y: number; origin: DOMRect; /** 第一行是表头时，行最高只能到第几行。 */ first: number }): { to: number; ghost: { left: number; top: number }; line: Box } {
  const box = p.table.getBoundingClientRect(), row = p.axis === 'row', to = row ? Math.max(overRow(p.table, p.y), p.first) : overCol(p.table, p.x)
  const src = (row ? p.table.rows[p.from] : p.table.rows[0]!.cells[p.from])!.getBoundingClientRect(), dst = (row ? p.table.rows[to] : p.table.rows[0]!.cells[to])!.getBoundingClientRect()
  const left = box.left - p.origin.left, top = box.top - p.origin.top
  if (row) {
    const y = to > p.from ? dst.bottom : dst.top
    return { to, ghost: { left, top: clamp(p.y - src.height / 2, box.top - 20, box.bottom - src.height + 20) - p.origin.top }, line: { left, top: y - p.origin.top - 1, width: box.width, height: 2 } }
  }
  const x = to > p.from ? dst.right : dst.left
  return { to, ghost: { left: clamp(p.x - src.width / 2, box.left - 20, box.right - src.width + 20) - p.origin.left, top }, line: { left: x - p.origin.left - 1, top, width: 2, height: box.height } }
}
