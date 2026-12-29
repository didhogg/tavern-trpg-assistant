import { describe, expect, it, vi } from 'vitest'
import { resolveInventoryDrop, useRowDrag, type DragItem, type DropRow } from '../../src/ui/person/table/use-row-drag'

// 第 4 批第 8 步：背包拖动落点只用指针坐标：上下 25% 换序（仅手动、同层、非置顶），容器标题行中间 50% 放入 / 禁止，
// 从容器里拖到外面 = 取出；别处 / Esc 什么都不写。
const box = (top: number, height = 40, left = 0, right = 400) => ({ left, right, top, bottom: top + height })
const rows: DropRow[] = [
  { id: 'sword', name: '长剑', container: false, depth: 0, parent: null, layer: 'g|', pinned: false, box: box(0) },
  { id: 'bag', name: '次元袋', container: true, depth: 0, parent: null, layer: 'g|', pinned: false, box: box(50) },
  { id: 'potion', name: '治疗药水', container: false, depth: 1, parent: 'bag', layer: 'g|bag', pinned: false, box: box(100) },
  { id: 'pouch', name: '小皮袋', container: true, depth: 1, parent: 'bag', layer: 'g|bag', pinned: false, box: box(150) },
  { id: 'gem', name: '蓝宝石', container: false, depth: 2, parent: 'pouch', layer: 'g|pouch', pinned: false, box: box(200) },
]
const descendants: Record<string, string[]> = { bag: ['pouch', 'gem'], pouch: ['gem'], sword: [], potion: [], gem: [] }
const item = (id: string, over: Partial<DragItem> = {}): DragItem => ({
  id,
  containerId: id === 'sword' || id === 'bag' ? null : id === 'potion' || id === 'pouch' ? 'bag' : 'pouch',
  pinned: false,
  reorder: { scope: 'g|', ids: ['sword', 'bag'], from: id === 'bag' ? 1 : 0 },
  forbidden: (targetId) => targetId === id || (descendants[id] ?? []).includes(targetId),
  ...over,
})
const table = box(0, 300, 0, 400)

