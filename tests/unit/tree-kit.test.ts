// 全插件同一种树的零件（稿 §5.8）：尺寸、键盘、只画看得见的、落点分段。数都照稿手写。
import { describe, expect, it } from 'vitest'
import { abovesOf, heightOf, indentOf, isDeep, moveBy, parentIndex, pieces, rowAt, topsOf, typeTo, windowOf, type TreeRow } from '../../src/ui/kit/tree/types'
import { zoneOf } from '../../src/ui/kit/tree/use-drag'

const r = (key: string, depth: number, more: Partial<TreeRow> = {}): TreeRow => ({ key, kind: 'x', depth, name: key, path: key, ...more })
const rows = [r('剑湾', 0, { open: true }), r('北地', 1, { open: true }), r('白石村', 2, { open: false }), r('旧塔', 2), r('海岸', 1, { open: false }), r('夹子', 0, { open: true }), r('伏笔', 1, { current: true, leaf: true })]

it('行高：平常 32，最外层 34，有第二行 52；触屏 44、64', () => { expect([r('a', 1), r('a', 0), r('a', 1, { line: { text: '', hits: [] } })].flatMap((x) => [heightOf(x, false), heightOf(x, true)])).toEqual([32, 44, 34, 44, 52, 64]) })
it('缩进：超过 4 层不再加深、画竖线；笔记、楼层比上一层多一格', () => {
  expect([0, 3, 4, 5, 8].map((d) => indentOf({ depth: d }))).toEqual([0, 3, 4, 4, 4]); expect([1, 4, 5, 6, 9].map((d) => indentOf({ depth: d, leaf: true }))).toEqual([1, 4, 5, 5, 5])
  expect([isDeep({ depth: 4 }), isDeep({ depth: 5 }), isDeep({ depth: 5, leaf: true }), isDeep({ depth: 6, leaf: true })]).toEqual([false, true, false, true])
})
it('选中那一行的各级上级；找上级', () => { expect([...abovesOf(rows)]).toEqual(['夹子']); expect([...abovesOf(rows.map((x) => ({ ...x, current: x.key === '旧塔' })))]).toEqual(['北地', '剑湾']); expect(parentIndex(rows, 3)).toBe(1); expect(parentIndex(rows, 0)).toBe(-1) })
describe('键盘', () => {
  const go = (key: string, at: number) => moveBy(key, rows, at)
  it('上下、头尾，到边停住', () => { expect([go('ArrowDown', 0), go('ArrowDown', 6), go('ArrowUp', 0), go('Home', 4), go('End', 0)]).toEqual([{ to: 1 }, { to: 6 }, { to: 0 }, { to: 0 }, { to: 6 }]) })
  it('右：收着就展开，开着走到第一个下级，没有下一层不动；左：开着收起，不然回上级', () => {
    expect([go('ArrowRight', 2), go('ArrowRight', 1), go('ArrowRight', 3)]).toEqual([{ toggle: 2 }, { to: 2 }, { to: 3 }]); expect([go('ArrowLeft', 1), go('ArrowLeft', 3), go('ArrowLeft', 4)]).toEqual([{ toggle: 1 }, { to: 1 }, { to: 0 }])
  })
  it('不归树管的键交回去；空树不出错', () => { expect(go('Tab', 1)).toBeNull(); expect(moveBy('ArrowDown', [], -1)).toBeNull(); expect(moveBy('ArrowDown', rows, -1)).toEqual({ to: 0 }) })
  it('打字：跳到以这个字开头的下一行，绕一圈；没有就不动', () => { expect([typeTo(rows, 0, '北'), typeTo(rows, 6, '剑'), typeTo(rows, 1, '北'), typeTo(rows, 0, '无')]).toEqual([1, 0, 1, -1]); expect(typeTo([r('abc', 0), r('Bcd', 0)], 0, 'b')).toBe(1) })
})
describe('只画看得见的', () => {
  const tops = topsOf([34, 32, 52, 32, 32])
  it('每一行的顶、哪一行在这个高度', () => { expect(tops).toEqual([0, 34, 66, 118, 150, 182]); expect([0, 33, 34, 65, 66, 117, 118, 500].map((y) => rowAt(tops, y))).toEqual([0, 0, 1, 1, 2, 2, 3, 4]) })
  it('窗口上下各多画几行；滚过头、空的都不出错', () => { expect(windowOf(tops, 70, 40, 0)).toEqual({ start: 2, end: 3 }); expect(windowOf(tops, 70, 40, 1)).toEqual({ start: 1, end: 4 }); expect(windowOf(tops, 9999, 40, 1)).toEqual({ start: 3, end: 5 }); expect(windowOf([0], 0, 100)).toEqual({ start: 0, end: 0 }) })
  it('几千行：只画几十行', () => { const w = windowOf(topsOf(Array.from({ length: 5000 }, () => 32)), 80000, 640); expect(w).toEqual({ start: 2492, end: 2529 }) })
})
it('落点：能装的分上四分之一、中间、下四分之一；不能装的分两半', () => { expect([0, 7, 8, 24, 25, 31].map((y) => zoneOf(y, 32, true))).toEqual(['before', 'before', 'into', 'into', 'after', 'after']); expect([0, 15, 16, 31].map((y) => zoneOf(y, 32, false))).toEqual(['before', 'before', 'after', 'after']) })
it('名字拆段：搜到的单独一段', () => { expect(pieces('旧塔和旧塔', [[0, 2], [3, 5]])).toEqual([{ t: '旧塔', hit: true }, { t: '和', hit: false }, { t: '旧塔', hit: true }]); expect(pieces('字', undefined)).toEqual([{ t: '字', hit: false }]) })
