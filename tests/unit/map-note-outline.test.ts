// 笔记目录的排树（稿 §5.4.16）：层级照标题级别；只有小标题的顶格；同名的分开记。
import { describe, expect, it } from 'vitest'
import { tocItems, type Head } from '../../src/ui/map-next/notes/outline'

const h = (name: string, level: number, pos: number): Head => ({ name, level, pos, secret: false })
describe('目录', () => {
  it('两级、更细的几级照原来的层级；有下级的才有箭头', () => {
    const l = tocItems([h('外观', 1, 0), h('大厅', 2, 10), h('角落', 3, 20), h('人物', 1, 30)])
    expect(l.map((x) => [x.name, x.depth, x.kids])).toEqual([['外观', 0, true], ['大厅', 1, true], ['角落', 2, false], ['人物', 0, false]])
  })
  it('整篇只有小标题：顶格；同名的键不一样', () => {
    const l = tocItems([h('房间', 2, 0), h('房间', 2, 10)])
    expect(l.map((x) => x.depth)).toEqual([0, 0])
    expect(new Set(l.map((x) => x.key)).size).toBe(2)
  })
})