describe('背包拖动落点（指针坐标）', () => {
  it('同一层两行之间：上边 25% 是插到前面，下边 25% 是插到后面（仅手动排序、非置顶）', () => {
    // 拖次元袋（from=1）到长剑上边 → 插到长剑前面
    const before = resolveInventoryDrop({ x: 100, y: 4 }, item('bag'), rows, table)
    expect(before).toMatchObject({ kind: 'reorder', scope: 'g|', from: 1, to: 0, rowId: 'sword', side: 'before' })
    // 拖长剑（from=0）到次元袋下边 → 放到次元袋后面
    const after = resolveInventoryDrop({ x: 100, y: 88 }, item('sword'), rows, table)
    expect(after).toMatchObject({ kind: 'reorder', scope: 'g|', from: 0, to: 1, rowId: 'bag', side: 'after' })
    // 落在原位 → 不写
    expect(resolveInventoryDrop({ x: 100, y: 36 }, item('bag'), rows, table)).toBeNull()
    expect(resolveInventoryDrop({ x: 100, y: 52 }, item('sword'), rows, table)).toBeNull()
  })

  it('落在容器自己的钱币行、放入行上：什么都不写，不当成取出', () => {
    const line = box(245, 20)
    expect(resolveInventoryDrop({ x: 100, y: 250 }, item('potion'), rows, table)).toEqual({ kind: 'takeout' })
    expect(resolveInventoryDrop({ x: 100, y: 250 }, item('potion'), rows, table, [line])).toBeNull()
  })

  it('容器标题行中间 50%：放入容器；自己 / 子孙容器是禁止；行上下边 25% 仍算排序', () => {
    const into = resolveInventoryDrop({ x: 120, y: 70 }, item('sword'), rows, table)
    expect(into).toEqual({ kind: 'container', containerId: 'bag', name: '次元袋', forbidden: false })
    // 非手动排序也能放进容器
    const free = resolveInventoryDrop({ x: 120, y: 70 }, item('sword', { reorder: null }), rows, table)
    expect(free).toEqual({ kind: 'container', containerId: 'bag', name: '次元袋', forbidden: false })
    // 次元袋拖到自己的子孙小皮袋上 → 禁止
    const child = resolveInventoryDrop({ x: 120, y: 170 }, item('bag'), rows, table)
    expect(child).toEqual({ kind: 'container', containerId: 'pouch', name: '小皮袋', forbidden: true })
    // 次元袋中间 = 自己
    const self = resolveInventoryDrop({ x: 120, y: 70 }, item('bag'), rows, table)
    expect(self).toMatchObject({ kind: 'container', containerId: 'bag', forbidden: true })
    // 容器行上边 25% 是排序不是放进
    const edge = resolveInventoryDrop({ x: 100, y: 52 }, item('bag'), rows, table)
    expect(edge?.kind).not.toBe('container')
  })

  it('从容器里拖到外面 = 取出；顶层东西拖到空白不算取出；别处什么都不写', () => {
    const out = resolveInventoryDrop({ x: 100, y: 20 }, item('potion', { reorder: null }), rows, table)
    expect(out).toEqual({ kind: 'takeout' })
    // 拖到表格空白处（没有行）也算外面
    expect(resolveInventoryDrop({ x: 380, y: 280 }, item('gem', { reorder: null }), rows, table)).toEqual({ kind: 'takeout' })
    // 顶层的剑拖到空白处 -> 不写
    expect(resolveInventoryDrop({ x: 380, y: 280 }, item('sword', { reorder: null }), rows, table)).toBeNull()
    // 表格外 -> 不写
    expect(resolveInventoryDrop({ x: 999, y: 20 }, item('potion', { reorder: null }), rows, table)).toBeNull()
    // 容器里的东西拖到另一个子行中间不认容器整块
    expect(resolveInventoryDrop({ x: 120, y: 120 }, item('gem', { reorder: null }), rows, table)).toBeNull()
  })

  it('非手动排序 / 置顶不能换顺序，但能换容器；不能靠拖到行边改顺序', () => {
    const nonManual = item('sword', { reorder: null })
    expect(resolveInventoryDrop({ x: 100, y: 88 }, nonManual, rows, table)).toBeNull()
    const pinned = item('sword', { pinned: true, reorder: null })
    expect(resolveInventoryDrop({ x: 100, y: 88 }, pinned, rows, table)).toBeNull()
    expect(resolveInventoryDrop({ x: 120, y: 70 }, pinned, rows, table)).toMatchObject({ kind: 'container', containerId: 'bag', forbidden: false })
    // 置顶即使传了 reorder 也不排
    expect(resolveInventoryDrop({ x: 100, y: 88 }, item('sword', { pinned: true }), rows, table)).toBeNull()
  })

  it('Esc 取消：拖到一半按 Esc 收掉状态，松手不写', () => {
    const handlers: Record<string, Array<(e: { key: string }) => void>> = {}
    const fakeWindow = {
      addEventListener: (name: string, fn: (e: { key: string }) => void) => { (handlers[name] ??= []).push(fn) },
      removeEventListener: (name: string, fn: (e: { key: string }) => void) => { handlers[name] = (handlers[name] ?? []).filter((x) => x !== fn) },
    }
    vi.stubGlobal('window', fakeWindow)
    const onRow = vi.fn(), onInv = vi.fn()
    const grip = { closest: (sel: string) => sel === '.dt-rows' ? {} : sel === '.dt' ? {} : null, setPointerCapture: vi.fn(), hasPointerCapture: () => true, releasePointerCapture: vi.fn() }
    const drag = useRowDrag(onRow, onInv)
    drag.start({ button: 0, pointerType: 'mouse', pointerId: 1, clientX: 10, clientY: 70, currentTarget: grip, preventDefault: vi.fn() } as never, 'g|', 0, item('sword'))
    expect(drag.drag.value).not.toBeNull()
    for (const fn of handlers.keydown ?? []) fn({ key: 'Escape' })
    expect(drag.drag.value).toBeNull()
    expect(onRow).not.toHaveBeenCalled()
    expect(onInv).not.toHaveBeenCalled()
    vi.unstubAllGlobals()
  })
})
